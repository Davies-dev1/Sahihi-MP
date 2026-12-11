"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createAuthServerClient } from "@/lib/supabase/server-auth";

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function rawField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validImageSignature(bytes: Uint8Array, mime: string) {
  if (mime === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (mime === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return false;
}

export async function signIn(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = rawField(formData, "password");
  if (!email || !password) redirect("/login?error=missing");
  const supabase = await createAuthServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=credentials");
  redirect("/seller");
}

export async function signUp(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = rawField(formData, "password");
  if (!email || password.length < 10) redirect("/register?error=invalid");
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const requestOrigin = host ? `${protocol}://${host}` : null;
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const siteOrigin = configuredOrigin || requestOrigin;
  if (!siteOrigin) redirect("/register?error=configuration");

  const supabase = await createAuthServerClient();
  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteOrigin}/auth/callback?next=/seller`,
    },
  });
  if (error) redirect("/register?error=signup");
  if (data.session) redirect("/seller");
  redirect("/register?check_email=1");
}

export async function applyAsSeller(formData: FormData) {
  const businessName = field(formData, "business_name");
  const description = field(formData, "description");
  const location = field(formData, "location_text");
  const contactUrl = field(formData, "public_contact_url");
  if (businessName.length < 2 || businessName.length > 80) redirect("/seller?error=business_name");
  if (description.length > 500 || location.length > 120 || contactUrl.length > 500) redirect("/seller?error=field_length");
  if (contactUrl && !/^https?:\/\//i.test(contactUrl)) redirect("/seller?error=contact_url");
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { error } = await supabase.rpc("apply_as_seller", {
    p_business_name: businessName,
    p_description: description || null,
    p_location_text: location || null,
    p_public_contact_url: contactUrl || null,
  });
  if (error) {
    if (error.code === "23505") redirect("/seller?error=already_applied");
    redirect("/seller?error=application_failed");
  }
  redirect("/seller?submitted=1");
}

export async function submitProductListing(formData: FormData) {
  const categoryId = field(formData, "category_id");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const brand = field(formData, "brand");
  const condition = field(formData, "condition") || "new";
  const priceRaw = field(formData, "price_amount");
  const priceType = field(formData, "price_type") || "fixed";
  const availability = field(formData, "availability_status") || "not_confirmed";
  const location = field(formData, "location_text");
  const altText = field(formData, "image_alt_text") || `Product photo: ${title}`;
  const files = formData.getAll("product_images").filter((item): item is File => item instanceof File && item.size > 0);
  const priceAmount = priceRaw ? Number(priceRaw) : null;

  if (!categoryId || title.length < 3 || title.length > 120) redirect("/seller/products/new?error=details");
  if (description.length > 2000 || brand.length > 80 || location.length > 120) redirect("/seller/products/new?error=length");
  if (priceRaw && (!Number.isFinite(priceAmount) || priceAmount! < 0)) redirect("/seller/products/new?error=price");
  if (files.length > 6) redirect("/seller/products/new?error=image_count");
  if (altText.length > 200) redirect("/seller/products/new?error=image_description");
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      redirect("/seller/products/new?error=image_type");
    }
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (!validImageSignature(bytes, file.type)) redirect("/seller/products/new?error=image_type");
  }

  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const { data: productId, error } = await supabase.rpc("submit_product_listing", {
    p_category_id: categoryId,
    p_title: title,
    p_description: description || null,
    p_brand: brand || null,
    p_condition: condition,
    p_price_amount: priceAmount,
    p_currency: "KES",
    p_price_type: priceType,
    p_availability_status: availability,
    p_location_text: location || null,
  });
  if (error || !productId) {
    if (error?.code === "42501") redirect("/seller?error=not_approved");
    redirect("/seller/products/new?error=submission");
  }

  const uploadedPaths: string[] = [];
  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const storagePath = `${productId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("product-images-private")
      .upload(storagePath, file, { contentType: file.type, upsert: false, cacheControl: "3600" });
    if (uploadError) {
      if (uploadedPaths.length) {
        await supabase.rpc("unregister_product_images", { p_product_id: productId, p_storage_paths: uploadedPaths });
        await supabase.storage.from("product-images-private").remove(uploadedPaths);
      }
      redirect("/seller/products/new?error=image_upload");
    }
    uploadedPaths.push(storagePath);

    const { error: imageError } = await supabase.rpc("register_product_image", {
      p_product_id: productId,
      p_storage_path: storagePath,
      p_alt_text: altText,
      p_display_order: index,
    });
    if (imageError) {
      await supabase.rpc("unregister_product_images", { p_product_id: productId, p_storage_paths: uploadedPaths });
      await supabase.storage.from("product-images-private").remove(uploadedPaths);
      redirect("/seller/products/new?error=image_upload");
    }
  }

  redirect(files.length ? "/seller?product_submitted=1&photos=1" : "/seller?product_submitted=1");
}

export async function reviewSellerApplication(formData: FormData) {
  const sellerId = field(formData, "seller_id");
  const decision = field(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(sellerId) || !["approve", "reject"].includes(decision)) redirect("/admin?error=invalid");
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { error } = await supabase.rpc("review_seller_application", { p_seller_id: sellerId, p_decision: decision });
  if (error) redirect(error.code === "42501" ? "/admin?error=forbidden" : "/admin?error=review");
  redirect("/admin?updated=seller");
}

export async function reviewProductListing(formData: FormData) {
  const productId = field(formData, "product_id");
  const decision = field(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !["approve", "reject"].includes(decision)) redirect("/admin?error=invalid");
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { error } = await supabase.rpc("review_product_listing", { p_product_id: productId, p_decision: decision });
  if (error) redirect(error.code === "42501" ? "/admin?error=forbidden" : "/admin?error=review");
  redirect("/admin?updated=product");
}

export async function signOut() {
  const supabase = await createAuthServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

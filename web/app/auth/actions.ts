"use server";

import { redirect } from "next/navigation";
import { createAuthServerClient } from "@/lib/supabase/server-auth";

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  if (!email || !password) redirect("/login?error=missing");
  const supabase = await createAuthServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=credentials");
  redirect("/seller");
}

export async function signUp(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  if (!email || password.length < 10) redirect("/register?error=invalid");
  const supabase = await createAuthServerClient();
  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback?next=/seller`,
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
  const priceAmount = priceRaw ? Number(priceRaw) : null;

  if (!categoryId || title.length < 3 || title.length > 120) redirect("/seller/products/new?error=details");
  if (description.length > 2000 || brand.length > 80 || location.length > 120) redirect("/seller/products/new?error=length");
  if (priceRaw && (!Number.isFinite(priceAmount) || priceAmount! < 0)) redirect("/seller/products/new?error=price");

  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");

  const { error } = await supabase.rpc("submit_product_listing", {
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
  if (error) {
    if (error.code === "42501") redirect("/seller?error=not_approved");
    redirect("/seller/products/new?error=submission");
  }
  redirect("/seller?product_submitted=1");
}


export async function reviewSellerApplication(formData: FormData) {
  const sellerId = field(formData, "seller_id");
  const decision = field(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(sellerId) || !["approve", "reject"].includes(decision)) {
    redirect("/admin?error=invalid");
  }
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { error } = await supabase.rpc("review_seller_application", {
    p_seller_id: sellerId,
    p_decision: decision,
  });
  if (error) redirect(error.code === "42501" ? "/admin?error=forbidden" : "/admin?error=review");
  redirect("/admin?updated=seller");
}

export async function reviewProductListing(formData: FormData) {
  const productId = field(formData, "product_id");
  const decision = field(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !["approve", "reject"].includes(decision)) {
    redirect("/admin?error=invalid");
  }
  const supabase = await createAuthServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { error } = await supabase.rpc("review_product_listing", {
    p_product_id: productId,
    p_decision: decision,
  });
  if (error) redirect(error.code === "42501" ? "/admin?error=forbidden" : "/admin?error=review");
  redirect("/admin?updated=product");
}

export async function signOut() {
  const supabase = await createAuthServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

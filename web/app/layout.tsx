import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sahihi — Good finds. Clear details. More confidence.",
    template: "%s | Sahihi",
  },
  description:
    "Discover products from sellers with clearer information and greater confidence.",
  applicationName: "Sahihi",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#173f35",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

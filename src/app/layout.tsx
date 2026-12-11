import type { Metadata } from "next";
import "./globals.css";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/inter";

export const metadata: Metadata = {
  title: "Café Chic",
  description: "Café Chic - Café Restaurant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ 
  subsets: ["latin"], 
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-dm-sans" 
});

const playfair = Playfair_Display({ 
  subsets: ["latin"], 
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair" 
});

export const metadata: Metadata = {
  title: "Café Chic",
  description: "Menu Restaurant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${dmSans.variable} ${playfair.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
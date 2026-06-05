import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SwiftOS – Smart Returns Portal",
  description: "Premium Exchange-First returns portal for D2C brands.",
};

import { BrandProvider } from "@/components/BrandProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <BrandProvider>
          {children}
        </BrandProvider>
      </body>
    </html>
  );
}


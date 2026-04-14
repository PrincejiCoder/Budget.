import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { CurrencyProvider } from "@/context/currency-context";
import { Toaster } from "sonner";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Budget | Your Personal Financial Sanctuary",
  description: "A clean, editorial-style budget tracker designed for modern professionals.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} h-full antialiased selection:bg-primary/20`}
    >
      <body className="min-h-full font-body text-on-surface bg-surface flex flex-col">
        <CurrencyProvider>
          {children}
        </CurrencyProvider>
        <Toaster theme="dark" position="bottom-right" className="font-body" />
      </body>
    </html>
  );
}

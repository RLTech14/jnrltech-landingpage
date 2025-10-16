import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JnRLTech - Professional Landing Pages for Local Businesses",
  description: "Get a stunning, mobile-responsive website that brings in customers. Custom web development for local businesses. No templates. Delivered in days, not months.",
  keywords: "web development, landing pages, website design, local business websites, mobile responsive, SEO optimization, custom websites",
  authors: [{ name: "JnRLTech" }],
  creator: "JnRLTech",
  publisher: "JnRLTech",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://jnrltech.com',
    title: "JnRLTech - Professional Landing Pages for Local Businesses",
    description: "Custom web development for local businesses. Get a stunning, mobile-responsive website delivered in days.",
    siteName: "JnRLTech",
  },
  twitter: {
    card: 'summary_large_image',
    title: "JnRLTech - Professional Landing Pages for Local Businesses",
    description: "Custom web development for local businesses. Get a stunning, mobile-responsive website delivered in days.",
  },
  verification: {
    // Add verification codes when available
    google: 'your-google-verification-code',
  },
  category: 'Business',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}

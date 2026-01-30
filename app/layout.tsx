import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/lib/providers/QueryProvider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://nalah-entertainment.com'),
  title: {
    default: 'Nalah Consultation & Entertainment - Promoter Platform',
    template: '%s | Nalah Entertainment'
  },
  description: 'Professional promoter application and management platform for Nalah Consultation & Entertainment. Join our network of brand ambassadors and promotional staff.',
  keywords: ['promoter', 'brand ambassador', 'promotional staff', 'events', 'marketing', 'entertainment', 'Nalah'],
  authors: [{ name: 'Nalah Entertainment' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://nalah-entertainment.com',
    title: 'Nalah Consultation & Entertainment - Promoter Platform',
    description: 'Join our network of professional promoters and brand ambassadors',
    siteName: 'Nalah Entertainment',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nalah Entertainment - Promoter Platform',
    description: 'Professional promoter management platform',
  },
  robots: {
    index: true,
    follow: true,
  },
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
        <QueryProvider>
          {children}
          <Toaster position="top-right" richColors closeButton expand={false} />
        </QueryProvider>
      </body>
    </html>
  );
}

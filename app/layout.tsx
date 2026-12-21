import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { PwaRegister } from "@/components/pwa/pwa-register";
import { PwaOfflineBanner } from "@/components/pwa/pwa-offline-banner";
import { GlobalMaintenanceBanner } from "@/components/GlobalMaintenanceBanner";
import { FontStylesheet } from "@/components/FontStylesheet";
import { MalayalamTranslator } from "@/components/MalayalamTranslator";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "VivahaLuxe • Royal Wedding Invitations & SEO Celebrations",
  description: "Next-generation autonomous AI wedding invitation platform with custom SEO slugs and dynamic themes.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VivahaLuxe",
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  verification: {
    google: "ja7oYZW32sasXoMUdxESs9pMCi_gHmU5SGUWN37r0aQ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=AW-18321769006"
          strategy="afterInteractive"
        />
        <Script id="google-ads-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'AW-18321769006');
          `}
        </Script>
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <FontStylesheet />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#22201E]">
        <PwaOfflineBanner />
        <GlobalMaintenanceBanner />
        {children}
        <MalayalamTranslator />
        <PwaRegister />
        <Toaster position="top-right" richColors closeButton expand theme="light" />
      </body>
    </html>
  );
}

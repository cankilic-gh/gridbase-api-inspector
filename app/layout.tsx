import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://api.thegridbase.com";

export const metadata: Metadata = {
  title: {
    default: "APINspect — Free Webhook & API Testing Tool",
    template: "%s | APINspect",
  },
  description:
    "Capture, inspect, and debug HTTP requests in real-time. Free webhook testing, file sharing, and API debugging with zero config and zero signup.",
  keywords: [
    "webhook tester",
    "api testing tool",
    "http request inspector",
    "webhook debugger",
    "request capture",
    "api debugging",
    "webhook.site alternative",
    "requestbin alternative",
    "free api tester",
    "http inspector",
  ],
  authors: [{ name: "cankilic", url: "https://thegridbase.com" }],
  creator: "cankilic",
  openGraph: {
    title: "APINspect — Free Webhook & API Testing Tool",
    description:
      "Capture, inspect, and debug HTTP requests in real-time. Zero config, zero signup, privacy first.",
    url: baseUrl,
    siteName: "APINspect",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "APINspect — Free Webhook & API Testing Tool",
    description:
      "Capture, inspect, and debug HTTP requests in real-time. Free, open source, privacy first.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  metadataBase: new URL(baseUrl),
  alternates: {
    canonical: baseUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "APINspect",
              url: baseUrl,
              description:
                "Capture, inspect, and debug HTTP requests in real-time. Free webhook testing, file sharing, and API debugging.",
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Any",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              featureList: [
                "Webhook capture and inspection",
                "Real-time request monitoring",
                "File sharing with instant links",
                "Custom response configuration",
                "API test request sender",
                "Multipart form data support",
              ],
            }),
          }}
        />
      </head>
      <body className="bg-bg-primary text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}

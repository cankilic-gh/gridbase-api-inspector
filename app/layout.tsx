import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GridBase API Inspector — Free Webhook & API Testing Tool",
  description:
    "Capture, inspect, and debug HTTP requests in real-time. Free webhook testing with zero setup. Built by TheGridBase.",
  openGraph: {
    title: "GridBase API Inspector",
    description: "Inspect every byte of your API requests",
    url: "https://api.thegridbase.com",
    siteName: "TheGridBase",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GridBase API Inspector",
    description: "Free, instant API request inspection tool",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "https://api.thegridbase.com"
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable}`}>
      <body className="bg-bg-primary text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}

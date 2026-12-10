import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/layout/BottomNav";
import PwaRegister from "@/components/PwaRegister";
import ThemeProvider from "@/components/ThemeProvider";
import Toaster from "@/components/ui/Toaster";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import OfflineBanner from "@/components/ui/OfflineBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://habit-tracker.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Habit Tracker & Trading Journal",
    template: "%s · Habits",
  },
  description:
    "Personal habit tracker with a built-in trading journal. Mark habits daily, log screen time, and review your trades.",
  applicationName: "Habits",
  manifest: "/manifest.webmanifest",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Habit Tracker & Trading Journal",
    description: "Track habits, screen time, and trades in one private app.",
    url: "/",
    siteName: "Habits",
    type: "website",
    images: [{ url: "/icon-512.png", width: 512, height: 512 }],
  },
  twitter: {
    card: "summary",
    title: "Habit Tracker & Trading Journal",
    description: "Track habits, screen time, and trades in one private app.",
    images: ["/icon-512.png"],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Habits" },
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#10b981",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <PwaRegister />
          <Toaster />
          <OfflineBanner />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-8 lg:px-8">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
          <BottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}

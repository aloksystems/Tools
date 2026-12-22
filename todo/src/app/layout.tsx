import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/components/ui/Toast";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import Analytics from "@/components/analytics/Analytics";
import CookieConsent from "@/components/ui/CookieConsent";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://todo.example.com";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Task Manager - Simple Tasks, Excellent Execution",
    template: "%s | Task Manager",
  },
  description:
    "A minimal, fast, and beautiful task manager that also stores your links, notes, environment variables, and encrypted credentials.",
  applicationName: "Task Manager",
  authors: [{ name: "Task Manager" }],
  keywords: ["todo", "task manager", "productivity", "notes", "links", "vault"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Task Manager",
    title: "Task Manager - Simple Tasks, Excellent Execution",
    description: "A minimal, fast, and beautiful task manager.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Task Manager" }],
  },
  twitter: {
    card: "summary",
    title: "Task Manager - Simple Tasks, Excellent Execution",
    description: "A minimal, fast, and beautiful task manager.",
    images: ["/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon-192.png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Task Manager",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-[#FAFAFA] text-gray-900 font-sans antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("tasks.theme")==="dark"){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Task Manager",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              description: "A minimal, fast, and beautiful task manager.",
              url: SITE_URL,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
          }}
        />
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
        <CookieConsent />
        <Analytics />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://todo.example.com";
  const now = new Date();

  return [
    { url: base, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/login`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/register`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/forgot-password`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/auth/reset-password`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}

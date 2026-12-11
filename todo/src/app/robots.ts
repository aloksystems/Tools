import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://todo.example.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register", "/forgot-password", "/auth/reset-password"],
        disallow: [
          "/inbox",
          "/today",
          "/upcoming",
          "/completed",
          "/projects/",
          "/apis",
          "/links",
          "/vault",
          "/env",
          "/notes",
          "/prompts",
          "/auth/callback",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

function buildCsp() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const hosts = new Set(["'self'"]);

  // Supabase REST + Realtime (wss).
  if (supabaseUrl) {
    hosts.add(supabaseUrl);
    hosts.add(supabaseUrl.replace(/^http/, "ws"));
  }

  // Analytics hosts, included only when the corresponding IDs are configured.
  if (process.env.NEXT_PUBLIC_GA_ID) {
    hosts.add("https://www.googletagmanager.com");
    hosts.add("https://www.google-analytics.com");
    hosts.add("https://stats.g.doubleclick.net");
  }
  if (process.env.NEXT_PUBLIC_CLARITY_ID) {
    hosts.add("https://www.clarity.ms");
    hosts.add("https://clarity.ms");
  }

  const connectSrc = [...hosts].join(" ");

  return [
    "default-src 'self'",
    // The app relies on inline theme/schema scripts and inline style attributes;
    // a fully nonce-based policy would require removing those.
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "media-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: buildCsp() }] },
    ];
  },
};

export default nextConfig;

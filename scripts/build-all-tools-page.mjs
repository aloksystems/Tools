import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const origin = "https://elseai.in";
const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map((match) => new URL(match[1]))
  .filter((url) => url.origin === origin && url.pathname !== "/" && url.pathname !== "/all-tools.html");

const categories = {
  "android-apps": "Android apps",
  "business-tools": "Business tools",
  "data-tools": "Data tools",
  "developer": "Developer tools",
  "design-tools": "Design tools",
  "formready": "Forms",
  "image-studio": "Image tools",
  "image-tools": "Image tools",
  "media-tools": "Media tools",
  "pdf-tools": "PDF tools",
  "privacy-tools": "Privacy tools",
  "social-tools": "Social media tools",
  "text-tools": "Text tools",
  "utilities": "Calculators and converters",
  "privacy": "Site information",
  "terms": "Site information",
};
const groups = new Map();

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function pageTitle(url) {
  const relative = decodeURIComponent(url.pathname.slice(1));
  const file = relative.endsWith("/")
    ? join(root, relative, "index.html")
    : join(root, relative);
  if (!existsSync(file)) throw new Error(`Missing sitemap page: ${file}`);

  const html = readFileSync(file, "utf8");
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const title = heading || html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  if (!title) throw new Error(`Page has no title: ${url.href}`);
  return decodeEntities(title.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim());
}

for (const url of urls) {
  const firstPathSegment = url.pathname.split("/")[1];
  const category = categories[firstPathSegment] || "Standalone tools";
  if (!groups.has(category)) groups.set(category, []);
  groups.get(category).push({ href: url.pathname, title: pageTitle(url) });
}

const order = [
  "Image tools",
  "PDF tools",
  "Calculators and converters",
  "Developer tools",
  "Business tools",
  "Data tools",
  "Design tools",
  "Media tools",
  "Privacy tools",
  "Social media tools",
  "Text tools",
  "Forms",
  "Android apps",
  "Standalone tools",
  "Site information",
];
const sections = [...groups.entries()]
  .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
  .map(([category, entries]) => {
    const links = entries.map(({ href, title }) =>
      `        <li><a href="${escapeHtml(href)}">${escapeHtml(title)}</a></li>`,
    ).join("\n");
    return `      <section class="all-tools-category" aria-label="${escapeHtml(category)}">\n` +
      `        <h2>${escapeHtml(category)}</h2>\n` +
      `        <ul>\n${links}\n        </ul>\n` +
      `      </section>`;
  }).join("\n");

const page = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>All Tools Directory | ElseAI Tools</title>
  <meta name="description" content="Browse ElseAI's free online tools by category, with direct links to calculators, PDF and image tools, developer utilities, and more.">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <link rel="canonical" href="${origin}/all-tools.html">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ElseAI Tools">
  <meta property="og:title" content="All Tools Directory | ElseAI Tools">
  <meta property="og:description" content="Browse free online tools by category, with direct links to every listed tool.">
  <meta property="og:url" content="${origin}/all-tools.html">
  <meta property="og:image" content="${origin}/assets/logo/og-image.png">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="All Tools Directory | ElseAI Tools">
  <meta name="twitter:description" content="Browse free online tools by category, with direct links to every listed tool.">
  <meta name="twitter:image" content="${origin}/assets/logo/og-image.png">
  <link rel="stylesheet" href="./site-chrome.css">
  <script src="./site-chrome.js" defer></script>
  <style>
    .all-tools-page { width: min(1120px, calc(100% - 48px)); margin: 0 auto; padding: 48px 0 72px; }
    .all-tools-page h1 { margin: 0; color: var(--ec-text); font-size: clamp(2rem, 5vw, 3rem); letter-spacing: -.04em; }
    .all-tools-intro { max-width: 720px; margin: 12px 0 32px; color: var(--ec-text-secondary); }
    .all-tools-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 24px; }
    .all-tools-category { padding: 20px; border: 1px solid var(--ec-border); border-radius: 16px; background: var(--ec-surface); }
    .all-tools-category h2 { margin: 0 0 12px; color: var(--ec-text); font-size: 1.1rem; }
    .all-tools-category ul { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
    .all-tools-category a { display: block; padding: 6px 8px; border-radius: 8px; color: var(--ec-text-secondary); text-decoration: underline; text-decoration-color: var(--ec-border-strong); text-underline-offset: 3px; overflow-wrap: anywhere; }
    .all-tools-category a:hover, .all-tools-category a:focus-visible { color: var(--ec-brand-strong); background: var(--ec-brand-soft); }
  </style>
  <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ElseAI","item":"${origin}/"},{"@type":"ListItem","position":2,"name":"All tools","item":"${origin}/all-tools.html"}]}
  </script>
</head>
<body>
  <main class="all-tools-page">
    <h1>All Tools</h1>
    <p class="all-tools-intro">Browse the ElseAI toolbox by category. Each link opens a dedicated tool or collection page.</p>
    <div class="all-tools-grid">
${sections}
    </div>
  </main>
</body>
</html>
`;

writeFileSync(join(root, "all-tools.html"), page);
console.log(`Generated all-tools.html with ${urls.length} direct links in ${groups.size} categories.`);

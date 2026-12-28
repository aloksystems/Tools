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

function pageInfo(url) {
  const relative = decodeURIComponent(url.pathname.slice(1));
  const file = relative.endsWith("/")
    ? join(root, relative, "index.html")
    : join(root, relative);
  if (!existsSync(file)) throw new Error(`Missing sitemap page: ${file}`);

  const html = readFileSync(file, "utf8");
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const title = heading || html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  if (!title) throw new Error(`Page has no title: ${url.href}`);
  const description = html.match(/<meta\s+name="description"[^>]*content="([^"]+)"/i)?.[1];
  return {
    title: decodeEntities(title.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()),
    description: decodeEntities(description || ""),
  };
}

function categoryId(category) {
  return `category-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

for (const url of urls) {
  const firstPathSegment = url.pathname.split("/")[1];
  const category = categories[firstPathSegment] || "Standalone tools";
  if (!groups.has(category)) groups.set(category, []);
  groups.get(category).push({ href: url.pathname, ...pageInfo(url) });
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
    const id = categoryId(category);
    const cards = entries.map(({ href, title, description }) =>
      `          <article class="tool-card all-tools-card" data-search="${escapeHtml(`${title} ${description}`)}">\n` +
      `            <a class="tool-card-link" data-tool-link href="${escapeHtml(href)}">\n` +
      `              <h3 class="tool-title">${escapeHtml(title)}</h3>\n` +
      `              <p class="tool-desc">${escapeHtml(description)}</p>\n` +
      `            </a>\n` +
      `          </article>`,
    ).join("\n");
    return `      <section class="category-section all-tools-category" id="${id}" aria-labelledby="${id}-title">\n` +
      `        <div class="category-section-head">\n` +
      `          <h2 class="category-section-title" id="${id}-title">${escapeHtml(category)}</h2>\n` +
      `          <span class="category-section-count" data-category-count>${entries.length} ${entries.length === 1 ? "tool" : "tools"}</span>\n` +
      `        </div>\n` +
      `        <div class="tools-grid">\n${cards}\n        </div>\n` +
      `      </section>`;
  }).join("\n");
const categoryLinks = [...groups.entries()]
  .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
  .map(([category, entries]) =>
    `        <a class="all-tools-category-link" href="#${categoryId(category)}" data-category-jump="${categoryId(category)}">` +
    `${escapeHtml(category)} <span>${entries.length}</span></a>`,
  ).join("\n");

const page = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#f8fafc">
  <title>All Tools Directory | ElseAI Tools</title>
  <meta name="description" content="Browse ElseAI's free online tools by category, with direct links to calculators, PDF and image tools, developer utilities, and more.">
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
  <link rel="canonical" href="${origin}/all-tools.html">
  <link rel="icon" type="image/png" sizes="64x64" href="./assets/logo/favicon-64.png">
  <link rel="preload" as="font" href="./assets/fonts/dm-sans-latin-wght-normal.woff2" type="font/woff2" crossorigin>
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
  <link rel="stylesheet" href="./site-chrome.css?v=6" data-ec-chrome>
  <link rel="stylesheet" href="./styles.css">
  <link rel="stylesheet" href="./all-tools.css">
  <script src="./theme-init.js"></script>
  <script src="./site-chrome.js?v=6" defer></script>
  <script src="./all-tools.js" defer></script>
  <script type="application/ld+json">
    {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ElseAI","item":"${origin}/"},{"@type":"ListItem","position":2,"name":"All tools","item":"${origin}/all-tools.html"}]}
  </script>
</head>
<body>
  <a class="skip-link" href="#all-tools-search">Skip to tools</a>
  <main class="all-tools-main">
    <section class="container intro all-tools-hero" aria-labelledby="all-tools-title">
      <div class="feature">
        <p class="intro-label">ElseAI Tools</p>
        <h1 id="all-tools-title">Find the right tool.</h1>
        <p class="intro-copy">Browse free tools by category, or search for the task you need to get done.</p>
        <nav aria-label="Directory shortcuts">
          <a href="#all-tools-search">Search tools</a>
          <a href="#all-tools-categories">Browse categories</a>
        </nav>
        <svg viewBox="0 0 360 240" fill="none" aria-hidden="true" focusable="false">
          <g stroke="#fff" opacity=".24">
            <ellipse cx="180" cy="120" rx="170" ry="76"/>
            <ellipse cx="180" cy="120" rx="145" ry="104" stroke-dasharray="4 7"/>
          </g>
          <rect x="83" y="46" width="160" height="132" rx="18" fill="#fff"/>
          <rect x="101" y="67" width="89" height="10" rx="5" fill="#dbe4ff"/>
          <rect x="101" y="87" width="116" height="8" rx="4" fill="#e9edfb"/>
          <rect x="101" y="106" width="103" height="8" rx="4" fill="#e9edfb"/>
          <rect x="101" y="130" width="57" height="28" rx="8" fill="#bcffdb"/>
          <circle cx="225" cy="146" r="44" fill="#eee5ff" stroke="#fff" stroke-width="8"/>
          <circle cx="225" cy="146" r="21" stroke="#3634aa" stroke-width="9"/>
          <path d="m241 162 25 25" stroke="#3634aa" stroke-width="11" stroke-linecap="round"/>
          <path d="M72 25v24m-12-12h24M292 50v18m-9-9h18" stroke="#ffdf73" stroke-width="5" stroke-linecap="round"/>
        </svg>
      </div>
      <nav class="all-tools-category-nav" aria-label="Jump to a tool category">
${categoryLinks}
      </nav>
    </section>

    <section class="section all-tools-directory" id="all-tools-categories">
      <div class="container">
        <div class="section-head">
          <div>
            <h2 class="section-title">All Tools</h2>
            <p class="section-subtitle">Explore the directory or filter by name and task.</p>
          </div>
          <span class="results-count" id="all-tools-count" role="status" aria-live="polite">${urls.length} tools in ${groups.size} categories</span>
        </div>
        <div class="all-tools-search-wrap" id="all-tools-search">
          <label class="visually-hidden" for="all-tools-query">Search tools by name or task</label>
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>
          </svg>
          <input id="all-tools-query" type="search" placeholder="Search tools by name or task..." autocomplete="off" spellcheck="false">
        </div>
        <div class="category-sections all-tools-sections" id="all-tools-sections">
${sections}
        </div>
        <div class="no-results" id="all-tools-empty" hidden>
          <h3>No matching tools</h3>
          <p>Try a different search term or choose a category above.</p>
        </div>
      </div>
    </section>
  </main>
</body>
</html>
`;

writeFileSync(join(root, "all-tools.html"), page);
console.log(`Generated all-tools.html with ${urls.length} direct links in ${groups.size} categories.`);

/**
 * Generates a distinct, on-brand SVG logo for every ElseAI tool.
 *
 * Run:  node scripts/generate-tool-logos.js
 * Out:  assets/tools/<slug>.svg
 *
 * Each logo is a 128x128 rounded tile with a category-tinted gradient and a
 * simple geometric glyph. No external assets, no rasterisation needed.
 */
const fs = require("fs");
const path = require("path");

const OUT_DIR = path.join(__dirname, "..", "assets", "tools");

// Category palettes: [from, to]
const PALETTES = {
  "Developer Tools": ["#0f766e", "#14b8a6"],
  Productivity: ["#0d9488", "#2dd4bf"],
  "Media Tools": ["#7c3aed", "#a78bfa"],
  "AI & Chatbots": ["#2563eb", "#60a5fa"],
  "Finance & Business": ["#b45309", "#f59e0b"],
  "Android Apps": ["#15803d", "#4ade80"],
  "Desktop App": ["#334155", "#64748b"],
};

/**
 * Glyph definitions. Each returns SVG markup drawn inside a 128x128 viewBox,
 * using `currentColor` so the tile controls the ink colour.
 */
const GLYPHS = {
  "universal-converter": `
    <path d="M40 52h40l-9-9" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M88 76H48l9 9" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  tempmail: `
    <rect x="32" y="44" width="64" height="44" rx="8" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M34 50l30 22 30-22" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  "pdf-tool": `
    <path d="M44 32h28l16 16v48a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6V38a6 6 0 0 1 6-6z" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M72 32v16h16" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M52 76h24M52 88h16" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "qr-code-generator": `
    <rect x="32" y="32" width="26" height="26" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="70" y="32" width="26" height="26" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="32" y="70" width="26" height="26" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="74" y="74" width="18" height="18" rx="4" fill="currentColor"/>`,
  formforge: `
    <rect x="34" y="34" width="60" height="60" rx="10" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M48 56h32M48 70h32M48 84h18" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "assignment-writer": `
    <path d="M40 34h34l18 18v42a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6z" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M50 62h28M50 76h28M50 90h18" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  printgrid: `
    <rect x="30" y="30" width="30" height="30" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="68" y="30" width="30" height="30" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="30" y="68" width="30" height="30" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>
    <rect x="68" y="68" width="30" height="30" rx="5" stroke="currentColor" stroke-width="7" fill="none"/>`,
  todo: `
    <rect x="32" y="32" width="64" height="64" rx="12" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M46 64l10 10 26-26" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  snapshare: `
    <circle cx="52" cy="52" r="9" stroke="currentColor" stroke-width="7" fill="none"/>
    <circle cx="80" cy="80" r="9" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M58 58l16 16" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path d="M80 44v-8M44 80h-8" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "age-calculator": `
    <rect x="32" y="38" width="64" height="58" rx="10" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M32 58h64M50 30v14M78 30v14" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <circle cx="52" cy="76" r="5" fill="currentColor"/>
    <circle cx="76" cy="76" r="5" fill="currentColor"/>`,
  "form-builder": `
    <rect x="34" y="30" width="60" height="68" rx="10" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M48 52h32M48 68h32M48 84h18" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "unit-converter": `
    <path d="M36 50h56M36 78h56" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path d="M50 38v24M78 66v24" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "number-counting": `
    <path d="M52 40l-12 8v40" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M74 40h18l-18 26h18" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  "image-pixel-resizer": `
    <rect x="30" y="34" width="68" height="60" rx="8" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M30 78l18-18 14 14 12-12 24 24" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <circle cx="82" cy="52" r="6" fill="currentColor"/>`,
  "id-photo-studio": `
    <rect x="38" y="30" width="52" height="68" rx="8" stroke="currentColor" stroke-width="7" fill="none"/>
    <circle cx="64" cy="56" r="11" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M48 88c4-10 10-14 16-14s12 4 16 14" stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  "image-compressor": `
    <path d="M64 34v34M64 68l-14-14M64 68l14-14" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M36 78v10a6 6 0 0 0 6 6h44a6 6 0 0 0 6-6V78" stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  "image-converter": `
    <path d="M40 48h40l-10-10M88 80H48l10 10" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="64" cy="64" r="34" stroke="currentColor" stroke-width="7" fill="none" opacity="0.35"/>`,
  "image-to-text-ocr": `
    <rect x="30" y="34" width="68" height="60" rx="8" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M46 56h36M46 72h36M46 88h20" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "image-editor": `
    <path d="M40 88l6-18 34-34 12 12-34 34-18 6z" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M74 42l12 12" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "youtube-thumbnail-downloader": `
    <rect x="28" y="42" width="72" height="48" rx="12" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M58 56l18 10-18 10z" fill="currentColor"/>`,
  "background-remover": `
    <circle cx="64" cy="64" r="32" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M42 42l44 44" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "ai-chatbot": `
    <rect x="30" y="40" width="68" height="48" rx="14" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M64 40V28" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <circle cx="64" cy="26" r="5" fill="currentColor"/>
    <circle cx="50" cy="64" r="5" fill="currentColor"/>
    <circle cx="78" cy="64" r="5" fill="currentColor"/>`,
  "global-chat": `
    <circle cx="64" cy="64" r="32" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M32 64h64M64 32c10 10 10 54 0 64M64 32c-10 10-10 54 0 64" stroke="currentColor" stroke-width="7" fill="none"/>`,
  "dairy-management": `
    <path d="M48 40h32l-4 12v40a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6V52z" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M48 40l6-10h20l6 10" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>`,
  "work-hours": `
    <circle cx="64" cy="64" r="32" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M64 44v20l14 10" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  myfinance: `
    <circle cx="64" cy="64" r="32" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M76 50H56a8 8 0 0 0 0 16h16a8 8 0 0 1 0 16H52M64 40v48" stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  "android-apps": `
    <path d="M40 78V60a24 24 0 0 1 48 0v18z" stroke="currentColor" stroke-width="7" stroke-linejoin="round" fill="none"/>
    <path d="M48 40l-6-8M80 40l6-8" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <circle cx="54" cy="62" r="4" fill="currentColor"/>
    <circle cx="74" cy="62" r="4" fill="currentColor"/>`,
  "single-counter": `
    <rect x="34" y="34" width="60" height="60" rx="14" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M64 50v28M50 64h28" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>`,
  "sb-studio": `
    <rect x="28" y="42" width="72" height="48" rx="12" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M58 56l18 10-18 10z" fill="currentColor"/>
    <path d="M44 34l8 8M84 34l-8 8" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  "habit-tracker": `
    <rect x="32" y="32" width="64" height="64" rx="14" stroke="currentColor" stroke-width="7" fill="none"/>
    <path d="M46 64l12 12 24-26" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
};

const TOOLS = [
  ["universal-converter", "Universal Converter", "Desktop App"],
  ["tempmail", "Temp Mail", "Developer Tools"],
  ["pdf-tool", "PDF Tools", "Developer Tools"],
  ["qr-code-generator", "QR Code Generator", "Developer Tools"],
  ["formforge", "Google Form Builder", "Productivity"],
  ["assignment-writer", "Writing Pacer", "Productivity"],
  ["printgrid", "Print Layout", "Productivity"],
  ["todo", "Task Manager", "Productivity"],
  ["snapshare", "Expiring File Share", "Productivity"],
  ["age-calculator", "Age Calculator", "Productivity"],
  ["form-builder", "Document Prep", "Productivity"],
  ["unit-converter", "Unit Converter", "Productivity"],
  ["number-counting", "Count-Up Video Maker", "Media Tools"],
  ["image-pixel-resizer", "Image Resizer", "Media Tools"],
  ["id-photo-studio", "ID Photo Maker", "Media Tools"],
  ["image-compressor", "Image Compressor", "Media Tools"],
  ["image-converter", "Image Converter", "Media Tools"],
  ["image-to-text-ocr", "Image to Text", "Media Tools"],
  ["image-editor", "Image Editor", "Media Tools"],
  ["youtube-thumbnail-downloader", "YouTube Thumbnails", "Media Tools"],
  ["background-remover", "Background Remover", "Media Tools"],
  ["ai-chatbot", "AI Chat", "AI & Chatbots"],
  ["global-chat", "Global Chat", "AI & Chatbots"],
  ["dairy-management", "Milk Billing", "Finance & Business"],
  ["work-hours", "Hours & Pay", "Finance & Business"],
  ["myfinance", "Budget Tracker", "Finance & Business"],
  ["android-apps", "Android Apps", "Android Apps"],
  ["single-counter", "Tally Counter", "Productivity"],
  ["sb-studio", "YouTube SEO", "AI & Chatbots"],
  ["habit-tracker", "Habit Tracker", "Productivity"],
];

function buildSvg(slug, name, category) {
  const [from, to] = PALETTES[category] || PALETTES.Productivity;
  const glyph = GLYPHS[slug];
  if (!glyph) throw new Error("Missing glyph for " + slug);
  const gid = "g-" + slug;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${name.replaceAll("&", "&amp;")}">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <linearGradient id="${gid}-shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="30" fill="url(#${gid})"/>
  <rect width="128" height="128" rx="30" fill="url(#${gid}-shine)"/>
  <g color="#ffffff">${glyph}
  </g>
</svg>
`;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

let written = 0;
for (const [slug, name, category] of TOOLS) {
  const file = path.join(OUT_DIR, slug + ".svg");
  fs.writeFileSync(file, buildSvg(slug, name, category), "utf8");
  written++;
}

console.log("Wrote " + written + " tool logos to " + OUT_DIR);

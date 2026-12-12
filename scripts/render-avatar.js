#!/usr/bin/env node
/**
 * Rasterises assets/logo/instagram-avatar.svg into the PNG sizes Instagram
 * accepts. Run after editing the SVG:  node scripts/render-avatar.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "assets", "logo", "instagram-avatar.svg");
const SIZES = [320, 640, 1080];

async function main() {
  let sharp;
  try {
    sharp = require("sharp");
  } catch {
    console.error("sharp is required. Install it with:  npm install --no-save sharp");
    process.exit(1);
  }

  const svg = fs.readFileSync(SRC);
  for (const size of SIZES) {
    const out = path.join(ROOT, "assets", "logo", `instagram-avatar-${size}.png`);
    await sharp(svg, { density: 384 })
      .resize(size, size, { fit: "cover" })
      .png({ compressionLevel: 9 })
      .toFile(out);
    const kb = (fs.statSync(out).size / 1024).toFixed(1);
    console.log(`${path.relative(ROOT, out)}  ${size}x${size}  ${kb} KB`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

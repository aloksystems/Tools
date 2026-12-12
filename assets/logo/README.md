# ElseAI — Brand Assets & Image Prompts

Everything here is generated from `assets/logo/elseai-mark.svg` so the brand stays consistent.

## Brand tokens

| Token | Light | Dark |
| --- | --- | --- |
| Brand | `#14b8a6` | `#2dd4bf` |
| Brand strong | `#0d9488` | `#2dd4bf` |
| Brand deep | `#0f766e` | `#0f766e` |
| Ink | `#0f172a` | `#e2e8f0` |
| Surface | `#ffffff` | `#111827` |

Font stack: `'Segoe UI', 'Helvetica Neue', Arial, sans-serif`.

## The mark

Three ascending rounded bars plus a detached dot — reads as a bar chart *and* as the letter "i" (insight). Always white on brand gradient, or brand on white.

---

## 1. Instagram profile picture

**Files (ready to upload):**

- `instagram-avatar-1080.png` — upload this one (Instagram max)
- `instagram-avatar-640.png` — preview / web
- `instagram-avatar-320.png` — small contexts
- `instagram-avatar.svg` — source

**Design:** brand gradient (`#0f766e → #14b8a6 → #2dd4bf`), white mark centred, "ElseAI" wordmark, "TOOLS" tracked-out subtitle. All content sits inside the safe circle so Instagram's circular crop never clips it.

**Regenerate:**

```bash
node scripts/render-avatar.js
```

---

## 2. Prompts for AI image generators

Use these with Midjourney / DALL·E / Firefly / Ideogram. Keep the palette and the mark description identical so results stay on-brand.

### 2a. Instagram profile picture (alternate, illustrative)

> Minimal flat vector logo avatar, square 1:1, deep teal to mint gradient background (#0f766e → #14b8a6 → #2dd4bf), centred white geometric mark of three ascending rounded bars with a detached dot above the tallest bar, subtle soft radial glow in the top-left, no text, generous padding so the mark survives a circular crop, crisp edges, no gradients on the mark itself, no shadows, no 3D, no photorealism, brand identity design, dribbble quality

### 2b. Open Graph / social share card (1200 × 630)

> Wide 1200x630 social share banner, dark slate background (#0f172a) with a soft teal radial glow bottom-right, left side: large white geometric mark of three ascending rounded bars with a detached dot, right side: bold white sans-serif headline "ElseAI Tools" with a smaller mint subtitle "Free tools for everyday work", thin mint accent rule under the headline, generous negative space, flat vector, no photos, no clutter, modern SaaS branding

### 2c. Tool card banner (per tool, 1200 × 630)

> Wide 1200x630 tool banner, dark slate background (#0f172a), large soft teal glow behind a single centred flat vector glyph representing **{TOOL_GLYPH}**, mint accent (#2dd4bf), bold white sans-serif title "**{TOOL_NAME}**" bottom-left, small uppercase mint eyebrow "**{CATEGORY}**" above the title, flat vector, minimal, no photos, no 3D, generous negative space

Replace `{TOOL_GLYPH}`, `{TOOL_NAME}`, `{CATEGORY}` per tool. Glyph suggestions:

| Tool | Glyph |
| --- | --- |
| PDF Tools | stacked document sheets with a folded corner |
| Image Converter | two overlapping image frames with a swap arrow |
| Snapshare | a paper plane made of two overlapping squares |
| QR Generator | a QR finder pattern (three corner squares) |
| Password Vault | a padlock with a keyhole |
| Todo | a checklist with two ticked rows |
| Notes | a lined notepad with a pencil |
| Habit Tracker | a circular progress ring with a check |
| Work Hour | a clock face with a bracket |
| Number Counter | a large numeral with a plus and minus |
| ID Photo Studio | a portrait silhouette inside a crop frame |
| Background Remover | a checkerboard square with a cut-out silhouette |
| FormReady | a form with a signature line |
| Android Apps | a rounded phone with an app grid |
| MyFinance | a rising line chart over a coin |
| Global Chat | two overlapping speech bubbles |
| Universal Converter | two arrows forming a circle around a unit symbol |
| Text Tools | a paragraph with a cursor |
| Colour Tools | a colour wheel with a swatch |
| Dev Tools | angle brackets with a slash |

### 2d. Favicon / app icon (512 × 512)

> Square app icon, 512x512, solid teal gradient background (#0f766e → #2dd4bf), centred white geometric mark of three ascending rounded bars with a detached dot, no text, no border, no shadow, flat vector, crisp, high contrast, iOS app icon style

---

## 3. Where each asset is used

| Asset | Used in |
| --- | --- |
| `elseai-mark.svg` | header brand mark, favicon |
| `elseai-logo.svg` | light-mode wordmark |
| `elseai-logo-dark.svg` | dark-mode wordmark |
| `og-image.svg` | `og:image` / `twitter:image` |
| `instagram-avatar-1080.png` | Instagram profile picture |
| `assets/tools/*.svg` | per-tool card icons on the main site |

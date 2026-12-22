"use strict";
const catalog = [];
let section = "Color";
const add = (id, name, description, fields, format = "css") =>
  catalog.push({ id, name, description, section, fields, format });
const violet = "#6244d8",
  ink = "#182048",
  mint = "#a2f0cf",
  cream = "#fff5e2",
  white = "#ffffff",
  coral = "#ff9068";
const radius = [24, 0, 160],
  angle = [125, 0, 360],
  offset = [8, -100, 100],
  blur = [18, 0, 100],
  opacity = [35, 0, 100];
const size = [36, 8, 144],
  base = [16, 1, 160],
  width = [1200, 16, 4096],
  height = [800, 16, 4096];
const fonts = [
  "system-ui",
  "Georgia",
  "Arial",
  "Verdana",
  "Times New Roman",
  "Courier New",
  "Trebuchet MS",
  "monospace",
  "serif",
  "sans-serif",
];
const sample = "Make room for ideas";
add(
  "color-picker",
  "Color Picker",
  "Choose a color or enter its hex value to get RGB, HSL and a CSS variable.",
  { Color: violet },
);
add(
  "color-tools",
  "Color Mixer",
  "Mix two colors in sRGB and inspect the resulting HEX, RGB and HSL values.",
  {
    "First color": violet,
    "Second color": coral,
    "Second color (%)": [45, 0, 100],
  },
);
add(
  "palette-generator",
  "Palette Generator",
  "Generate five matching colors and export them as CSS variables.",
  {
    Base: violet,
    Harmony: ["Analogous", "Complementary", "Triadic", "Monochrome"],
  },
);
add(
  "contrast-checker",
  "Contrast Checker",
  "Measure the WCAG contrast ratio of two opaque colors for normal and large text.",
  { Foreground: ink, Background: cream, Sample: sample },
  "txt",
);
add(
  "color-blindness-simulator",
  "Color Blindness Simulator",
  "Compare a color with approximate color vision simulations for design review.",
  { Color: coral },
  "txt",
);
section = "Backgrounds";
const pair = { Start: violet, End: mint };
add(
  "gradient-generator",
  "Gradient Generator",
  "Create a linear, radial or conic CSS gradient.",
  {
    ...pair,
    Type: ["Linear", "Radial", "Conic"],
    Angle: angle,
    "End stop (%)": [100, 1, 100],
  },
);
add(
  "mesh-gradient-generator",
  "Mesh Gradient Generator",
  "Layer three soft color fields over a solid base.",
  {
    Base: ink,
    Left: violet,
    Right: coral,
    Bottom: mint,
    "Spread (%)": [68, 15, 120],
  },
);
add(
  "background-generator",
  "Background Generator",
  "Export a full-size gradient wallpaper with a soft accent glow.",
  { ...pair, Glow: coral, Angle: angle, Width: width, Height: height },
  "png",
);
const noise = {
  Background: ink,
  Strength: [65, 0, 255],
  Seed: [42, 1, 999999],
};
add(
  "noise-texture-generator",
  "Noise Texture Generator",
  "Create a repeatable grain texture at your chosen resolution.",
  { ...noise, Width: width, Height: height },
  "png",
);
add(
  "css-noise-generator",
  "CSS Noise Generator",
  "Generate a tiling PNG noise texture embedded in a CSS background.",
  noise,
);
const pattern = {
  Pattern: ["Dots", "Grid", "Stripes", "Checkerboard"],
  Ink: violet,
  Paper: cream,
  Spacing: [32, 4, 160],
  Thickness: [4, 1, 40],
};
add(
  "css-pattern-generator",
  "CSS Pattern Generator",
  "Build repeating geometric backgrounds using CSS gradients.",
  pattern,
);
add(
  "pattern-generator",
  "Pattern Generator",
  "Export a seamless geometric pattern as a PNG tile.",
  { ...pattern, "Tiles per side": [8, 1, 20] },
  "png",
);
section = "CSS components";
add(
  "border-radius",
  "Border Radius Generator",
  "Adjust four corner radii independently and copy the CSS shorthand.",
  {
    "Top left": [55, 0, 180],
    "Top right": [12, 0, 180],
    "Bottom right": [55, 0, 180],
    "Bottom left": [12, 0, 180],
    Fill: violet,
  },
);
add(
  "css-blob-generator",
  "CSS Blob Generator",
  "Create an asymmetric organic shape using elliptical corner radii.",
  {
    Horizontal: [65, 5, 95],
    Vertical: [35, 5, 95],
    Skew: [72, 5, 95],
    Fill: violet,
  },
);
add(
  "css-button-generator",
  "CSS Button Generator",
  "Design a button with custom text, spacing, colors and corners.",
  {
    Label: "Get started",
    Fill: violet,
    Text: white,
    Radius: radius,
    "Horizontal padding": [26, 0, 80],
    "Vertical padding": [14, 0, 60],
    "Font size": [16, 8, 60],
  },
);
const shadow = {
  X: offset,
  Y: [12, -100, 100],
  Blur: blur,
  Color: ink,
  "Opacity (%)": opacity,
};
add(
  "css-shadow",
  "Box Shadow Generator",
  "Tune shadow offsets, blur, spread and opacity on a card.",
  { ...shadow, Spread: [1, -50, 60] },
);
add(
  "text-shadow-generator",
  "Text Shadow Generator",
  "Preview a text shadow on your own headline.",
  { ...shadow, Sample: sample },
);
add(
  "glassmorphism-generator",
  "Glassmorphism Generator",
  "Create a translucent card with backdrop blur and a subtle rim.",
  { Tint: white, "Opacity (%)": opacity, Blur: blur, Radius: radius },
);
add(
  "neo-brutalism-generator",
  "Neo-Brutalism Generator",
  "Style a bold panel with a hard shadow and heavy outline.",
  {
    Fill: mint,
    Ink: ink,
    Offset: [8, 0, 30],
    Border: [3, 0, 12],
    Radius: [12, 0, 60],
  },
);
add(
  "neumorphism-generator",
  "Neumorphism Generator",
  "Pair light and dark shadows on a matching surface.",
  {
    Surface: "#dee5f2",
    Depth: [12, 1, 32],
    Blur: [22, 0, 70],
    Radius: radius,
    Style: ["Raised", "Inset"],
  },
);
section = "Typography";
add(
  "font-pairing",
  "Font Pairing",
  "Try combinations of locally available heading and body fonts.",
  {
    Heading: [fonts[1], ...fonts.filter((x) => x !== fonts[1])],
    Body: fonts,
    Title: sample,
    Paragraph:
      "Sketch a few alternatives. Compare the rhythm of the headings with the body text.",
  },
);
add(
  "font-inspector",
  "Font Preview",
  "Inspect size, weight, tracking and line height using system fonts or a local font file.",
  {
    Font: fonts,
    Sample: sample,
    Size: size,
    Weight: ["400", "500", "600", "700", "800"],
    Tracking: [0, -5, 18, 0.1],
    "Line height": [1.3, 0.7, 3, 0.05],
  },
);
add(
  "type-scale",
  "Type Scale",
  "Generate a modular type ramp from a base size and a scale factor.",
  { "Base (px)": base, Ratio: [1.25, 1.01, 2, 0.01] },
);
const fluid = {
  "Min size (px)": [16, 1, 240],
  "Max size (px)": [48, 1, 480],
  "Min viewport": [360, 1, 6000],
  "Max viewport": [1280, 1, 8000],
};
add(
  "clamp-generator",
  "CSS clamp() Generator",
  "Interpolate a CSS property between two viewport widths.",
  {
    Property: ["font-size", "padding", "gap", "margin", "border-radius"],
    ...fluid,
  },
);
add(
  "responsive-font-calculator",
  "Responsive Font Calculator",
  "Calculate fluid font sizes and preview the result at a target width.",
  { ...fluid, "Target width": [768, 1, 8000] },
);
section = "Layout";
add(
  "px-to-rem",
  "PX, REM and EM Converter",
  "Convert CSS lengths using the root and parent font sizes.",
  {
    Value: [24, 0, 100000, 0.01],
    Unit: ["px", "rem", "em"],
    "Root (px)": base,
    "Parent (px)": base,
  },
  "txt",
);
add(
  "viewport-calculator",
  "Viewport Unit Calculator",
  "Convert between pixels, vw, vh, vmin and vmax.",
  {
    Value: [120, 0, 100000, 0.01],
    Unit: ["px", "vw", "vh", "vmin", "vmax"],
    Width: width,
    Height: height,
  },
  "txt",
);
add(
  "golden-ratio",
  "Golden Ratio Calculator",
  "Divide a length into two parts in the golden ratio.",
  { Length: [960, 1, 100000, 0.01] },
  "txt",
);
add(
  "grid-calculator",
  "8px Grid Calculator",
  "Snap a value to the closest grid increment and compare nearby steps.",
  { "Length (px)": [53, 0, 100000, 0.1], "Grid step": [8, 1, 128] },
  "txt",
);
add(
  "spacing-calculator",
  "Spacing Calculator",
  "Build a CSS spacing scale using a base unit and multipliers.",
  { "Base (px)": [8, 1, 120, 0.5], Multipliers: "0.5, 1, 1.5, 2, 3, 4, 6, 8" },
);
section = "SVG";
const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">\n  <!-- Sample artwork -->\n  <rect width="320" height="200" rx="20" fill="#182048"/>\n  <circle cx="120" cy="100" r="72" fill="#a2f0cf"/>\n  <circle cx="200" cy="100" r="72" fill="#ff9068" opacity=".85"/>\n</svg>';
add(
  "svg-tools",
  "SVG Viewer",
  "Preview a static SVG from a local file or pasted markup.",
  { SVG, "Zoom (%)": [100, 20, 400] },
  "svg",
);
add(
  "svg-inspector",
  "SVG Inspector",
  "Read the viewBox, dimensions, element counts, fills and strokes.",
  { SVG },
  "txt",
);
add(
  "svg-optimizer",
  "SVG Optimizer",
  "Remove XML comments, editor metadata and redundant layout whitespace from a static SVG.",
  { SVG },
  "svg",
);
if (typeof module !== "undefined") module.exports = catalog;

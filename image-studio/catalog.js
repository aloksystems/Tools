"use strict";
const catalog = [];
let section = "Shape & size";
function add(id, name, description, fields = {}, mode = "single") {
  catalog.push({ id, name, description, fields, mode, section });
}
const color = "#634be2",
  white = "#ffffff",
  dark = "#192350";
const width = [800, 1, 6000],
  height = [500, 1, 6000],
  size = [48, 1, 300],
  gap = [12, 0, 160];
const angle = ["90°", "180°", "270°", "0°"],
  flip = ["Horizontal", "Vertical", "Both"];
const ratio = ["1:1", "4:3", "3:2", "16:9", "9:16"];
const anchor = ["Center", "Top left", "Bottom right"];
add(
  "image-border",
  "Image Border",
  "Add a solid border outside the original image.",
  { Thickness: gap, Color: color },
);
add(
  "rounded-corners",
  "Rounded Corners",
  "Round the edges and keep the corners transparent.",
  { "Radius (%)": [15, 0, 50] },
);
add(
  "circle-crop",
  "Circle Crop",
  "Crop a transparent circle from a square region.",
  { Anchor: anchor },
);
add("image-flip", "Image Flipper", "Mirror the image on one or both axes.", {
  Flip: flip,
});
add(
  "batch-crop",
  "Batch Crop to Ratio",
  "Crop every image to the same aspect ratio.",
  { Ratio: ratio, Anchor: anchor },
  "batch",
);
add(
  "batch-resize",
  "Batch Resize",
  "Fit images inside a bounding box without changing proportions.",
  { Width: width, Height: height, Upscale: ["No", "Yes"] },
  "batch",
);
add(
  "batch-rotate",
  "Batch Rotate",
  "Rotate images clockwise by a quarter, half or three-quarter turn.",
  { Angle: angle },
  "batch",
);
add(
  "image-transform",
  "Batch Image Transform",
  "Crop, rotate and flip each image in that order.",
  { Ratio: ["Original", ...ratio], Angle: angle, Flip: ["None", ...flip] },
  "batch",
);
add(
  "image-split",
  "Image Splitter",
  "Divide an image into a grid of PNG tiles, including edge pixels.",
  { Columns: [2, 1, 10], Rows: [2, 1, 10] },
  "tiles",
);
add(
  "remove-metadata",
  "Remove Image Metadata",
  "Re-encode the visible pixels to PNG without copying source EXIF or GPS tags.",
);
add(
  "gif-to-png",
  "GIF to PNG",
  "Export the first frame of a GIF as a static PNG.",
);
section = "Color & effects";
const threshold = [130, 0, 255],
  strength = [50, 0, 100],
  block = [10, 2, 100];
add(
  "threshold-image",
  "Black and White Threshold",
  "Separate light and dark pixels using a brightness cutoff.",
  { Threshold: threshold },
);
add(
  "invert-image",
  "Invert Image",
  "Reverse RGB channels while keeping transparency.",
);
add(
  "gamma-correction",
  "Gamma Correction",
  "Adjust midtones with a power curve.",
  { Gamma: [1.5, 0.1, 4, 0.1] },
);
add(
  "posterize-image",
  "Posterize Image",
  "Limit the number of tones in each color channel.",
  { Levels: [4, 2, 32] },
);
add(
  "solarize-image",
  "Solarize Image",
  "Invert channels brighter than a threshold.",
  { Threshold: threshold },
);
add(
  "duotone-generator",
  "Duotone Generator",
  "Map brightness between shadow and highlight colors.",
  { Shadows: dark, Highlights: "#ffc89b" },
);
add(
  "colorize-image",
  "Colorize Image",
  "Blend a tinted grayscale version with the original.",
  { Color: color, "Strength (%)": strength },
);
add(
  "film-grain",
  "Film Grain",
  "Apply monochrome grain with adjustable intensity.",
  { Strength: [24, 0, 100] },
);
add(
  "image-color-blindness",
  "Color Vision Preview",
  "Approximate three color vision differences using RGB filters. For design previews only.",
  { Preview: ["Protanopia", "Deuteranopia", "Tritanopia"] },
);
add(
  "signature-extractor",
  "Signature Extractor",
  "Isolate dark handwriting from light paper and recolor the ink on transparency.",
  { "Paper cutoff": [210, 1, 255], Ink: "#182554" },
);
add(
  "green-screen-remover",
  "Green Screen Remover",
  "Remove pixels where green exceeds red and blue by the chosen amount.",
  { Difference: [40, 1, 255] },
);
add(
  "remove-white-background",
  "Remove White Background",
  "Make near-white pixels transparent.",
  { Threshold: [235, 1, 255] },
);
add(
  "image-pixelate",
  "Pixelate Image",
  "Average detail into coarse color blocks.",
  { "Block size": block },
);
add(
  "halftone-generator",
  "Halftone Generator",
  "Represent brightness with a grid of printed dots.",
  { "Dot spacing": block, Ink: dark },
);
add(
  "edge-detection",
  "Edge Detection",
  "Highlight changes in brightness with a Sobel filter.",
);
add(
  "emboss-image",
  "Emboss Image",
  "Create a relief effect using diagonal contrast.",
);
add("sharpen-image", "Sharpen Image", "Enhance local contrast along edges.", {
  "Strength (%)": strength,
});
add(
  "photo-to-sketch",
  "Photo to Sketch",
  "Trace image edges as dark lines on white.",
  { Contrast: [2, 1, 8] },
);
section = "Layout & mockups";
const join = { Gap: [0, 0, 200], Background: white };
add(
  "screenshot-stitch-horizontal",
  "Stitch Screenshots Horizontally",
  "Match heights and join images from left to right.",
  { ...join, Overlap: [0, 0, 1000] },
  "join",
);
add(
  "screenshot-stitch-vertical",
  "Stitch Screenshots Vertically",
  "Match widths and stack images from top to bottom.",
  { ...join, Overlap: [0, 0, 1000] },
  "join",
);
add(
  "image-combine",
  "Combine Images",
  "Join images side by side or in a column, with optional spacing.",
  { Direction: ["Row", "Column"], ...join },
  "join",
);
add(
  "contact-sheet",
  "Contact Sheet",
  "Arrange labeled thumbnails in a grid.",
  {
    Columns: [3, 1, 10],
    "Cell width": [240, 80, 1000],
    Gap: gap,
    Background: white,
  },
  "join",
);
add(
  "sprite-sheet-generator",
  "Sprite Sheet Generator",
  "Place sprites on a transparent grid using the largest source dimensions.",
  { Columns: [3, 1, 20], Gap: [0, 0, 50] },
  "join",
);
for (const [id, name] of [
  ["screenshot-studio", "Screenshot Studio"],
  ["browser-mockup", "Browser Mockup"],
  ["macos-window-frame", "macOS Window Frame"],
  ["windows-window-frame", "Windows Window Frame"],
  ["phone-mockup", "Phone Mockup"],
  ["laptop-mockup", "Laptop Mockup"],
]) {
  const fields = { Padding: [48, 8, 300], Background: color };
  if (id === "browser-mockup") fields.Address = "example.org";
  add(
    id,
    name,
    "Frame a screenshot with adjustable spacing and a custom backdrop.",
    fields,
  );
}
section = "Text & graphics";
add(
  "add-caption",
  "Add Caption",
  "Place a caption in a separate strip below your image.",
  { Caption: "A moment in time", Size: size, Background: dark, Color: white },
);
add(
  "image-watermark",
  "Image Watermark",
  "Place a translucent text watermark over your image.",
  {
    Text: "© Studio",
    Position: ["Bottom right", "Center", "Top left"],
    Size: size,
    Color: white,
    "Opacity (%)": [65, 1, 100],
  },
);
add(
  "meme-generator",
  "Meme Generator",
  "Add outlined text above and below your image.",
  { Top: "WHEN IT WORKS", Bottom: "ON THE FIRST TRY", Size: size },
);
add(
  "image-redact",
  "Image Redaction",
  "Cover a rectangular region with opaque black pixels. Coordinates are percentages of the original.",
  {
    "Left (%)": [20, 0, 99],
    "Top (%)": [30, 0, 99],
    "Width (%)": [60, 1, 100],
    "Height (%)": [25, 1, 100],
  },
);
add(
  "placeholder-image",
  "Placeholder Image",
  "Create a custom placeholder with dimensions or a short label.",
  { Width: width, Height: height, Label: "", Background: dark, Color: white },
  "generate",
);
add(
  "text-favicon",
  "Text Favicon",
  "Create a square PNG icon from initials or an emoji.",
  {
    Text: "A",
    Size: ["64", "16", "32", "128", "256"],
    Background: color,
    Color: white,
  },
  "generate",
);
add(
  "favicon-generator",
  "Favicon Generator",
  "Center an image on a transparent square and export a PNG favicon.",
  { Size: ["32", "16", "48", "64", "128"] },
);
add(
  "app-icon-generator",
  "App Icon Generator",
  "Generate a ZIP of square PNG icons from 48 to 1024 pixels.",
  {},
  "icons",
);
add(
  "image-to-ico",
  "Image to ICO",
  "Pack a square PNG into a single-size Windows ICO file.",
  { Size: ["256", "128", "64", "32", "16"] },
);
section = "Inspect & convert";
add(
  "image-palette",
  "Image Palette",
  "Estimate dominant colors by grouping sampled pixels into color bins.",
  { Colors: [6, 2, 16] },
);
add(
  "color-extractor",
  "Color Extractor",
  "Click the preview to sample a pixel or enter percentage coordinates.",
  { "X (%)": [50, 0, 100], "Y (%)": [50, 0, 100] },
);
add(
  "image-to-ascii",
  "Image to ASCII",
  "Convert the image to a text drawing using brightness.",
  { Columns: [80, 10, 200] },
);
add(
  "image-to-base64",
  "Image to Base64",
  "Encode the original file as a data URL or raw Base64.",
  { Output: ["Data URL", "Base64"] },
);
add(
  "image-compare",
  "Image Comparison",
  "Slide the dividing line between two images scaled to the same dimensions.",
  { "Divider (%)": [50, 0, 100] },
  "compare",
);
add(
  "image-viewer",
  "Image Viewer",
  "Inspect a local image at different zoom levels.",
  { "Zoom (%)": [100, 10, 400] },
);
add(
  "image-metadata",
  "Image Metadata",
  "Read dimensions, file size and available EXIF tags. Metadata may include location details.",
);
section = "Color & effects";
add(
  "pixel-art-maker",
  "Pixel Art Maker",
  "Reduce an image to chunky pixels and a limited number of tones per channel.",
  { "Block size": block, Levels: [4, 2, 32] },
);
section = "Layout & mockups";
add(
  "gif-maker",
  "GIF Maker",
  "Arrange still images into a looping GIF. Frames fit the first image’s proportions on a solid background.",
  {
    "Maximum side": [640, 32, 1024],
    "Frame delay (ms)": [400, 30, 10000, 10],
    Background: white,
  },
  "gif",
);
if (typeof module !== "undefined") module.exports = catalog;

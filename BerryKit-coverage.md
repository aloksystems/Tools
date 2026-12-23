# ElseAI coverage of BerryKit

## 23 December 2026 update

The [English sitemap](https://berrykit.in/sitemap-en.xml) contains 559 distinct tool URLs. ElseAI now lists 559 destinations, up from 479. The 80 additional pages include 20 unit converters, 20 geometry calculators, 20 everyday helpers and 20 web and writing tools. Equal counts do not imply feature parity. The coverage table below is the earlier assessment and has not been reclassified for this release.

Regenerate these pages with `node scripts/expand-directory.cjs` and run `node --test scripts/*.test.mjs` from the root.

## Earlier inventory

Checked 22 December 2026 against [BerryKit](https://berrykit.in/) and its [English sitemap](https://berrykit.in/sitemap-en.xml). All 559 distinct tool URLs matched the [directory](BerryKit-tools.md).

ElseAI lists 40 projects in [projects-data.js](projects-data.js), including eight original image projects and Image Studio grouped in [Image Tools](image-tools/). Across them, **494 BerryKit listings have browser equivalents** and **2 more have Windows equivalents**. That leaves **63 gaps** across both platforms, including 2 partial matches and 61 with no identified equivalent. Browser parity alone would require 65 additions or upgrades.

Each row counts one BerryKit URL. One ElseAI workflow can cover several rows, such as PDF to Images and the JPG, PNG and WebP exports. These are estimates from project descriptions, controls, the [PDF registry](pdf-tools/tool-registry.js) and Windows documentation. They measure the main task, without testing every output or checking every option. Partial indicates a related workflow with limited or uncertain coverage. Build means no clear match was found.

## Phase 2 of 10

[Calculators and utilities](./utilities/index.html) adds 70 pages covering 69 directory entries. GST is an additional calculator outside this list. The scanner accepts saved images. Countdown uses a target date while Countdown Timer uses a duration. Finance tools provide estimates using the assumptions shown on each page.

## Phase 3 of 10

[Developer Tools](./developer/index.html) adds 73 pages covering 60 developer and 13 data entries. JSONPath supports simple keys, indexes and wildcards. CSV conversions use a header row. SQL generators produce text previews only. Each tool runs locally.

## Phase 4 of 10

[Image Studio](./image-studio/index.html) adds 58 pages to the [image directory](./image-tools/index.html). GIF Maker also covers the media entry Images to GIF. Seven tasks previously available on Windows now have browser equivalents. Handwriting recognition remains open. GIF to PNG exports the first frame. Signature extraction works best on dark ink against light paper. Redaction uses solid rectangles. Image uploads are limited to 20 files, 24 megapixels each and 40 megapixels total. PNG is the default image export.

## Phase 5 of 10

[PDF Tools](./pdf-tools/index.html) now has 53 pages. This phase added 30 pages and verified two more entries in Protect PDF. The scanner layouts, resize, margins, annotations and redaction produce image-based pages. Text and basic Markdown exports also render text to images. PDF to HTML extracts selectable text only. Compare PDFs checks page text and rendered pixels. Image extraction exports decoded raster images as PNG. File permissions rely on the reader honoring them. Word and PowerPoint conversion remain Windows-only and full PDF editing remains partial.

## Phase 6 of 10

[Design Tools](./design-tools/index.html) adds 33 pages and links to the existing SVG to PNG converter. The two Color Picker listings are covered by a direct picker and a two-color mixer with editable hex values. The contrast checker uses [WCAG contrast ratios](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for solid colors. Simulations are approximations. SVG previews accept static artwork with inline presentation attributes. The optimizer removes comments, metadata and layout whitespace.

## Phase 7 of 10

[Data & File Tools](./data-tools/index.html) combines 25 new pages and 13 existing developer tools. Four Windows capabilities now have browser versions. Archive browsing and extraction support ZIP, with individual file downloads. Office previews show DOCX and PPTX text and XLSX cell values. The file type detector recognizes common signatures. Batch tools return ZIP copies. CSV and JSON imports support UTF-8 files up to 5 MB.

## Phase 8 of 10

[Business Tools](./business-tools/index.html) combines 10 document templates, two new calculators and 13 existing calculators. Timesheet to Invoice accepts manual entries. Print or save a PDF through the browser, or download a standalone HTML copy. Document tax rates are entered manually. The income tax estimator covers Indian resident individuals with ordinary taxable income up to ₹50 lakh under the new regime for FY 2025–26. See the [Income Tax Department tables](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1?mobile-app=1).

## Phase 9 of 10

[Audio & Video Tools](./media-tools/index.html) adds 39 pages, including browser versions of 11 Windows workflows. Images to GIF links to Image Studio. Audio editing exports WAV. Video editing defaults to WebM, with MP4 conversion where the browser supports the encoders. Recording needs permission and a secure context. GIF extraction uses ImageDecoder. Large files may exceed device memory.

## Phase 10 of 10

[Social Media Tools](./social-tools/index.html) adds 17 tools for writing, resizing and composing PNG images. Character counts use Unicode code points. [Privacy & Security](./privacy-tools/index.html) adds 20 tools including EXIF inspection and removal. Encryption uses the ElseAI format and requires the matching decryptor. Token inspection displays unverified claims. Private keys are downloaded unencrypted.

## Where to start

1. Link [Signature Extractor](./image-studio/signature-extractor.html) from FormReady. [QR scanning](./utilities/qr-scanner.html) now accepts image uploads.
2. Extend PDF editing beyond adding text and drawing annotations.
3. Extend [Text Tools](./text-tools/) with Markdown editing and preview. See the [existing roadmap](ElseAI-tool-roadmap.md) for more grouped releases.

| Category | Web | Windows only | Partial | Build |
|---|---:|---:|---:|---:|
| Developer tools | 60 | 0 | 0 | 31 |
| Image tools | 86 | 0 | 0 | 1 |
| Utilities | 69 | 0 | 1 | 11 |
| Text tools | 47 | 0 | 0 | 18 |
| PDF tools | 58 | 2 | 1 | 0 |
| Media tools | 40 | 0 | 0 | 0 |
| Design tools | 34 | 0 | 0 | 0 |
| Data tools | 25 | 0 | 0 | 0 |
| Business tools | 25 | 0 | 0 | 0 |
| Privacy & security | 20 | 0 | 0 | 0 |
| Social media tools | 17 | 0 | 0 | 0 |
| File tools | 13 | 0 | 0 | 0 |
| Total | 494 | 2 | 2 | 61 |

## Developer tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [ASCII Table](https://berrykit.in/tools/ascii-table/) | Web | [Developer Tools](./developer/ascii-table.html) |
| [Axios Code Generator](https://berrykit.in/tools/axios-generator/) | Build | — |
| [Base32 Encode / Decode](https://berrykit.in/tools/base32-encoder/) | Web | [Developer Tools](./developer/base32-encoder.html) |
| [Base64 Decoder](https://berrykit.in/tools/base64-decode/) | Web | [Developer Tools](./developer/base64-decode.html) |
| [Base64 Encoder](https://berrykit.in/tools/base64/) | Web | [Developer Tools](./developer/base64.html) |
| [Browser Info](https://berrykit.in/tools/browser-info/) | Build | — |
| [chmod Calculator](https://berrykit.in/tools/chmod-calculator/) | Web | [Developer Tools](./developer/chmod-calculator.html) |
| [Code to Image](https://berrykit.in/tools/code-to-image/) | Build | — |
| [Conventional Commit Builder](https://berrykit.in/tools/conventional-commit/) | Web | [Developer Tools](./developer/conventional-commit.html) |
| [Cron Expression Helper](https://berrykit.in/tools/cron-helper/) | Build | — |
| [CSS Formatter](https://berrykit.in/tools/css-formatter/) | Web | [Developer Tools](./developer/css-formatter.html) |
| [CSS Minifier](https://berrykit.in/tools/css-minifier/) | Build | — |
| [CSS Playground](https://berrykit.in/tools/css-playground/) | Build | — |
| [CSV to SQL INSERT](https://berrykit.in/tools/csv-to-sql/) | Web | [Developer Tools](./developer/csv-to-sql.html) |
| [cURL Converter](https://berrykit.in/tools/curl-converter/) | Build | — |
| [cURL Generator](https://berrykit.in/tools/curl-generator/) | Build | — |
| [Diff Checker](https://berrykit.in/tools/diff-checker/) | Web | [Developer Tools](./developer/diff-checker.html) |
| [fetch() Code Generator](https://berrykit.in/tools/fetch-generator/) | Build | — |
| [Git Branch Name Generator](https://berrykit.in/tools/git-branch-name/) | Web | [Developer Tools](./developer/git-branch-name.html) |
| [Git Command Reference](https://berrykit.in/tools/git-commands/) | Web | [Developer Tools](./developer/git-commands.html) |
| [GitHub URL Parser](https://berrykit.in/tools/github-url-parser/) | Web | [Developer Tools](./developer/github-url-parser.html) |
| [Gitignore Generator](https://berrykit.in/tools/gitignore-generator/) | Web | [Developer Tools](./developer/gitignore-generator.html) |
| [Hash Generator](https://berrykit.in/tools/hash-generator/) | Build | — |
| [Hex Decoder](https://berrykit.in/tools/hex-decoder/) | Web | [Developer Tools](./developer/hex-decoder.html) |
| [Hex Encoder](https://berrykit.in/tools/hex-encoder/) | Web | [Developer Tools](./developer/hex-encoder.html) |
| [HTML / CSS / JS Playground](https://berrykit.in/tools/html-playground/) | Build | — |
| [HTML Decoder](https://berrykit.in/tools/html-decode/) | Web | [Developer Tools](./developer/html-decode.html) |
| [HTML Encoder](https://berrykit.in/tools/html-entities/) | Web | [Developer Tools](./developer/html-entities.html) |
| [HTML Formatter](https://berrykit.in/tools/html-formatter/) | Web | [Developer Tools](./developer/html-formatter.html) |
| [HTML Minifier](https://berrykit.in/tools/html-minifier/) | Build | — |
| [HTTP Client](https://berrykit.in/tools/http-client/) | Build | — |
| [HTTP Headers Reference](https://berrykit.in/tools/http-headers-reference/) | Build | — |
| [HTTP Status Codes](https://berrykit.in/tools/http-status/) | Build | — |
| [HTTPie Command Generator](https://berrykit.in/tools/httpie-generator/) | Build | — |
| [IP Address Converter](https://berrykit.in/tools/ip-converter/) | Build | — |
| [IP Range to CIDR](https://berrykit.in/tools/ip-range-to-cidr/) | Build | — |
| [IPv6 Calculator](https://berrykit.in/tools/ipv6-calculator/) | Build | — |
| [JavaScript Playground](https://berrykit.in/tools/javascript-playground/) | Build | — |
| [JSON Escape](https://berrykit.in/tools/json-escape/) | Web | [Developer Tools](./developer/json-escape.html) |
| [JSON Flatten](https://berrykit.in/tools/json-flatten/) | Web | [Developer Tools](./developer/json-flatten.html) |
| [JSON Minifier](https://berrykit.in/tools/json-minifier/) | Web | [Developer Tools](./developer/json-minifier.html) |
| [JSON Sort Keys](https://berrykit.in/tools/json-sort-keys/) | Web | [Developer Tools](./developer/json-sort-keys.html) |
| [JSON to SQL INSERT](https://berrykit.in/tools/json-to-sql/) | Web | [Developer Tools](./developer/json-to-sql.html) |
| [JSON to TypeScript](https://berrykit.in/tools/json-to-typescript/) | Web | [Developer Tools](./developer/json-to-typescript.html) |
| [JSON Unescape](https://berrykit.in/tools/json-unescape/) | Web | [Developer Tools](./developer/json-unescape.html) |
| [JSON Unflatten](https://berrykit.in/tools/json-unflatten/) | Web | [Developer Tools](./developer/json-unflatten.html) |
| [JSONPath Tester](https://berrykit.in/tools/json-path/) | Web | [Developer Tools](./developer/json-path.html) |
| [JWT Decoder](https://berrykit.in/tools/jwt-decoder/) | Build | — |
| [JWT Generator / Signer](https://berrykit.in/tools/jwt-generator/) | Build | — |
| [Keyboard Inspector](https://berrykit.in/tools/keyboard-tester/) | Build | — |
| [MIME Type Lookup](https://berrykit.in/tools/mime-lookup/) | Build | — |
| [Mock CSV Generator](https://berrykit.in/tools/mock-csv/) | Web | [Developer Tools](./developer/mock-csv.html) |
| [Mock Data Generator](https://berrykit.in/tools/mock-data-generator/) | Web | [Developer Tools](./developer/mock-data-generator.html) |
| [Mock JSON Generator](https://berrykit.in/tools/mock-json/) | Web | [Developer Tools](./developer/mock-json.html) |
| [Morse Code Translator](https://berrykit.in/tools/morse-code/) | Web | [Developer Tools](./developer/morse-code.html) |
| [Nano ID Generator](https://berrykit.in/tools/nanoid-generator/) | Web | [Developer Tools](./developer/nanoid-generator.html) |
| [Query String Builder](https://berrykit.in/tools/query-string-builder/) | Web | [Developer Tools](./developer/query-string-builder.html) |
| [Query String Parser](https://berrykit.in/tools/query-string-parser/) | Web | [Developer Tools](./developer/query-string-parser.html) |
| [Regex Escape](https://berrykit.in/tools/regex-escape/) | Web | [Developer Tools](./developer/regex-escape.html) |
| [Regex Match Extractor](https://berrykit.in/tools/regex-match-extractor/) | Web | [Developer Tools](./developer/regex-match-extractor.html) |
| [Regex Patterns](https://berrykit.in/tools/regex-library/) | Web | [Developer Tools](./developer/regex-library.html) |
| [Regex Splitter](https://berrykit.in/tools/regex-splitter/) | Web | [Developer Tools](./developer/regex-splitter.html) |
| [Regex Tester](https://berrykit.in/tools/regex-tester/) | Web | [Developer Tools](./developer/regex-tester.html) |
| [ROT13](https://berrykit.in/tools/rot13/) | Web | [Developer Tools](./developer/rot13.html) |
| [SemVer Calculator](https://berrykit.in/tools/semver-calculator/) | Web | [Developer Tools](./developer/semver-calculator.html) |
| [SemVer Parser](https://berrykit.in/tools/semver-parser/) | Web | [Developer Tools](./developer/semver-parser.html) |
| [SQL Formatter](https://berrykit.in/tools/sql-formatter/) | Build | — |
| [SQL IN Clause Generator](https://berrykit.in/tools/sql-in-clause/) | Web | [Developer Tools](./developer/sql-in-clause.html) |
| [SQL INSERT Generator](https://berrykit.in/tools/sql-insert-generator/) | Build | — |
| [SQL Minifier](https://berrykit.in/tools/sql-minifier/) | Build | — |
| [Subnet / CIDR Calculator](https://berrykit.in/tools/subnet-calculator/) | Build | — |
| [Subnet Splitter](https://berrykit.in/tools/cidr-splitter/) | Build | — |
| [Text ⇄ ASCII Codes](https://berrykit.in/tools/ascii-converter/) | Web | [Developer Tools](./developer/ascii-converter.html) |
| [Text ⇄ Binary](https://berrykit.in/tools/binary-converter/) | Web | [Developer Tools](./developer/binary-converter.html) |
| [Text ⇄ Octal](https://berrykit.in/tools/octal-converter/) | Web | [Developer Tools](./developer/octal-converter.html) |
| [Text ⇄ Unicode Code Points](https://berrykit.in/tools/code-point-converter/) | Web | [Developer Tools](./developer/code-point-converter.html) |
| [Timestamp Converter](https://berrykit.in/tools/timestamp-converter/) | Web | [Developer Tools](./developer/timestamp-converter.html) |
| [Unicode Character Inspector](https://berrykit.in/tools/unicode-inspector/) | Web | [Developer Tools](./developer/unicode-inspector.html) |
| [Unicode Escape Converter](https://berrykit.in/tools/unicode-converter/) | Web | [Developer Tools](./developer/unicode-converter.html) |
| [URL Cleaner](https://berrykit.in/tools/url-cleaner/) | Web | [Developer Tools](./developer/url-cleaner.html) |
| [URL Decoder](https://berrykit.in/tools/url-decoder/) | Web | [Developer Tools](./developer/url-decoder.html) |
| [URL Encoder](https://berrykit.in/tools/url-encoder/) | Web | [Developer Tools](./developer/url-encoder.html) |
| [URL Parser](https://berrykit.in/tools/url-parser/) | Web | [Developer Tools](./developer/url-parser.html) |
| [User-Agent Inspector](https://berrykit.in/tools/user-agent/) | Build | — |
| [UTM Cleaner](https://berrykit.in/tools/utm-cleaner/) | Web | [Developer Tools](./developer/utm-cleaner.html) |
| [UTM Link Builder](https://berrykit.in/tools/utm-builder/) | Web | [Developer Tools](./developer/utm-builder.html) |
| [UUID Generator](https://berrykit.in/tools/uuid-generator/) | Web | [Developer Tools](./developer/uuid-generator.html) |
| [XML Formatter](https://berrykit.in/tools/xml-formatter/) | Build | — |
| [XML Validator](https://berrykit.in/tools/xml-validator/) | Web | [Developer Tools](./developer/xml-validator.html) |
| [YAML Formatter](https://berrykit.in/tools/yaml-formatter/) | Web | [Developer Tools](./developer/yaml-formatter.html) |
| [YAML ⇄ JSON](https://berrykit.in/tools/yaml-json/) | Web | [Developer Tools](./developer/yaml-json.html) |

## Image tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add Border & Frame](https://berrykit.in/tools/image-border/) | Web | [Image Studio](./image-studio/image-border.html) |
| [Add Caption to Image](https://berrykit.in/tools/add-caption/) | Web | [Image Studio](./image-studio/add-caption.html) |
| [Add Text to Image](https://berrykit.in/tools/add-text-to-image/) | Web | [image-editor](./image-editor) |
| [App Icon Generator](https://berrykit.in/tools/app-icon-generator/) | Web | [Image Studio](./image-studio/app-icon-generator.html) |
| [AVIF to JPG](https://berrykit.in/tools/avif-to-jpg/) | Web | [image-converter](./image-converter) |
| [AVIF to PNG](https://berrykit.in/tools/avif-to-png/) | Web | [image-converter](./image-converter) |
| [Batch Compressor](https://berrykit.in/tools/batch-compress/) | Web | [image-compressor](./image-compressor) |
| [Batch Converter](https://berrykit.in/tools/batch-convert/) | Web | [image-converter](./image-converter) |
| [Batch Crop to Ratio](https://berrykit.in/tools/batch-crop/) | Web | [Image Studio](./image-studio/batch-crop.html) |
| [Batch Resize](https://berrykit.in/tools/batch-resize/) | Web | [Image Studio](./image-studio/batch-resize.html) |
| [Batch Rotate](https://berrykit.in/tools/batch-rotate/) | Web | [Image Studio](./image-studio/batch-rotate.html) |
| [Black & White Threshold](https://berrykit.in/tools/threshold-image/) | Web | [Image Studio](./image-studio/threshold-image.html) |
| [Blur & Redact](https://berrykit.in/tools/image-redact/) | Web | [Image Studio](./image-studio/image-redact.html) |
| [Blur Image](https://berrykit.in/tools/blur-image/) | Web | [image-editor](./image-editor) |
| [BMP to PNG](https://berrykit.in/tools/bmp-to-png/) | Web | [image-converter](./image-converter) |
| [Browser Mockup](https://berrykit.in/tools/browser-mockup/) | Web | [Image Studio](./image-studio/browser-mockup.html) |
| [Circle Crop](https://berrykit.in/tools/circle-crop/) | Web | [Image Studio](./image-studio/circle-crop.html) |
| [Color Blindness Check (Image)](https://berrykit.in/tools/image-color-blindness/) | Web | [Image Studio](./image-studio/image-color-blindness.html) |
| [Color Extractor](https://berrykit.in/tools/color-extractor/) | Web | [Image Studio](./image-studio/color-extractor.html) |
| [Colorize Image](https://berrykit.in/tools/colorize-image/) | Web | [Image Studio](./image-studio/colorize-image.html) |
| [Contact Sheet](https://berrykit.in/tools/contact-sheet/) | Web | [Image Studio](./image-studio/contact-sheet.html) |
| [Duotone Effect](https://berrykit.in/tools/duotone-generator/) | Web | [Image Studio](./image-studio/duotone-generator.html) |
| [Edge Detection](https://berrykit.in/tools/edge-detection/) | Web | [Image Studio](./image-studio/edge-detection.html) |
| [Emboss Effect](https://berrykit.in/tools/emboss-image/) | Web | [Image Studio](./image-studio/emboss-image.html) |
| [Favicon Generator](https://berrykit.in/tools/favicon-generator/) | Web | [Image Studio](./image-studio/favicon-generator.html) |
| [Film Grain](https://berrykit.in/tools/film-grain/) | Web | [Image Studio](./image-studio/film-grain.html) |
| [Gamma Correction](https://berrykit.in/tools/gamma-correction/) | Web | [Image Studio](./image-studio/gamma-correction.html) |
| [GIF Maker](https://berrykit.in/tools/gif-maker/) | Web | [Image Studio](./image-studio/gif-maker.html) |
| [GIF to PNG](https://berrykit.in/tools/gif-to-png/) | Web | [Image Studio](./image-studio/gif-to-png.html) |
| [Grayscale Image](https://berrykit.in/tools/grayscale-image/) | Web | [image-editor](./image-editor) |
| [Green Screen Remover](https://berrykit.in/tools/green-screen-remover/) | Web | [Image Studio](./image-studio/green-screen-remover.html) |
| [Halftone Generator](https://berrykit.in/tools/halftone-generator/) | Web | [Image Studio](./image-studio/halftone-generator.html) |
| [Handwriting to Text](https://berrykit.in/tools/handwriting-to-text/) | Build | — |
| [Hue Shift](https://berrykit.in/tools/hue-shift/) | Web | [image-editor](./image-editor) |
| [Image Combiner](https://berrykit.in/tools/image-combine/) | Web | [Image Studio](./image-studio/image-combine.html) |
| [Image Compare](https://berrykit.in/tools/image-compare/) | Web | [Image Studio](./image-studio/image-compare.html) |
| [Image Compressor](https://berrykit.in/tools/image-compress/) | Web | [image-compressor](./image-compressor) |
| [Image Converter](https://berrykit.in/tools/image-convert/) | Web | [image-converter](./image-converter) |
| [Image Cropper](https://berrykit.in/tools/image-crop/) | Web | [image-editor](./image-editor) |
| [Image Dimensions](https://berrykit.in/tools/image-dimensions/) | Web | [image-pixel-resizer](./image-pixel-resizer) |
| [Image Effects](https://berrykit.in/tools/image-effects/) | Web | [image-editor](./image-editor) |
| [Image Filters](https://berrykit.in/tools/image-filters/) | Web | [image-editor](./image-editor) |
| [Image Flipper](https://berrykit.in/tools/image-flip/) | Web | [Image Studio](./image-studio/image-flip.html) |
| [Image Metadata](https://berrykit.in/tools/image-metadata/) | Web | [Image Studio](./image-studio/image-metadata.html) |
| [Image Optimizer](https://berrykit.in/tools/image-optimizer/) | Web | [image-compressor](./image-compressor) |
| [Image Resizer](https://berrykit.in/tools/image-resize/) | Web | [image-pixel-resizer](./image-pixel-resizer) |
| [Image Rotator](https://berrykit.in/tools/image-rotate/) | Web | [image-editor](./image-editor) |
| [Image Splitter](https://berrykit.in/tools/image-split/) | Web | [Image Studio](./image-studio/image-split.html) |
| [Image to ASCII Art](https://berrykit.in/tools/image-to-ascii/) | Web | [Image Studio](./image-studio/image-to-ascii.html) |
| [Image to Base64](https://berrykit.in/tools/image-to-base64/) | Web | [Image Studio](./image-studio/image-to-base64.html) |
| [Image to ICO](https://berrykit.in/tools/image-to-ico/) | Web | [Image Studio](./image-studio/image-to-ico.html) |
| [Image Viewer](https://berrykit.in/tools/image-viewer/) | Web | [Image Studio](./image-studio/image-viewer.html) |
| [Image Watermark](https://berrykit.in/tools/image-watermark/) | Web | [Image Studio](./image-studio/image-watermark.html) |
| [Invert Colors](https://berrykit.in/tools/invert-image/) | Web | [Image Studio](./image-studio/invert-image.html) |
| [JPG to PNG](https://berrykit.in/tools/jpg-to-png/) | Web | [image-converter](./image-converter) |
| [JPG to WebP](https://berrykit.in/tools/jpg-to-webp/) | Web | [image-converter](./image-converter) |
| [Laptop Mockup](https://berrykit.in/tools/laptop-mockup/) | Web | [Image Studio](./image-studio/laptop-mockup.html) |
| [Letter / Emoji Favicon](https://berrykit.in/tools/text-favicon/) | Web | [Image Studio](./image-studio/text-favicon.html) |
| [macOS Window Frame](https://berrykit.in/tools/macos-window-frame/) | Web | [Image Studio](./image-studio/macos-window-frame.html) |
| [Meme Generator](https://berrykit.in/tools/meme-generator/) | Web | [Image Studio](./image-studio/meme-generator.html) |
| [Palette from Image](https://berrykit.in/tools/image-palette/) | Web | [Image Studio](./image-studio/image-palette.html) |
| [Phone Mockup](https://berrykit.in/tools/phone-mockup/) | Web | [Image Studio](./image-studio/phone-mockup.html) |
| [Photo Editor](https://berrykit.in/tools/photo-editor/) | Web | [image-editor](./image-editor) |
| [Photo to Pencil Sketch](https://berrykit.in/tools/photo-to-sketch/) | Web | [Image Studio](./image-studio/photo-to-sketch.html) |
| [Pixelate](https://berrykit.in/tools/image-pixelate/) | Web | [Image Studio](./image-studio/image-pixelate.html) |
| [Pixelate Image](https://berrykit.in/tools/pixel-art-maker/) | Web | [Image Studio](./image-studio/pixel-art-maker.html) |
| [Placeholder Image Generator](https://berrykit.in/tools/placeholder-image/) | Web | [Image Studio](./image-studio/placeholder-image.html) |
| [PNG to JPG](https://berrykit.in/tools/png-to-jpg/) | Web | [image-converter](./image-converter) |
| [PNG to WebP](https://berrykit.in/tools/png-to-webp/) | Web | [image-converter](./image-converter) |
| [Posterize Image](https://berrykit.in/tools/posterize-image/) | Web | [Image Studio](./image-studio/posterize-image.html) |
| [Remove Metadata](https://berrykit.in/tools/remove-metadata/) | Web | [Image Studio](./image-studio/remove-metadata.html) |
| [Remove Solid Background](https://berrykit.in/tools/remove-background/) | Web | [bg-remove](./bg-remove) |
| [Remove White Background](https://berrykit.in/tools/remove-white-background/) | Web | [Image Studio](./image-studio/remove-white-background.html) |
| [Rotate, Flip & Crop (Batch)](https://berrykit.in/tools/image-transform/) | Web | [Image Studio](./image-studio/image-transform.html) |
| [Rounded Corners](https://berrykit.in/tools/rounded-corners/) | Web | [Image Studio](./image-studio/rounded-corners.html) |
| [Screenshot Studio](https://berrykit.in/tools/screenshot-studio/) | Web | [Image Studio](./image-studio/screenshot-studio.html) |
| [Sepia Filter](https://berrykit.in/tools/sepia-filter/) | Web | [image-editor](./image-editor) |
| [Sharpen Image](https://berrykit.in/tools/sharpen-image/) | Web | [Image Studio](./image-studio/sharpen-image.html) |
| [Signature Extractor](https://berrykit.in/tools/signature-extractor/) | Web | [Image Studio](./image-studio/signature-extractor.html) |
| [Solarize](https://berrykit.in/tools/solarize-image/) | Web | [Image Studio](./image-studio/solarize-image.html) |
| [Sprite Sheet Generator](https://berrykit.in/tools/sprite-sheet-generator/) | Web | [Image Studio](./image-studio/sprite-sheet-generator.html) |
| [Stitch Images (Side by Side)](https://berrykit.in/tools/screenshot-stitch-horizontal/) | Web | [Image Studio](./image-studio/screenshot-stitch-horizontal.html) |
| [Stitch Screenshots (Vertical)](https://berrykit.in/tools/screenshot-stitch-vertical/) | Web | [Image Studio](./image-studio/screenshot-stitch-vertical.html) |
| [Vignette](https://berrykit.in/tools/vignette-effect/) | Web | [image-editor](./image-editor) |
| [WebP to JPG](https://berrykit.in/tools/webp-to-jpg/) | Web | [image-converter](./image-converter) |
| [WebP to PNG](https://berrykit.in/tools/webp-to-png/) | Web | [image-converter](./image-converter) |
| [Windows Window Frame](https://berrykit.in/tools/windows-window-frame/) | Web | [Image Studio](./image-studio/windows-window-frame.html) |

## Utilities

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add / Subtract Days](https://berrykit.in/tools/add-days/) | Web | [Utilities](./utilities/add-days.html) |
| [Age Calculator](https://berrykit.in/tools/age-calculator/) | Web | [age-calculator](./age-calculator) |
| [Amount in Words (Cheque Writer)](https://berrykit.in/tools/amount-in-words/) | Build | — |
| [Area Converter](https://berrykit.in/tools/area-converter/) | Web | [unit-converter](./unit-converter) |
| [Aspect Ratio Calculator](https://berrykit.in/tools/aspect-ratio/) | Web | [Utilities](./utilities/aspect-ratio.html) |
| [Average Calculator](https://berrykit.in/tools/average-calculator/) | Web | [Utilities](./utilities/average-calculator.html) |
| [Barcode Generator](https://berrykit.in/tools/barcode-generator/) | Build | — |
| [BMI Calculator](https://berrykit.in/tools/bmi-calculator/) | Web | [Utilities](./utilities/bmi-calculator.html) |
| [Bytes Converter](https://berrykit.in/tools/bytes-converter/) | Web | [unit-converter](./unit-converter) |
| [CAGR Calculator](https://berrykit.in/tools/cagr-calculator/) | Web | [Utilities](./utilities/cagr-calculator.html) |
| [Calorie Calculator (TDEE)](https://berrykit.in/tools/calorie-calculator/) | Build | — |
| [Compound Interest](https://berrykit.in/tools/compound-interest/) | Web | [Utilities](./utilities/compound-interest.html) |
| [Contact QR Code (vCard)](https://berrykit.in/tools/vcard-qr/) | Web | [qr-generator](./qr-generator) |
| [Countdown](https://berrykit.in/tools/countdown-timer/) | Web | [Utilities](./utilities/countdown-timer.html) |
| [Countdown Timer](https://berrykit.in/tools/timer/) | Web | [Utilities](./utilities/timer.html) |
| [Date Difference](https://berrykit.in/tools/date-difference/) | Web | [Utilities](./utilities/date-difference.html) |
| [Dice Roller & Coin Flip](https://berrykit.in/tools/dice-roller/) | Web | [Utilities](./utilities/dice-roller.html) |
| [Discount Calculator](https://berrykit.in/tools/discount-calculator/) | Web | [Utilities](./utilities/discount-calculator.html) |
| [DPI & Print Size](https://berrykit.in/tools/dpi-calculator/) | Web | [Utilities](./utilities/dpi-calculator.html) |
| [Duration Calculator](https://berrykit.in/tools/duration-calculator/) | Web | [work-hour](./work-hour) |
| [EAN-13 Barcode](https://berrykit.in/tools/ean-barcode/) | Build | — |
| [Electricity Cost Calculator](https://berrykit.in/tools/electricity-cost-calculator/) | Web | [Utilities](./utilities/electricity-cost-calculator.html) |
| [EMI Calculator](https://berrykit.in/tools/emi-calculator/) | Web | [Utilities](./utilities/emi-calculator.html) |
| [Exponent & Root Calculator](https://berrykit.in/tools/exponent-calculator/) | Web | [Utilities](./utilities/exponent-calculator.html) |
| [Factorial Calculator](https://berrykit.in/tools/factorial-calculator/) | Web | [Utilities](./utilities/factorial-calculator.html) |
| [Fraction Calculator](https://berrykit.in/tools/fraction-calculator/) | Web | [Utilities](./utilities/fraction-calculator.html) |
| [Fuel Cost Calculator](https://berrykit.in/tools/fuel-cost-calculator/) | Web | [Utilities](./utilities/fuel-cost-calculator.html) |
| [GCD & LCM Calculator](https://berrykit.in/tools/gcd-lcm/) | Web | [Utilities](./utilities/gcd-lcm.html) |
| [Inflation Calculator](https://berrykit.in/tools/inflation-calculator/) | Web | [Utilities](./utilities/inflation-calculator.html) |
| [ISO 8601 Formatter](https://berrykit.in/tools/iso-8601-formatter/) | Web | [Utilities](./utilities/iso-8601-formatter.html) |
| [Length Converter](https://berrykit.in/tools/length-converter/) | Web | [unit-converter](./unit-converter) |
| [Loan Calculator](https://berrykit.in/tools/loan-calculator/) | Web | [Utilities](./utilities/loan-calculator.html) |
| [Logarithm Calculator](https://berrykit.in/tools/logarithm-calculator/) | Web | [Utilities](./utilities/logarithm-calculator.html) |
| [Modulo Calculator](https://berrykit.in/tools/modulo-calculator/) | Web | [Utilities](./utilities/modulo-calculator.html) |
| [Mortgage Calculator](https://berrykit.in/tools/mortgage-calculator/) | Web | [Utilities](./utilities/mortgage-calculator.html) |
| [Number Base Converter](https://berrykit.in/tools/number-base-converter/) | Web | [Utilities](./utilities/number-base-converter.html) |
| [Number to Words](https://berrykit.in/tools/number-to-words/) | Build | — |
| [Percentage Calculator](https://berrykit.in/tools/percentage-calculator/) | Web | [Utilities](./utilities/percentage-calculator.html) |
| [Percentage Change](https://berrykit.in/tools/percentage-change/) | Web | [Utilities](./utilities/percentage-change.html) |
| [Phone Number Validator](https://berrykit.in/tools/phone-number-validator/) | Build | — |
| [Pomodoro Timer](https://berrykit.in/tools/pomodoro-timer/) | Web | [Utilities](./utilities/pomodoro-timer.html) |
| [Prime Number Checker](https://berrykit.in/tools/prime-checker/) | Build | — |
| [Proportion Calculator](https://berrykit.in/tools/proportion-calculator/) | Web | [Utilities](./utilities/proportion-calculator.html) |
| [Puzzle Solver](https://berrykit.in/tools/puzzle-solver/) | Build | — |
| [QR Code Generator](https://berrykit.in/tools/qr-generator/) | Web | [qr-generator](./qr-generator) |
| [QR Code Scanner](https://berrykit.in/tools/qr-scanner/) | Web | [Utilities](./utilities/qr-scanner.html) |
| [Quadratic Equation Solver](https://berrykit.in/tools/quadratic-solver/) | Web | [Utilities](./utilities/quadratic-solver.html) |
| [Random Color Generator](https://berrykit.in/tools/random-color/) | Web | [Utilities](./utilities/random-color.html) |
| [Random Name Generator](https://berrykit.in/tools/random-name/) | Build | — |
| [Random Number Generator](https://berrykit.in/tools/random-number/) | Web | [Utilities](./utilities/random-number.html) |
| [Random Picker](https://berrykit.in/tools/random-picker/) | Web | [Utilities](./utilities/random-picker.html) |
| [Ratio Calculator](https://berrykit.in/tools/ratio-calculator/) | Web | [Utilities](./utilities/ratio-calculator.html) |
| [Relative Time](https://berrykit.in/tools/relative-time/) | Build | — |
| [Resolution Calculator](https://berrykit.in/tools/resolution-calculator/) | Web | [Utilities](./utilities/resolution-calculator.html) |
| [Roman Numeral Converter](https://berrykit.in/tools/roman-numerals/) | Web | [Utilities](./utilities/roman-numerals.html) |
| [Rule of 72](https://berrykit.in/tools/rule-of-72/) | Web | [Utilities](./utilities/rule-of-72.html) |
| [Running Pace Calculator](https://berrykit.in/tools/pace-calculator/) | Web | [Utilities](./utilities/pace-calculator.html) |
| [Savings Goal Calculator](https://berrykit.in/tools/savings-goal/) | Web | [Utilities](./utilities/savings-goal.html) |
| [Scientific Calculator](https://berrykit.in/tools/scientific-calculator/) | Web | [Utilities](./utilities/scientific-calculator.html) |
| [SGPA to CGPA Calculator](https://berrykit.in/tools/sgpa-to-cgpa/) | Web | [Utilities](./utilities/sgpa-to-cgpa.html) |
| [Simple Interest](https://berrykit.in/tools/simple-interest/) | Web | [Utilities](./utilities/simple-interest.html) |
| [SIP Calculator](https://berrykit.in/tools/sip-calculator/) | Web | [Utilities](./utilities/sip-calculator.html) |
| [Speed Converter](https://berrykit.in/tools/speed-converter/) | Web | [unit-converter](./unit-converter) |
| [Split Bill Calculator](https://berrykit.in/tools/split-bill/) | Web | [Utilities](./utilities/split-bill.html) |
| [Stopwatch](https://berrykit.in/tools/stopwatch/) | Web | [Utilities](./utilities/stopwatch.html) |
| [Temperature Converter](https://berrykit.in/tools/temperature-converter/) | Web | [unit-converter](./unit-converter) |
| [Time Calculator](https://berrykit.in/tools/time-calculator/) | Partial | [work-hour](./work-hour) |
| [Time Zone Converter](https://berrykit.in/tools/timezone-converter/) | Web | [Utilities](./utilities/timezone-converter.html) |
| [Tip Calculator](https://berrykit.in/tools/tip-calculator/) | Web | [Utilities](./utilities/tip-calculator.html) |
| [Unit Converter](https://berrykit.in/tools/unit-converter/) | Web | [unit-converter](./unit-converter) |
| [Unit Price Comparison](https://berrykit.in/tools/unit-price/) | Web | [Utilities](./utilities/unit-price.html) |
| [Unix Timestamp](https://berrykit.in/tools/unix-timestamp/) | Web | [Utilities](./utilities/unix-timestamp.html) |
| [UPC-A Barcode](https://berrykit.in/tools/upc-barcode/) | Build | — |
| [VAT / GST / Sales Tax](https://berrykit.in/tools/vat-calculator/) | Web | [Utilities](./utilities/vat-calculator.html) |
| [Volume Converter](https://berrykit.in/tools/volume-converter/) | Web | [unit-converter](./unit-converter) |
| [Week Number](https://berrykit.in/tools/week-number/) | Web | [Utilities](./utilities/week-number.html) |
| [Weight Converter](https://berrykit.in/tools/weight-converter/) | Web | [unit-converter](./unit-converter) |
| [Weighted Average](https://berrykit.in/tools/weighted-average/) | Web | [Utilities](./utilities/weighted-average.html) |
| [Wi-Fi QR Code](https://berrykit.in/tools/wifi-qr/) | Web | [qr-generator](./qr-generator) |
| [Working Days Calculator](https://berrykit.in/tools/working-days/) | Web | [Utilities](./utilities/working-days.html) |
| [World Clock](https://berrykit.in/tools/world-clock/) | Web | [Utilities](./utilities/world-clock.html) |

## Text tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Active to Passive Voice Converter](https://berrykit.in/tools/active-to-passive-voice-converter/) | Build | — |
| [Bold Text Generator](https://berrykit.in/tools/bold-text-generator/) | Web | [Text Tools](./text-tools/index.html#bold-text-generator) |
| [Bubble Text](https://berrykit.in/tools/bubble-text/) | Web | [Text Tools](./text-tools/index.html#bubble-text) |
| [camelCase](https://berrykit.in/tools/camel-case/) | Web | [Text Tools](./text-tools/index.html#camel-case) |
| [Case Converter](https://berrykit.in/tools/case-converter/) | Web | [Text Tools](./text-tools/index.html#case-converter) |
| [Character Counter](https://berrykit.in/tools/character-counter/) | Web | [Text Tools](./text-tools/index.html#character-counter) |
| [CONSTANT_CASE](https://berrykit.in/tools/constant-case/) | Web | [Text Tools](./text-tools/index.html#constant-case) |
| [Cursive Text Generator](https://berrykit.in/tools/cursive-text-generator/) | Build | — |
| [Direct to Indirect Speech Converter](https://berrykit.in/tools/direct-to-indirect-speech-converter/) | Build | — |
| [dot.case](https://berrykit.in/tools/dot-case/) | Web | [Text Tools](./text-tools/index.html#dot-case) |
| [Duplicate Word Finder](https://berrykit.in/tools/duplicate-word-finder/) | Web | [Text Tools](./text-tools/index.html#duplicate-word-finder) |
| [Extract Emails](https://berrykit.in/tools/extract-emails/) | Web | [Text Tools](./text-tools/index.html#extract-emails) |
| [Extract Hashtags](https://berrykit.in/tools/extract-hashtags/) | Web | [Text Tools](./text-tools/index.html#extract-hashtags) |
| [Extract Mentions](https://berrykit.in/tools/extract-mentions/) | Web | [Text Tools](./text-tools/index.html#extract-mentions) |
| [Extract Numbers](https://berrykit.in/tools/extract-numbers/) | Web | [Text Tools](./text-tools/index.html#extract-numbers) |
| [Extract Phone Numbers](https://berrykit.in/tools/extract-phone-numbers/) | Web | [Text Tools](./text-tools/index.html#extract-phone-numbers) |
| [Extract URLs](https://berrykit.in/tools/extract-urls/) | Web | [Text Tools](./text-tools/index.html#extract-urls) |
| [Fancy Text Generator](https://berrykit.in/tools/fancy-text-generator/) | Web | [Text Tools](./text-tools/index.html#fancy-text-generator) |
| [Fancy Text to Plain Text](https://berrykit.in/tools/fancy-to-plain-text/) | Web | [Text Tools](./text-tools/index.html#fancy-to-plain-text) |
| [Find & Replace](https://berrykit.in/tools/find-replace/) | Web | [Text Tools](./text-tools/index.html#find-replace) |
| [Grammar Checker](https://berrykit.in/tools/grammar-checker/) | Build | — |
| [HTML to Markdown](https://berrykit.in/tools/html-to-markdown/) | Build | — |
| [Italic Text Generator](https://berrykit.in/tools/italic-text-generator/) | Web | [Text Tools](./text-tools/index.html#italic-text-generator) |
| [kebab-case](https://berrykit.in/tools/kebab-case/) | Web | [Text Tools](./text-tools/index.html#kebab-case) |
| [Line Counter](https://berrykit.in/tools/line-counter/) | Web | [Text Tools](./text-tools/index.html#line-counter) |
| [Line Numbers](https://berrykit.in/tools/line-numbers/) | Web | [Text Tools](./text-tools/index.html#line-numbers) |
| [Lorem Ipsum](https://berrykit.in/tools/lorem-ipsum/) | Build | — |
| [lowercase](https://berrykit.in/tools/lowercase/) | Web | [Text Tools](./text-tools/index.html#lowercase) |
| [Markdown Diff](https://berrykit.in/tools/markdown-diff/) | Build | — |
| [Markdown Editor](https://berrykit.in/tools/markdown-editor/) | Build | — |
| [Markdown Formatter](https://berrykit.in/tools/markdown-formatter/) | Build | — |
| [Markdown Link Extractor](https://berrykit.in/tools/markdown-link-extractor/) | Build | — |
| [Markdown Preview](https://berrykit.in/tools/markdown-preview/) | Build | — |
| [Markdown to HTML](https://berrykit.in/tools/markdown-to-html/) | Build | — |
| [Markdown TOC Generator](https://berrykit.in/tools/markdown-toc/) | Build | — |
| [Paragraph Counter](https://berrykit.in/tools/paragraph-counter/) | Web | [Text Tools](./text-tools/index.html#paragraph-counter) |
| [PascalCase](https://berrykit.in/tools/pascal-case/) | Web | [Text Tools](./text-tools/index.html#pascal-case) |
| [Passive to Active Voice Converter](https://berrykit.in/tools/passive-to-active-voice/) | Build | — |
| [path/case](https://berrykit.in/tools/path-case/) | Web | [Text Tools](./text-tools/index.html#path-case) |
| [Reading Time](https://berrykit.in/tools/reading-time/) | Web | [Text Tools](./text-tools/index.html#reading-time) |
| [Remove Duplicate Lines](https://berrykit.in/tools/remove-duplicate-lines/) | Web | [Text Tools](./text-tools/index.html#remove-duplicate-lines) |
| [Remove Empty Lines](https://berrykit.in/tools/remove-empty-lines/) | Web | [Text Tools](./text-tools/index.html#remove-empty-lines) |
| [Remove Extra Spaces](https://berrykit.in/tools/remove-extra-spaces/) | Web | [Text Tools](./text-tools/index.html#remove-extra-spaces) |
| [Repeated Phrase Finder](https://berrykit.in/tools/repeated-phrase-finder/) | Web | [Text Tools](./text-tools/index.html#repeated-phrase-finder) |
| [Reverse Lines](https://berrykit.in/tools/reverse-lines/) | Web | [Text Tools](./text-tools/index.html#reverse-lines) |
| [Sentence case](https://berrykit.in/tools/sentence-case/) | Web | [Text Tools](./text-tools/index.html#sentence-case) |
| [Sentence Counter](https://berrykit.in/tools/sentence-counter/) | Web | [Text Tools](./text-tools/index.html#sentence-counter) |
| [Sentence Rewriter](https://berrykit.in/tools/sentence-rewriter/) | Build | — |
| [Shuffle Lines](https://berrykit.in/tools/shuffle-lines/) | Web | [Text Tools](./text-tools/index.html#shuffle-lines) |
| [Slug Generator](https://berrykit.in/tools/slug-generator/) | Web | [Text Tools](./text-tools/index.html#slug-generator) |
| [Small Caps Text](https://berrykit.in/tools/small-caps-text/) | Build | — |
| [Smart Quotes to Straight](https://berrykit.in/tools/smart-quotes/) | Web | [Text Tools](./text-tools/index.html#smart-quotes) |
| [snake_case](https://berrykit.in/tools/snake-case/) | Web | [Text Tools](./text-tools/index.html#snake-case) |
| [Sort Lines](https://berrykit.in/tools/sort-lines/) | Web | [Text Tools](./text-tools/index.html#sort-lines) |
| [Strikethrough Text](https://berrykit.in/tools/strikethrough-text/) | Web | [Text Tools](./text-tools/index.html#strikethrough-text) |
| [Strip HTML Tags](https://berrykit.in/tools/strip-html-tags/) | Web | [Text Tools](./text-tools/index.html#strip-html-tags) |
| [Text Analyzer](https://berrykit.in/tools/text-analyzer/) | Web | [Text Tools](./text-tools/index.html#text-analyzer) |
| [Text Cleaner](https://berrykit.in/tools/text-cleaner/) | Web | [Text Tools](./text-tools/index.html#text-cleaner) |
| [Text Diff](https://berrykit.in/tools/text-diff/) | Build | — |
| [Title Case](https://berrykit.in/tools/title-case/) | Web | [Text Tools](./text-tools/index.html#title-case) |
| [Trim Whitespace](https://berrykit.in/tools/trim-whitespace/) | Web | [Text Tools](./text-tools/index.html#trim-whitespace) |
| [UPPERCASE](https://berrykit.in/tools/uppercase/) | Web | [Text Tools](./text-tools/index.html#uppercase) |
| [Upside Down Text](https://berrykit.in/tools/upside-down-text/) | Build | — |
| [Whitespace Visualizer](https://berrykit.in/tools/whitespace-visualizer/) | Web | [Text Tools](./text-tools/index.html#whitespace-visualizer) |
| [Word Counter](https://berrykit.in/tools/word-counter/) | Web | [Text Tools](./text-tools/index.html#word-counter) |

## PDF tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add Date to PDF](https://berrykit.in/tools/pdf-add-date/) | Web | [PDF Tools](./pdf-tools/pdf-add-date/index.html) |
| [Add Margins to PDF](https://berrykit.in/tools/pdf-margins/) | Web | [PDF Tools](./pdf-tools/pdf-margins/index.html) |
| [Add Page Numbers](https://berrykit.in/tools/pdf-page-numbers/) | Web | [pdf-tools](./pdf-tools) |
| [Add Watermark](https://berrykit.in/tools/pdf-watermark/) | Web | [pdf-tools](./pdf-tools) |
| [Bates Numbering](https://berrykit.in/tools/pdf-bates/) | Web | [PDF Tools](./pdf-tools/pdf-bates/index.html) |
| [Change PDF Password](https://berrykit.in/tools/pdf-change-password/) | Web | [PDF Tools](./pdf-tools/Protect-PDF/index.html) |
| [Compare PDFs](https://berrykit.in/tools/pdf-compare/) | Web | [PDF Tools](./pdf-tools/pdf-compare/index.html) |
| [Compress PDF](https://berrykit.in/tools/pdf-compress/) | Web | [pdf-tools](./pdf-tools) |
| [Crop PDF](https://berrykit.in/tools/pdf-crop/) | Web | [pdf-tools](./pdf-tools) |
| [Delete Pages](https://berrykit.in/tools/pdf-delete-pages/) | Web | [pdf-tools](./pdf-tools) |
| [Duplicate Pages](https://berrykit.in/tools/pdf-duplicate/) | Web | [PDF Tools](./pdf-tools/pdf-duplicate/index.html) |
| [Extract Odd or Even Pages](https://berrykit.in/tools/pdf-extract-odd-even/) | Web | [PDF Tools](./pdf-tools/pdf-extract-odd-even/index.html) |
| [Extract Pages](https://berrykit.in/tools/pdf-extract/) | Web | [pdf-tools](./pdf-tools) |
| [Extract PDF Images](https://berrykit.in/tools/pdf-images/) | Web | [PDF Tools](./pdf-tools/pdf-images/index.html) |
| [Flatten PDF Form](https://berrykit.in/tools/pdf-flatten/) | Web | [PDF Tools](./pdf-tools/pdf-flatten/index.html) |
| [HTML to PDF](https://berrykit.in/tools/html-to-pdf/) | Web | [pdf-tools](./pdf-tools) |
| [Images to PDF](https://berrykit.in/tools/images-to-pdf/) | Web | [pdf-tools](./pdf-tools) |
| [Markdown to PDF](https://berrykit.in/tools/markdown-to-pdf/) | Web | [PDF Tools](./pdf-tools/markdown-to-pdf/index.html) |
| [Merge Front & Back Scans](https://berrykit.in/tools/pdf-interleave/) | Web | [PDF Tools](./pdf-tools/pdf-interleave/index.html) |
| [Merge PDF](https://berrykit.in/tools/pdf-merge/) | Web | [pdf-tools](./pdf-tools) |
| [N-up PDF (Pages per Sheet)](https://berrykit.in/tools/pdf-n-up/) | Web | [PDF Tools](./pdf-tools/pdf-n-up/index.html) |
| [Page Organizer](https://berrykit.in/tools/pdf-organizer/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Annotator](https://berrykit.in/tools/pdf-annotate/) | Web | [PDF Tools](./pdf-tools/pdf-annotate/index.html) |
| [PDF Attachment Extractor](https://berrykit.in/tools/pdf-attachments/) | Web | [PDF Tools](./pdf-tools/pdf-attachments/index.html) |
| [PDF Booklet Maker](https://berrykit.in/tools/pdf-booklet/) | Web | [PDF Tools](./pdf-tools/pdf-booklet/index.html) |
| [PDF Color Space Inspector](https://berrykit.in/tools/pdf-color-space/) | Web | [PDF Tools](./pdf-tools/pdf-color-space/index.html) |
| [PDF Editor](https://berrykit.in/tools/pdf-editor/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Font Inspector](https://berrykit.in/tools/pdf-fonts/) | Web | [PDF Tools](./pdf-tools/pdf-fonts/index.html) |
| [PDF Header & Footer](https://berrykit.in/tools/pdf-header-footer/) | Web | [PDF Tools](./pdf-tools/pdf-header-footer/index.html) |
| [PDF Metadata](https://berrykit.in/tools/pdf-inspector/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Page Counter](https://berrykit.in/tools/pdf-page-counter/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Page Size & Orientation](https://berrykit.in/tools/pdf-page-dimensions/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Presentation Mode](https://berrykit.in/tools/pdf-presentation/) | Web | [PDF Tools](./pdf-tools/pdf-presentation/index.html) |
| [PDF Screenshot](https://berrykit.in/tools/pdf-screenshot/) | Web | [PDF Tools](./pdf-tools/pdf-screenshot/index.html) |
| [PDF Size Analyzer](https://berrykit.in/tools/pdf-size-analyzer/) | Web | [PDF Tools](./pdf-tools/pdf-size-analyzer/index.html) |
| [PDF Structure Inspector](https://berrykit.in/tools/pdf-structure/) | Web | [PDF Tools](./pdf-tools/pdf-structure/index.html) |
| [PDF Studio](https://berrykit.in/tools/pdf-studio/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to HTML](https://berrykit.in/tools/pdf-to-html/) | Web | [PDF Tools](./pdf-tools/pdf-to-html/index.html) |
| [PDF to Images](https://berrykit.in/tools/pdf-to-images/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to JPG](https://berrykit.in/tools/pdf-to-jpg/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to PNG](https://berrykit.in/tools/pdf-to-png/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to Text](https://berrykit.in/tools/pdf-to-text/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to WebP](https://berrykit.in/tools/pdf-to-webp/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Version Checker](https://berrykit.in/tools/pdf-version/) | Web | [PDF Tools](./pdf-tools/pdf-version/index.html) |
| [PDF Viewer](https://berrykit.in/tools/pdf-viewer/) | Web | [PDF Tools](./pdf-tools/pdf-viewer/index.html) |
| [PDF Word Counter](https://berrykit.in/tools/pdf-word-counter/) | Web | [PDF Tools](./pdf-tools/pdf-word-counter/index.html) |
| [PowerPoint to PDF](https://berrykit.in/tools/pptx-to-pdf/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Protect PDF](https://berrykit.in/tools/pdf-protect/) | Web | [pdf-tools](./pdf-tools) |
| [Redact PDF (secure)](https://berrykit.in/tools/pdf-redact/) | Web | [PDF Tools](./pdf-tools/pdf-redact/index.html) |
| [Remove Pages by Range](https://berrykit.in/tools/pdf-delete-blank/) | Web | [PDF Tools](./pdf-tools/pdf-delete-blank/index.html) |
| [Remove PDF Metadata](https://berrykit.in/tools/pdf-remove-metadata/) | Web | [pdf-tools](./pdf-tools) |
| [Reorder Pages](https://berrykit.in/tools/pdf-reorder/) | Web | [pdf-tools](./pdf-tools) |
| [Resize PDF Pages](https://berrykit.in/tools/pdf-resize/) | Web | [PDF Tools](./pdf-tools/pdf-resize/index.html) |
| [Restrict PDF Permissions](https://berrykit.in/tools/pdf-restrict/) | Web | [PDF Tools](./pdf-tools/Protect-PDF/index.html) |
| [Reverse Pages](https://berrykit.in/tools/pdf-reverse/) | Web | [PDF Tools](./pdf-tools/pdf-reverse/index.html) |
| [Rotate Pages](https://berrykit.in/tools/pdf-rotate/) | Web | [pdf-tools](./pdf-tools) |
| [Sign PDF](https://berrykit.in/tools/pdf-sign/) | Web | [pdf-tools](./pdf-tools) |
| [Split PDF](https://berrykit.in/tools/pdf-split/) | Web | [pdf-tools](./pdf-tools) |
| [Text to PDF](https://berrykit.in/tools/text-to-pdf/) | Web | [PDF Tools](./pdf-tools/text-to-pdf/index.html) |
| [Unlock PDF](https://berrykit.in/tools/pdf-unlock/) | Web | [pdf-tools](./pdf-tools) |
| [Word to PDF](https://berrykit.in/tools/docx-to-pdf/) | Windows | [universal-converter](./universal-converter/README.md) |

## Media tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Audio Fade In / Out](https://berrykit.in/tools/audio-fade/) | Web | [Media Tools](./media-tools/audio-fade.html) |
| [Audio Inspector](https://berrykit.in/tools/audio-inspector/) | Web | [Media Tools](./media-tools/audio-inspector.html) |
| [Audio Joiner](https://berrykit.in/tools/audio-joiner/) | Web | [Media Tools](./media-tools/audio-joiner.html) |
| [Audio Spectrogram](https://berrykit.in/tools/audio-spectrogram/) | Web | [Media Tools](./media-tools/audio-spectrogram.html) |
| [Audio to WAV Converter](https://berrykit.in/tools/audio-converter/) | Web | [Media Tools](./media-tools/audio-converter.html) |
| [Audio Trimmer](https://berrykit.in/tools/audio-trimmer/) | Web | [Media Tools](./media-tools/audio-trimmer.html) |
| [Binaural Beats](https://berrykit.in/tools/binaural-beats/) | Web | [Media Tools](./media-tools/binaural-beats.html) |
| [Change Audio Speed](https://berrykit.in/tools/audio-speed/) | Web | [Media Tools](./media-tools/audio-speed.html) |
| [Change Audio Volume](https://berrykit.in/tools/audio-volume/) | Web | [Media Tools](./media-tools/audio-volume.html) |
| [Change Tempo (Keep Pitch)](https://berrykit.in/tools/audio-tempo/) | Web | [Media Tools](./media-tools/audio-tempo.html) |
| [Change Video Speed](https://berrykit.in/tools/video-speed/) | Web | [Media Tools](./media-tools/video-speed.html) |
| [Compress Video](https://berrykit.in/tools/video-compress/) | Web | [Media Tools](./media-tools/video-compress.html) |
| [Crop Video](https://berrykit.in/tools/video-crop/) | Web | [Media Tools](./media-tools/video-crop.html) |
| [DTMF Tone Generator](https://berrykit.in/tools/dtmf-generator/) | Web | [Media Tools](./media-tools/dtmf-generator.html) |
| [Extract Audio from Video](https://berrykit.in/tools/extract-audio/) | Web | [Media Tools](./media-tools/extract-audio.html) |
| [Frequency Sweep](https://berrykit.in/tools/frequency-sweep/) | Web | [Media Tools](./media-tools/frequency-sweep.html) |
| [GIF Frame Extractor](https://berrykit.in/tools/gif-frames/) | Web | [Media Tools](./media-tools/gif-frames.html) |
| [Images to GIF](https://berrykit.in/tools/gif-maker-media/) | Web | [Image Studio](./image-studio/gif-maker.html) |
| [Metronome](https://berrykit.in/tools/metronome/) | Web | [Media Tools](./media-tools/metronome.html) |
| [Normalize Audio](https://berrykit.in/tools/normalize-audio/) | Web | [Media Tools](./media-tools/normalize-audio.html) |
| [Pitch Shifter](https://berrykit.in/tools/audio-pitch/) | Web | [Media Tools](./media-tools/audio-pitch.html) |
| [Remove Audio from Video](https://berrykit.in/tools/mute-video/) | Web | [Media Tools](./media-tools/mute-video.html) |
| [Remove Silence](https://berrykit.in/tools/remove-silence/) | Web | [Media Tools](./media-tools/remove-silence.html) |
| [Resize Video](https://berrykit.in/tools/video-resize/) | Web | [Media Tools](./media-tools/video-resize.html) |
| [Reverse Audio](https://berrykit.in/tools/reverse-audio/) | Web | [Media Tools](./media-tools/reverse-audio.html) |
| [Rotate / Flip Video](https://berrykit.in/tools/video-rotate/) | Web | [Media Tools](./media-tools/video-rotate.html) |
| [Screen Recorder](https://berrykit.in/tools/screen-recorder/) | Web | [Media Tools](./media-tools/screen-recorder.html) |
| [Stereo ↔ Mono](https://berrykit.in/tools/stereo-to-mono/) | Web | [Media Tools](./media-tools/stereo-to-mono.html) |
| [Tone Generator](https://berrykit.in/tools/tone-generator/) | Web | [Media Tools](./media-tools/tone-generator.html) |
| [Trim Video](https://berrykit.in/tools/video-trim/) | Web | [Media Tools](./media-tools/video-trim.html) |
| [Video Converter (WebM / MP4)](https://berrykit.in/tools/video-converter/) | Web | [Media Tools](./media-tools/video-converter.html) |
| [Video Frame Extractor](https://berrykit.in/tools/video-frames/) | Web | [Media Tools](./media-tools/video-frames.html) |
| [Video Metadata](https://berrykit.in/tools/video-inspector/) | Web | [Media Tools](./media-tools/video-inspector.html) |
| [Video Thumbnails](https://berrykit.in/tools/video-thumbnails/) | Web | [Media Tools](./media-tools/video-thumbnails.html) |
| [Video to GIF](https://berrykit.in/tools/video-to-gif/) | Web | [Media Tools](./media-tools/video-to-gif.html) |
| [Voice Recorder](https://berrykit.in/tools/voice-recorder/) | Web | [Media Tools](./media-tools/voice-recorder.html) |
| [Waveform Viewer](https://berrykit.in/tools/audio-waveform/) | Web | [Media Tools](./media-tools/audio-waveform.html) |
| [Webcam Photo](https://berrykit.in/tools/webcam-photo/) | Web | [Media Tools](./media-tools/webcam-photo.html) |
| [Webcam Recorder](https://berrykit.in/tools/webcam-recorder/) | Web | [Media Tools](./media-tools/webcam-recorder.html) |
| [White / Pink / Brown Noise](https://berrykit.in/tools/noise-generator/) | Web | [Media Tools](./media-tools/noise-generator.html) |

## Design tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [8px Grid Calculator](https://berrykit.in/tools/grid-calculator/) | Web | [Design Tools](./design-tools/grid-calculator.html) |
| [Background Generator](https://berrykit.in/tools/background-generator/) | Web | [Design Tools](./design-tools/background-generator.html) |
| [Border Radius](https://berrykit.in/tools/border-radius/) | Web | [Design Tools](./design-tools/border-radius.html) |
| [Color Blindness Simulator](https://berrykit.in/tools/color-blindness-simulator/) | Web | [Design Tools](./design-tools/color-blindness-simulator.html) |
| [Color Picker](https://berrykit.in/tools/color-tools/) | Web | [Design Tools](./design-tools/color-tools.html) |
| [Color Picker](https://berrykit.in/tools/color-picker/) | Web | [Design Tools](./design-tools/color-picker.html) |
| [Contrast Checker](https://berrykit.in/tools/contrast-checker/) | Web | [Design Tools](./design-tools/contrast-checker.html) |
| [CSS Blob Generator](https://berrykit.in/tools/css-blob-generator/) | Web | [Design Tools](./design-tools/css-blob-generator.html) |
| [CSS Button Generator](https://berrykit.in/tools/css-button-generator/) | Web | [Design Tools](./design-tools/css-button-generator.html) |
| [CSS clamp() Generator](https://berrykit.in/tools/clamp-generator/) | Web | [Design Tools](./design-tools/clamp-generator.html) |
| [CSS Noise Generator](https://berrykit.in/tools/css-noise-generator/) | Web | [Design Tools](./design-tools/css-noise-generator.html) |
| [CSS Pattern Generator](https://berrykit.in/tools/css-pattern-generator/) | Web | [Design Tools](./design-tools/css-pattern-generator.html) |
| [Font Pairing](https://berrykit.in/tools/font-pairing/) | Web | [Design Tools](./design-tools/font-pairing.html) |
| [Font Preview](https://berrykit.in/tools/font-inspector/) | Web | [Design Tools](./design-tools/font-inspector.html) |
| [Glassmorphism Generator](https://berrykit.in/tools/glassmorphism-generator/) | Web | [Design Tools](./design-tools/glassmorphism-generator.html) |
| [Golden Ratio Calculator](https://berrykit.in/tools/golden-ratio/) | Web | [Design Tools](./design-tools/golden-ratio.html) |
| [Gradient Generator](https://berrykit.in/tools/gradient-generator/) | Web | [Design Tools](./design-tools/gradient-generator.html) |
| [Mesh Gradient Generator](https://berrykit.in/tools/mesh-gradient-generator/) | Web | [Design Tools](./design-tools/mesh-gradient-generator.html) |
| [Neo-Brutalism Generator](https://berrykit.in/tools/neo-brutalism-generator/) | Web | [Design Tools](./design-tools/neo-brutalism-generator.html) |
| [Neumorphism Generator](https://berrykit.in/tools/neumorphism-generator/) | Web | [Design Tools](./design-tools/neumorphism-generator.html) |
| [Noise Texture Generator](https://berrykit.in/tools/noise-texture-generator/) | Web | [Design Tools](./design-tools/noise-texture-generator.html) |
| [Palette Generator](https://berrykit.in/tools/palette-generator/) | Web | [Design Tools](./design-tools/palette-generator.html) |
| [Pattern Generator](https://berrykit.in/tools/pattern-generator/) | Web | [Design Tools](./design-tools/pattern-generator.html) |
| [px ⇄ rem / em Converter](https://berrykit.in/tools/px-to-rem/) | Web | [Design Tools](./design-tools/px-to-rem.html) |
| [Responsive Font Calculator](https://berrykit.in/tools/responsive-font-calculator/) | Web | [Design Tools](./design-tools/responsive-font-calculator.html) |
| [Shadow Generator](https://berrykit.in/tools/css-shadow/) | Web | [Design Tools](./design-tools/css-shadow.html) |
| [Spacing Calculator](https://berrykit.in/tools/spacing-calculator/) | Web | [Design Tools](./design-tools/spacing-calculator.html) |
| [SVG Inspector](https://berrykit.in/tools/svg-inspector/) | Web | [Design Tools](./design-tools/svg-inspector.html) |
| [SVG Optimizer](https://berrykit.in/tools/svg-optimizer/) | Web | [Design Tools](./design-tools/svg-optimizer.html) |
| [SVG to PNG](https://berrykit.in/tools/svg-to-png/) | Web | [image-converter](./image-converter) |
| [SVG Viewer](https://berrykit.in/tools/svg-tools/) | Web | [Design Tools](./design-tools/svg-tools.html) |
| [Text Shadow Generator](https://berrykit.in/tools/text-shadow-generator/) | Web | [Design Tools](./design-tools/text-shadow-generator.html) |
| [Type Scale](https://berrykit.in/tools/type-scale/) | Web | [Design Tools](./design-tools/type-scale.html) |
| [Viewport Unit Calculator](https://berrykit.in/tools/viewport-calculator/) | Web | [Design Tools](./design-tools/viewport-calculator.html) |

## Data tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Column Merger](https://berrykit.in/tools/csv-merge-columns/) | Web | [Data & File Tools](./data-tools/csv-merge-columns.html) |
| [Column Splitter](https://berrykit.in/tools/csv-split-column/) | Web | [Data & File Tools](./data-tools/csv-split-column.html) |
| [CSV Analyzer](https://berrykit.in/tools/csv-analyzer/) | Web | [Developer Tools](./developer/csv-analyzer.html) |
| [CSV Charts](https://berrykit.in/tools/csv-chart/) | Web | [Data & File Tools](./data-tools/csv-chart.html) |
| [CSV Cleaner](https://berrykit.in/tools/csv-cleaner/) | Web | [Developer Tools](./developer/csv-cleaner.html) |
| [CSV Delimiter Converter](https://berrykit.in/tools/csv-delimiter-converter/) | Web | [Developer Tools](./developer/csv-delimiter-converter.html) |
| [CSV Formatter](https://berrykit.in/tools/csv-formatter/) | Web | [Developer Tools](./developer/csv-formatter.html) |
| [CSV Studio](https://berrykit.in/tools/csv-studio/) | Web | [Data & File Tools](./data-tools/csv-studio.html) |
| [CSV to JSON](https://berrykit.in/tools/csv-to-json/) | Web | [Developer Tools](./developer/csv-to-json.html) |
| [CSV to TSV](https://berrykit.in/tools/csv-to-tsv/) | Web | [Developer Tools](./developer/csv-to-tsv.html) |
| [CSV Validator](https://berrykit.in/tools/csv-validator/) | Web | [Developer Tools](./developer/csv-validator.html) |
| [Duplicate Row Finder](https://berrykit.in/tools/csv-duplicates/) | Web | [Developer Tools](./developer/csv-duplicates.html) |
| [JSON Diff](https://berrykit.in/tools/json-diff/) | Web | [Developer Tools](./developer/json-diff.html) |
| [JSON Formatter](https://berrykit.in/tools/json-formatter/) | Web | [Developer Tools](./developer/json-formatter.html) |
| [JSON Schema Generator](https://berrykit.in/tools/json-schema/) | Web | [Data & File Tools](./data-tools/json-schema.html) |
| [JSON Studio](https://berrykit.in/tools/json-studio/) | Web | [Data & File Tools](./data-tools/json-studio.html) |
| [JSON to CSV](https://berrykit.in/tools/json-to-csv/) | Web | [Developer Tools](./developer/json-to-csv.html) |
| [JSON Validator](https://berrykit.in/tools/json-validator/) | Web | [Developer Tools](./developer/json-validator.html) |
| [JSON Viewer](https://berrykit.in/tools/json-viewer/) | Web | [Data & File Tools](./data-tools/json-viewer.html) |
| [Missing Value Analyzer](https://berrykit.in/tools/csv-missing/) | Web | [Data & File Tools](./data-tools/csv-missing.html) |
| [Percentile Calculator](https://berrykit.in/tools/percentile-calculator/) | Web | [Data & File Tools](./data-tools/percentile-calculator.html) |
| [Sort & Filter Data](https://berrykit.in/tools/csv-sort-filter/) | Web | [Data & File Tools](./data-tools/csv-sort-filter.html) |
| [Standard Deviation Calculator](https://berrykit.in/tools/standard-deviation/) | Web | [Data & File Tools](./data-tools/standard-deviation.html) |
| [Statistics Calculator](https://berrykit.in/tools/statistics-calculator/) | Web | [Data & File Tools](./data-tools/statistics-calculator.html) |
| [TSV to CSV](https://berrykit.in/tools/tsv-to-csv/) | Web | [Developer Tools](./developer/tsv-to-csv.html) |

## Business tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Break-even Calculator](https://berrykit.in/tools/break-even-calculator/) | Web | [Utilities](./utilities/break-even-calculator.html) |
| [Commission Calculator](https://berrykit.in/tools/commission-calculator/) | Web | [Utilities](./utilities/commission-calculator.html) |
| [Conversion Rate Calculator](https://berrykit.in/tools/conversion-rate/) | Web | [Utilities](./utilities/conversion-rate.html) |
| [CPC Calculator](https://berrykit.in/tools/cpc-calculator/) | Web | [Utilities](./utilities/cpc-calculator.html) |
| [CPM Calculator](https://berrykit.in/tools/cpm-calculator/) | Web | [Utilities](./utilities/cpm-calculator.html) |
| [Credit Note](https://berrykit.in/tools/credit-note/) | Web | [Business Tools](./business-tools/credit-note.html) |
| [CTR Calculator](https://berrykit.in/tools/ctr-calculator/) | Web | [Utilities](./utilities/ctr-calculator.html) |
| [Expense Report](https://berrykit.in/tools/expense-report/) | Web | [Business Tools](./business-tools/expense-report.html) |
| [FD Calculator](https://berrykit.in/tools/fd-calculator/) | Web | [Utilities](./utilities/fd-calculator.html) |
| [Freelance Rate Calculator](https://berrykit.in/tools/freelance-rate-calculator/) | Web | [Business Tools](./business-tools/freelance-rate-calculator.html) |
| [Hourly ↔ Annual Salary](https://berrykit.in/tools/salary-calculator/) | Web | [Utilities](./utilities/salary-calculator.html) |
| [Income Tax Calculator](https://berrykit.in/tools/income-tax-calculator/) | Web | [Business Tools](./business-tools/income-tax-calculator.html) |
| [Invoice Generator](https://berrykit.in/tools/invoice-generator/) | Web | [Business Tools](./business-tools/invoice-generator.html) |
| [Markup Calculator](https://berrykit.in/tools/markup-calculator/) | Web | [Utilities](./utilities/markup-calculator.html) |
| [Packing Slip](https://berrykit.in/tools/packing-slip/) | Web | [Business Tools](./business-tools/packing-slip.html) |
| [Profit Margin Calculator](https://berrykit.in/tools/profit-margin/) | Web | [Utilities](./utilities/profit-margin.html) |
| [Proforma Invoice](https://berrykit.in/tools/proforma-invoice/) | Web | [Business Tools](./business-tools/proforma-invoice.html) |
| [Purchase Order Generator](https://berrykit.in/tools/purchase-order/) | Web | [Business Tools](./business-tools/purchase-order.html) |
| [Quote / Estimate Generator](https://berrykit.in/tools/quote-generator/) | Web | [Business Tools](./business-tools/quote-generator.html) |
| [Receipt Generator](https://berrykit.in/tools/receipt-generator/) | Web | [Business Tools](./business-tools/receipt-generator.html) |
| [Revenue Calculator](https://berrykit.in/tools/revenue-calculator/) | Web | [Utilities](./utilities/revenue-calculator.html) |
| [ROAS Calculator](https://berrykit.in/tools/roas-calculator/) | Web | [Utilities](./utilities/roas-calculator.html) |
| [ROI Calculator](https://berrykit.in/tools/roi-calculator/) | Web | [Utilities](./utilities/roi-calculator.html) |
| [Simple Bill Generator](https://berrykit.in/tools/bill-generator/) | Web | [Business Tools](./business-tools/bill-generator.html) |
| [Timesheet to Invoice](https://berrykit.in/tools/invoice-hours/) | Web | [Business Tools](./business-tools/invoice-hours.html) |

## Privacy & security

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [2FA Code Generator (TOTP)](https://berrykit.in/tools/totp-generator/) | Web | [Privacy & Security](./privacy-tools/totp-generator.html) |
| [Decrypt File](https://berrykit.in/tools/decrypt-file/) | Web | [Privacy & Security](./privacy-tools/decrypt-file.html) |
| [Decrypt Text](https://berrykit.in/tools/decrypt-text/) | Web | [Privacy & Security](./privacy-tools/decrypt-text.html) |
| [Encrypt File](https://berrykit.in/tools/encrypt-file/) | Web | [Privacy & Security](./privacy-tools/encrypt-file.html) |
| [Encrypt Text](https://berrykit.in/tools/encrypt-text/) | Web | [Privacy & Security](./privacy-tools/encrypt-text.html) |
| [EXIF Remover](https://berrykit.in/tools/exif-remover/) | Web | [Privacy & Security](./privacy-tools/exif-remover.html) |
| [EXIF Viewer](https://berrykit.in/tools/exif-viewer/) | Web | [Privacy & Security](./privacy-tools/exif-viewer.html) |
| [File Hash / Checksum](https://berrykit.in/tools/file-hash/) | Web | [Privacy & Security](./privacy-tools/file-hash.html) |
| [Key Pair Generator](https://berrykit.in/tools/key-pair-generator/) | Web | [Privacy & Security](./privacy-tools/key-pair-generator.html) |
| [Passphrase Generator](https://berrykit.in/tools/passphrase-generator/) | Web | [Privacy & Security](./privacy-tools/passphrase-generator.html) |
| [Password Generator](https://berrykit.in/tools/password-generator/) | Web | [Privacy & Security](./privacy-tools/password-generator.html) |
| [PIN Generator](https://berrykit.in/tools/pin-generator/) | Web | [Privacy & Security](./privacy-tools/pin-generator.html) |
| [Random Base64 / Key Generator](https://berrykit.in/tools/random-base64/) | Web | [Privacy & Security](./privacy-tools/random-base64.html) |
| [Random Hex Generator](https://berrykit.in/tools/random-hex/) | Web | [Privacy & Security](./privacy-tools/random-hex.html) |
| [Random String Generator](https://berrykit.in/tools/random-string/) | Web | [Privacy & Security](./privacy-tools/random-string.html) |
| [RSA Key Generator](https://berrykit.in/tools/rsa-key-generator/) | Web | [Privacy & Security](./privacy-tools/rsa-key-generator.html) |
| [Secret Key Generator](https://berrykit.in/tools/secret-generator/) | Web | [Privacy & Security](./privacy-tools/secret-generator.html) |
| [SSH Key Generator](https://berrykit.in/tools/ssh-key-generator/) | Web | [Privacy & Security](./privacy-tools/ssh-key-generator.html) |
| [Text Redactor](https://berrykit.in/tools/text-redactor/) | Web | [Privacy & Security](./privacy-tools/text-redactor.html) |
| [Token Inspector](https://berrykit.in/tools/jwt-inspect/) | Web | [Privacy & Security](./privacy-tools/jwt-inspect.html) |

## Social media tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Caption Formatter](https://berrykit.in/tools/caption-formatter/) | Web | [Social Media Tools](./social-tools/caption-formatter.html) |
| [Hashtag Formatter](https://berrykit.in/tools/hashtag-formatter/) | Web | [Social Media Tools](./social-tools/hashtag-formatter.html) |
| [Instagram Post (1080×1080)](https://berrykit.in/tools/instagram-post-image/) | Web | [Social Media Tools](./social-tools/instagram-post-image.html) |
| [Instagram Story (1080×1920)](https://berrykit.in/tools/instagram-story-image/) | Web | [Social Media Tools](./social-tools/instagram-story-image.html) |
| [Line Break Formatter](https://berrykit.in/tools/line-break-formatter/) | Web | [Social Media Tools](./social-tools/line-break-formatter.html) |
| [LinkedIn Banner (1584×396)](https://berrykit.in/tools/linkedin-banner-image/) | Web | [Social Media Tools](./social-tools/linkedin-banner-image.html) |
| [LinkedIn Post (1200×627)](https://berrykit.in/tools/linkedin-post-image/) | Web | [Social Media Tools](./social-tools/linkedin-post-image.html) |
| [Open Graph Image (1200×630)](https://berrykit.in/tools/og-image-maker/) | Web | [Social Media Tools](./social-tools/og-image-maker.html) |
| [Profile Picture Maker](https://berrykit.in/tools/profile-picture-maker/) | Web | [Social Media Tools](./social-tools/profile-picture-maker.html) |
| [Social Character Counter](https://berrykit.in/tools/social-character-counter/) | Web | [Social Media Tools](./social-tools/social-character-counter.html) |
| [Social Image Maker](https://berrykit.in/tools/social-image-maker/) | Web | [Social Media Tools](./social-tools/social-image-maker.html) |
| [Social Image Resizer](https://berrykit.in/tools/social-image-resizer/) | Web | [Social Media Tools](./social-tools/social-image-resizer.html) |
| [Thread Splitter](https://berrykit.in/tools/thread-splitter/) | Web | [Social Media Tools](./social-tools/thread-splitter.html) |
| [X / Twitter Header (1500×500)](https://berrykit.in/tools/x-header-image/) | Web | [Social Media Tools](./social-tools/x-header-image.html) |
| [X / Twitter Post Image (1600×900)](https://berrykit.in/tools/x-post-image/) | Web | [Social Media Tools](./social-tools/x-post-image.html) |
| [YouTube Banner (2560×1440)](https://berrykit.in/tools/youtube-banner-image/) | Web | [Social Media Tools](./social-tools/youtube-banner-image.html) |
| [YouTube Thumbnail (1280×720)](https://berrykit.in/tools/youtube-thumbnail-image/) | Web | [Social Media Tools](./social-tools/youtube-thumbnail-image.html) |

## File tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Archive Browser](https://berrykit.in/tools/zip-browser/) | Web | [Data & File Tools](./data-tools/zip-browser.html) |
| [Batch Image Processor](https://berrykit.in/tools/batch-images/) | Web | [Data & File Tools](./data-tools/batch-images.html) |
| [Batch Rename](https://berrykit.in/tools/batch-rename/) | Web | [Data & File Tools](./data-tools/batch-rename.html) |
| [Duplicate File Finder](https://berrykit.in/tools/duplicate-files/) | Web | [Data & File Tools](./data-tools/duplicate-files.html) |
| [File Compare](https://berrykit.in/tools/file-compare/) | Web | [Data & File Tools](./data-tools/file-compare.html) |
| [File Inspector](https://berrykit.in/tools/file-inspector/) | Web | [Data & File Tools](./data-tools/file-inspector.html) |
| [File Size Analyzer](https://berrykit.in/tools/file-size-analyzer/) | Web | [Data & File Tools](./data-tools/file-size-analyzer.html) |
| [File Type Detector](https://berrykit.in/tools/file-type-detector/) | Web | [Data & File Tools](./data-tools/file-type-detector.html) |
| [Folder Overview](https://berrykit.in/tools/folder-inspector/) | Web | [Data & File Tools](./data-tools/folder-inspector.html) |
| [Hex Viewer](https://berrykit.in/tools/hex-viewer/) | Web | [Data & File Tools](./data-tools/hex-viewer.html) |
| [Office Viewer](https://berrykit.in/tools/office-viewer/) | Web | [Data & File Tools](./data-tools/office-viewer.html) |
| [ZIP Creator](https://berrykit.in/tools/zip-create/) | Web | [Data & File Tools](./data-tools/zip-create.html) |
| [ZIP Extractor](https://berrykit.in/tools/zip-tool/) | Web | [Data & File Tools](./data-tools/zip-tool.html) |

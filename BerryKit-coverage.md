# ElseAI coverage of BerryKit

Checked 22 December 2026 against [BerryKit](https://berrykit.in/) and its [English sitemap](https://berrykit.in/sitemap-en.xml). All 559 distinct tool URLs matched the [directory](BerryKit-tools.md).

ElseAI lists 30 projects in [projects-data.js](projects-data.js), including eight image projects also grouped in [Image Tools](image-tools/). Across them, **68 BerryKit listings have browser equivalents** and **27 more have Windows equivalents**. That leaves **464 gaps** across both platforms, including 12 partial matches and 452 with no identified equivalent. Browser parity alone would require 491 additions or upgrades.

Each row counts one BerryKit URL. One ElseAI workflow can cover several rows, such as PDF to Images and the JPG, PNG and WebP exports. These are estimates from project descriptions, controls, the [PDF registry](pdf-tools/tool-registry.js) and Windows documentation. They measure the main task, without testing every output or checking every option. Partial indicates a related workflow with limited or uncertain coverage. Build means no clear match was found.

## Where to start

1. Add QR scanning alongside creation and signature extraction alongside FormReady.
2. Add embedded image extraction to PDF Tools. Rendering a page currently produces a different output.
3. Group text cleanup and counting in one editor. Use separate searchable actions for each task. See the [existing roadmap](ElseAI-tool-roadmap.md) for more grouped releases.

| Category | Web | Windows only | Partial | Build |
|---|---:|---:|---:|---:|
| Developer tools | 0 | 0 | 0 | 91 |
| Image tools | 28 | 7 | 4 | 48 |
| Utilities | 13 | 0 | 1 | 67 |
| Text tools | 0 | 0 | 0 | 65 |
| PDF tools | 26 | 3 | 6 | 26 |
| Media tools | 0 | 11 | 0 | 29 |
| Design tools | 1 | 0 | 0 | 33 |
| Data tools | 0 | 0 | 0 | 25 |
| Business tools | 0 | 0 | 1 | 24 |
| Privacy & security | 0 | 2 | 0 | 18 |
| Social media tools | 0 | 0 | 0 | 17 |
| File tools | 0 | 4 | 0 | 9 |
| Total | 68 | 27 | 12 | 452 |

## Developer tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [ASCII Table](https://berrykit.in/tools/ascii-table/) | Build | — |
| [Axios Code Generator](https://berrykit.in/tools/axios-generator/) | Build | — |
| [Base32 Encode / Decode](https://berrykit.in/tools/base32-encoder/) | Build | — |
| [Base64 Decoder](https://berrykit.in/tools/base64-decode/) | Build | — |
| [Base64 Encoder](https://berrykit.in/tools/base64/) | Build | — |
| [Browser Info](https://berrykit.in/tools/browser-info/) | Build | — |
| [chmod Calculator](https://berrykit.in/tools/chmod-calculator/) | Build | — |
| [Code to Image](https://berrykit.in/tools/code-to-image/) | Build | — |
| [Conventional Commit Builder](https://berrykit.in/tools/conventional-commit/) | Build | — |
| [Cron Expression Helper](https://berrykit.in/tools/cron-helper/) | Build | — |
| [CSS Formatter](https://berrykit.in/tools/css-formatter/) | Build | — |
| [CSS Minifier](https://berrykit.in/tools/css-minifier/) | Build | — |
| [CSS Playground](https://berrykit.in/tools/css-playground/) | Build | — |
| [CSV to SQL INSERT](https://berrykit.in/tools/csv-to-sql/) | Build | — |
| [cURL Converter](https://berrykit.in/tools/curl-converter/) | Build | — |
| [cURL Generator](https://berrykit.in/tools/curl-generator/) | Build | — |
| [Diff Checker](https://berrykit.in/tools/diff-checker/) | Build | — |
| [fetch() Code Generator](https://berrykit.in/tools/fetch-generator/) | Build | — |
| [Git Branch Name Generator](https://berrykit.in/tools/git-branch-name/) | Build | — |
| [Git Command Reference](https://berrykit.in/tools/git-commands/) | Build | — |
| [GitHub URL Parser](https://berrykit.in/tools/github-url-parser/) | Build | — |
| [Gitignore Generator](https://berrykit.in/tools/gitignore-generator/) | Build | — |
| [Hash Generator](https://berrykit.in/tools/hash-generator/) | Build | — |
| [Hex Decoder](https://berrykit.in/tools/hex-decoder/) | Build | — |
| [Hex Encoder](https://berrykit.in/tools/hex-encoder/) | Build | — |
| [HTML / CSS / JS Playground](https://berrykit.in/tools/html-playground/) | Build | — |
| [HTML Decoder](https://berrykit.in/tools/html-decode/) | Build | — |
| [HTML Encoder](https://berrykit.in/tools/html-entities/) | Build | — |
| [HTML Formatter](https://berrykit.in/tools/html-formatter/) | Build | — |
| [HTML Minifier](https://berrykit.in/tools/html-minifier/) | Build | — |
| [HTTP Client](https://berrykit.in/tools/http-client/) | Build | — |
| [HTTP Headers Reference](https://berrykit.in/tools/http-headers-reference/) | Build | — |
| [HTTP Status Codes](https://berrykit.in/tools/http-status/) | Build | — |
| [HTTPie Command Generator](https://berrykit.in/tools/httpie-generator/) | Build | — |
| [IP Address Converter](https://berrykit.in/tools/ip-converter/) | Build | — |
| [IP Range to CIDR](https://berrykit.in/tools/ip-range-to-cidr/) | Build | — |
| [IPv6 Calculator](https://berrykit.in/tools/ipv6-calculator/) | Build | — |
| [JavaScript Playground](https://berrykit.in/tools/javascript-playground/) | Build | — |
| [JSON Escape](https://berrykit.in/tools/json-escape/) | Build | — |
| [JSON Flatten](https://berrykit.in/tools/json-flatten/) | Build | — |
| [JSON Minifier](https://berrykit.in/tools/json-minifier/) | Build | — |
| [JSON Sort Keys](https://berrykit.in/tools/json-sort-keys/) | Build | — |
| [JSON to SQL INSERT](https://berrykit.in/tools/json-to-sql/) | Build | — |
| [JSON to TypeScript](https://berrykit.in/tools/json-to-typescript/) | Build | — |
| [JSON Unescape](https://berrykit.in/tools/json-unescape/) | Build | — |
| [JSON Unflatten](https://berrykit.in/tools/json-unflatten/) | Build | — |
| [JSONPath Tester](https://berrykit.in/tools/json-path/) | Build | — |
| [JWT Decoder](https://berrykit.in/tools/jwt-decoder/) | Build | — |
| [JWT Generator / Signer](https://berrykit.in/tools/jwt-generator/) | Build | — |
| [Keyboard Inspector](https://berrykit.in/tools/keyboard-tester/) | Build | — |
| [MIME Type Lookup](https://berrykit.in/tools/mime-lookup/) | Build | — |
| [Mock CSV Generator](https://berrykit.in/tools/mock-csv/) | Build | — |
| [Mock Data Generator](https://berrykit.in/tools/mock-data-generator/) | Build | — |
| [Mock JSON Generator](https://berrykit.in/tools/mock-json/) | Build | — |
| [Morse Code Translator](https://berrykit.in/tools/morse-code/) | Build | — |
| [Nano ID Generator](https://berrykit.in/tools/nanoid-generator/) | Build | — |
| [Query String Builder](https://berrykit.in/tools/query-string-builder/) | Build | — |
| [Query String Parser](https://berrykit.in/tools/query-string-parser/) | Build | — |
| [Regex Escape](https://berrykit.in/tools/regex-escape/) | Build | — |
| [Regex Match Extractor](https://berrykit.in/tools/regex-match-extractor/) | Build | — |
| [Regex Patterns](https://berrykit.in/tools/regex-library/) | Build | — |
| [Regex Splitter](https://berrykit.in/tools/regex-splitter/) | Build | — |
| [Regex Tester](https://berrykit.in/tools/regex-tester/) | Build | — |
| [ROT13](https://berrykit.in/tools/rot13/) | Build | — |
| [SemVer Calculator](https://berrykit.in/tools/semver-calculator/) | Build | — |
| [SemVer Parser](https://berrykit.in/tools/semver-parser/) | Build | — |
| [SQL Formatter](https://berrykit.in/tools/sql-formatter/) | Build | — |
| [SQL IN Clause Generator](https://berrykit.in/tools/sql-in-clause/) | Build | — |
| [SQL INSERT Generator](https://berrykit.in/tools/sql-insert-generator/) | Build | — |
| [SQL Minifier](https://berrykit.in/tools/sql-minifier/) | Build | — |
| [Subnet / CIDR Calculator](https://berrykit.in/tools/subnet-calculator/) | Build | — |
| [Subnet Splitter](https://berrykit.in/tools/cidr-splitter/) | Build | — |
| [Text ⇄ ASCII Codes](https://berrykit.in/tools/ascii-converter/) | Build | — |
| [Text ⇄ Binary](https://berrykit.in/tools/binary-converter/) | Build | — |
| [Text ⇄ Octal](https://berrykit.in/tools/octal-converter/) | Build | — |
| [Text ⇄ Unicode Code Points](https://berrykit.in/tools/code-point-converter/) | Build | — |
| [Timestamp Converter](https://berrykit.in/tools/timestamp-converter/) | Build | — |
| [Unicode Character Inspector](https://berrykit.in/tools/unicode-inspector/) | Build | — |
| [Unicode Escape Converter](https://berrykit.in/tools/unicode-converter/) | Build | — |
| [URL Cleaner](https://berrykit.in/tools/url-cleaner/) | Build | — |
| [URL Decoder](https://berrykit.in/tools/url-decoder/) | Build | — |
| [URL Encoder](https://berrykit.in/tools/url-encoder/) | Build | — |
| [URL Parser](https://berrykit.in/tools/url-parser/) | Build | — |
| [User-Agent Inspector](https://berrykit.in/tools/user-agent/) | Build | — |
| [UTM Cleaner](https://berrykit.in/tools/utm-cleaner/) | Build | — |
| [UTM Link Builder](https://berrykit.in/tools/utm-builder/) | Build | — |
| [UUID Generator](https://berrykit.in/tools/uuid-generator/) | Build | — |
| [XML Formatter](https://berrykit.in/tools/xml-formatter/) | Build | — |
| [XML Validator](https://berrykit.in/tools/xml-validator/) | Build | — |
| [YAML Formatter](https://berrykit.in/tools/yaml-formatter/) | Build | — |
| [YAML ⇄ JSON](https://berrykit.in/tools/yaml-json/) | Build | — |

## Image tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add Border & Frame](https://berrykit.in/tools/image-border/) | Build | — |
| [Add Caption to Image](https://berrykit.in/tools/add-caption/) | Partial | [image-editor](./image-editor) |
| [Add Text to Image](https://berrykit.in/tools/add-text-to-image/) | Web | [image-editor](./image-editor) |
| [App Icon Generator](https://berrykit.in/tools/app-icon-generator/) | Build | — |
| [AVIF to JPG](https://berrykit.in/tools/avif-to-jpg/) | Web | [image-converter](./image-converter) |
| [AVIF to PNG](https://berrykit.in/tools/avif-to-png/) | Web | [image-converter](./image-converter) |
| [Batch Compressor](https://berrykit.in/tools/batch-compress/) | Web | [image-compressor](./image-compressor) |
| [Batch Converter](https://berrykit.in/tools/batch-convert/) | Web | [image-converter](./image-converter) |
| [Batch Crop to Ratio](https://berrykit.in/tools/batch-crop/) | Build | — |
| [Batch Resize](https://berrykit.in/tools/batch-resize/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Batch Rotate](https://berrykit.in/tools/batch-rotate/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Black & White Threshold](https://berrykit.in/tools/threshold-image/) | Build | — |
| [Blur & Redact](https://berrykit.in/tools/image-redact/) | Partial | [image-editor](./image-editor) |
| [Blur Image](https://berrykit.in/tools/blur-image/) | Web | [image-editor](./image-editor) |
| [BMP to PNG](https://berrykit.in/tools/bmp-to-png/) | Web | [image-converter](./image-converter) |
| [Browser Mockup](https://berrykit.in/tools/browser-mockup/) | Build | — |
| [Circle Crop](https://berrykit.in/tools/circle-crop/) | Build | — |
| [Color Blindness Check (Image)](https://berrykit.in/tools/image-color-blindness/) | Build | — |
| [Color Extractor](https://berrykit.in/tools/color-extractor/) | Build | — |
| [Colorize Image](https://berrykit.in/tools/colorize-image/) | Build | — |
| [Contact Sheet](https://berrykit.in/tools/contact-sheet/) | Build | — |
| [Duotone Effect](https://berrykit.in/tools/duotone-generator/) | Build | — |
| [Edge Detection](https://berrykit.in/tools/edge-detection/) | Build | — |
| [Emboss Effect](https://berrykit.in/tools/emboss-image/) | Build | — |
| [Favicon Generator](https://berrykit.in/tools/favicon-generator/) | Build | — |
| [Film Grain](https://berrykit.in/tools/film-grain/) | Build | — |
| [Gamma Correction](https://berrykit.in/tools/gamma-correction/) | Build | — |
| [GIF Maker](https://berrykit.in/tools/gif-maker/) | Build | — |
| [GIF to PNG](https://berrykit.in/tools/gif-to-png/) | Build | — |
| [Grayscale Image](https://berrykit.in/tools/grayscale-image/) | Web | [image-editor](./image-editor) |
| [Green Screen Remover](https://berrykit.in/tools/green-screen-remover/) | Build | — |
| [Halftone Generator](https://berrykit.in/tools/halftone-generator/) | Build | — |
| [Handwriting to Text](https://berrykit.in/tools/handwriting-to-text/) | Build | — |
| [Hue Shift](https://berrykit.in/tools/hue-shift/) | Web | [image-editor](./image-editor) |
| [Image Combiner](https://berrykit.in/tools/image-combine/) | Build | — |
| [Image Compare](https://berrykit.in/tools/image-compare/) | Build | — |
| [Image Compressor](https://berrykit.in/tools/image-compress/) | Web | [image-compressor](./image-compressor) |
| [Image Converter](https://berrykit.in/tools/image-convert/) | Web | [image-converter](./image-converter) |
| [Image Cropper](https://berrykit.in/tools/image-crop/) | Web | [image-editor](./image-editor) |
| [Image Dimensions](https://berrykit.in/tools/image-dimensions/) | Web | [image-pixel-resizer](./image-pixel-resizer) |
| [Image Effects](https://berrykit.in/tools/image-effects/) | Web | [image-editor](./image-editor) |
| [Image Filters](https://berrykit.in/tools/image-filters/) | Web | [image-editor](./image-editor) |
| [Image Flipper](https://berrykit.in/tools/image-flip/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Image Metadata](https://berrykit.in/tools/image-metadata/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Image Optimizer](https://berrykit.in/tools/image-optimizer/) | Web | [image-compressor](./image-compressor) |
| [Image Resizer](https://berrykit.in/tools/image-resize/) | Web | [image-pixel-resizer](./image-pixel-resizer) |
| [Image Rotator](https://berrykit.in/tools/image-rotate/) | Web | [image-editor](./image-editor) |
| [Image Splitter](https://berrykit.in/tools/image-split/) | Build | — |
| [Image to ASCII Art](https://berrykit.in/tools/image-to-ascii/) | Build | — |
| [Image to Base64](https://berrykit.in/tools/image-to-base64/) | Build | — |
| [Image to ICO](https://berrykit.in/tools/image-to-ico/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Image Viewer](https://berrykit.in/tools/image-viewer/) | Build | — |
| [Image Watermark](https://berrykit.in/tools/image-watermark/) | Partial | [image-editor](./image-editor) |
| [Invert Colors](https://berrykit.in/tools/invert-image/) | Build | — |
| [JPG to PNG](https://berrykit.in/tools/jpg-to-png/) | Web | [image-converter](./image-converter) |
| [JPG to WebP](https://berrykit.in/tools/jpg-to-webp/) | Web | [image-converter](./image-converter) |
| [Laptop Mockup](https://berrykit.in/tools/laptop-mockup/) | Build | — |
| [Letter / Emoji Favicon](https://berrykit.in/tools/text-favicon/) | Build | — |
| [macOS Window Frame](https://berrykit.in/tools/macos-window-frame/) | Build | — |
| [Meme Generator](https://berrykit.in/tools/meme-generator/) | Build | — |
| [Palette from Image](https://berrykit.in/tools/image-palette/) | Build | — |
| [Phone Mockup](https://berrykit.in/tools/phone-mockup/) | Build | — |
| [Photo Editor](https://berrykit.in/tools/photo-editor/) | Web | [image-editor](./image-editor) |
| [Photo to Pencil Sketch](https://berrykit.in/tools/photo-to-sketch/) | Build | — |
| [Pixelate](https://berrykit.in/tools/image-pixelate/) | Build | — |
| [Pixelate Image](https://berrykit.in/tools/pixel-art-maker/) | Build | — |
| [Placeholder Image Generator](https://berrykit.in/tools/placeholder-image/) | Build | — |
| [PNG to JPG](https://berrykit.in/tools/png-to-jpg/) | Web | [image-converter](./image-converter) |
| [PNG to WebP](https://berrykit.in/tools/png-to-webp/) | Web | [image-converter](./image-converter) |
| [Posterize Image](https://berrykit.in/tools/posterize-image/) | Build | — |
| [Remove Metadata](https://berrykit.in/tools/remove-metadata/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Remove Solid Background](https://berrykit.in/tools/remove-background/) | Web | [bg-remove](./bg-remove) |
| [Remove White Background](https://berrykit.in/tools/remove-white-background/) | Partial | [bg-remove](./bg-remove) |
| [Rotate, Flip & Crop (Batch)](https://berrykit.in/tools/image-transform/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Rounded Corners](https://berrykit.in/tools/rounded-corners/) | Build | — |
| [Screenshot Studio](https://berrykit.in/tools/screenshot-studio/) | Build | — |
| [Sepia Filter](https://berrykit.in/tools/sepia-filter/) | Web | [image-editor](./image-editor) |
| [Sharpen Image](https://berrykit.in/tools/sharpen-image/) | Build | — |
| [Signature Extractor](https://berrykit.in/tools/signature-extractor/) | Build | — |
| [Solarize](https://berrykit.in/tools/solarize-image/) | Build | — |
| [Sprite Sheet Generator](https://berrykit.in/tools/sprite-sheet-generator/) | Build | — |
| [Stitch Images (Side by Side)](https://berrykit.in/tools/screenshot-stitch-horizontal/) | Build | — |
| [Stitch Screenshots (Vertical)](https://berrykit.in/tools/screenshot-stitch-vertical/) | Build | — |
| [Vignette](https://berrykit.in/tools/vignette-effect/) | Web | [image-editor](./image-editor) |
| [WebP to JPG](https://berrykit.in/tools/webp-to-jpg/) | Web | [image-converter](./image-converter) |
| [WebP to PNG](https://berrykit.in/tools/webp-to-png/) | Web | [image-converter](./image-converter) |
| [Windows Window Frame](https://berrykit.in/tools/windows-window-frame/) | Build | — |

## Utilities

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add / Subtract Days](https://berrykit.in/tools/add-days/) | Build | — |
| [Age Calculator](https://berrykit.in/tools/age-calculator/) | Web | [age-calculator](./age-calculator) |
| [Amount in Words (Cheque Writer)](https://berrykit.in/tools/amount-in-words/) | Build | — |
| [Area Converter](https://berrykit.in/tools/area-converter/) | Web | [unit-converter](./unit-converter) |
| [Aspect Ratio Calculator](https://berrykit.in/tools/aspect-ratio/) | Build | — |
| [Average Calculator](https://berrykit.in/tools/average-calculator/) | Build | — |
| [Barcode Generator](https://berrykit.in/tools/barcode-generator/) | Build | — |
| [BMI Calculator](https://berrykit.in/tools/bmi-calculator/) | Build | — |
| [Bytes Converter](https://berrykit.in/tools/bytes-converter/) | Web | [unit-converter](./unit-converter) |
| [CAGR Calculator](https://berrykit.in/tools/cagr-calculator/) | Build | — |
| [Calorie Calculator (TDEE)](https://berrykit.in/tools/calorie-calculator/) | Build | — |
| [Compound Interest](https://berrykit.in/tools/compound-interest/) | Build | — |
| [Contact QR Code (vCard)](https://berrykit.in/tools/vcard-qr/) | Web | [qr-generator](./qr-generator) |
| [Countdown](https://berrykit.in/tools/countdown-timer/) | Build | — |
| [Countdown Timer](https://berrykit.in/tools/timer/) | Build | — |
| [Date Difference](https://berrykit.in/tools/date-difference/) | Build | — |
| [Dice Roller & Coin Flip](https://berrykit.in/tools/dice-roller/) | Build | — |
| [Discount Calculator](https://berrykit.in/tools/discount-calculator/) | Build | — |
| [DPI & Print Size](https://berrykit.in/tools/dpi-calculator/) | Build | — |
| [Duration Calculator](https://berrykit.in/tools/duration-calculator/) | Web | [work-hour](./work-hour) |
| [EAN-13 Barcode](https://berrykit.in/tools/ean-barcode/) | Build | — |
| [Electricity Cost Calculator](https://berrykit.in/tools/electricity-cost-calculator/) | Build | — |
| [EMI Calculator](https://berrykit.in/tools/emi-calculator/) | Build | — |
| [Exponent & Root Calculator](https://berrykit.in/tools/exponent-calculator/) | Build | — |
| [Factorial Calculator](https://berrykit.in/tools/factorial-calculator/) | Build | — |
| [Fraction Calculator](https://berrykit.in/tools/fraction-calculator/) | Build | — |
| [Fuel Cost Calculator](https://berrykit.in/tools/fuel-cost-calculator/) | Build | — |
| [GCD & LCM Calculator](https://berrykit.in/tools/gcd-lcm/) | Build | — |
| [Inflation Calculator](https://berrykit.in/tools/inflation-calculator/) | Build | — |
| [ISO 8601 Formatter](https://berrykit.in/tools/iso-8601-formatter/) | Build | — |
| [Length Converter](https://berrykit.in/tools/length-converter/) | Web | [unit-converter](./unit-converter) |
| [Loan Calculator](https://berrykit.in/tools/loan-calculator/) | Build | — |
| [Logarithm Calculator](https://berrykit.in/tools/logarithm-calculator/) | Build | — |
| [Modulo Calculator](https://berrykit.in/tools/modulo-calculator/) | Build | — |
| [Mortgage Calculator](https://berrykit.in/tools/mortgage-calculator/) | Build | — |
| [Number Base Converter](https://berrykit.in/tools/number-base-converter/) | Build | — |
| [Number to Words](https://berrykit.in/tools/number-to-words/) | Build | — |
| [Percentage Calculator](https://berrykit.in/tools/percentage-calculator/) | Build | — |
| [Percentage Change](https://berrykit.in/tools/percentage-change/) | Build | — |
| [Phone Number Validator](https://berrykit.in/tools/phone-number-validator/) | Build | — |
| [Pomodoro Timer](https://berrykit.in/tools/pomodoro-timer/) | Build | — |
| [Prime Number Checker](https://berrykit.in/tools/prime-checker/) | Build | — |
| [Proportion Calculator](https://berrykit.in/tools/proportion-calculator/) | Build | — |
| [Puzzle Solver](https://berrykit.in/tools/puzzle-solver/) | Build | — |
| [QR Code Generator](https://berrykit.in/tools/qr-generator/) | Web | [qr-generator](./qr-generator) |
| [QR Code Scanner](https://berrykit.in/tools/qr-scanner/) | Build | — |
| [Quadratic Equation Solver](https://berrykit.in/tools/quadratic-solver/) | Build | — |
| [Random Color Generator](https://berrykit.in/tools/random-color/) | Build | — |
| [Random Name Generator](https://berrykit.in/tools/random-name/) | Build | — |
| [Random Number Generator](https://berrykit.in/tools/random-number/) | Build | — |
| [Random Picker](https://berrykit.in/tools/random-picker/) | Build | — |
| [Ratio Calculator](https://berrykit.in/tools/ratio-calculator/) | Build | — |
| [Relative Time](https://berrykit.in/tools/relative-time/) | Build | — |
| [Resolution Calculator](https://berrykit.in/tools/resolution-calculator/) | Build | — |
| [Roman Numeral Converter](https://berrykit.in/tools/roman-numerals/) | Build | — |
| [Rule of 72](https://berrykit.in/tools/rule-of-72/) | Build | — |
| [Running Pace Calculator](https://berrykit.in/tools/pace-calculator/) | Build | — |
| [Savings Goal Calculator](https://berrykit.in/tools/savings-goal/) | Build | — |
| [Scientific Calculator](https://berrykit.in/tools/scientific-calculator/) | Build | — |
| [SGPA to CGPA Calculator](https://berrykit.in/tools/sgpa-to-cgpa/) | Build | — |
| [Simple Interest](https://berrykit.in/tools/simple-interest/) | Build | — |
| [SIP Calculator](https://berrykit.in/tools/sip-calculator/) | Build | — |
| [Speed Converter](https://berrykit.in/tools/speed-converter/) | Web | [unit-converter](./unit-converter) |
| [Split Bill Calculator](https://berrykit.in/tools/split-bill/) | Build | — |
| [Stopwatch](https://berrykit.in/tools/stopwatch/) | Build | — |
| [Temperature Converter](https://berrykit.in/tools/temperature-converter/) | Web | [unit-converter](./unit-converter) |
| [Time Calculator](https://berrykit.in/tools/time-calculator/) | Partial | [work-hour](./work-hour) |
| [Time Zone Converter](https://berrykit.in/tools/timezone-converter/) | Build | — |
| [Tip Calculator](https://berrykit.in/tools/tip-calculator/) | Build | — |
| [Unit Converter](https://berrykit.in/tools/unit-converter/) | Web | [unit-converter](./unit-converter) |
| [Unit Price Comparison](https://berrykit.in/tools/unit-price/) | Build | — |
| [Unix Timestamp](https://berrykit.in/tools/unix-timestamp/) | Build | — |
| [UPC-A Barcode](https://berrykit.in/tools/upc-barcode/) | Build | — |
| [VAT / GST / Sales Tax](https://berrykit.in/tools/vat-calculator/) | Build | — |
| [Volume Converter](https://berrykit.in/tools/volume-converter/) | Web | [unit-converter](./unit-converter) |
| [Week Number](https://berrykit.in/tools/week-number/) | Build | — |
| [Weight Converter](https://berrykit.in/tools/weight-converter/) | Web | [unit-converter](./unit-converter) |
| [Weighted Average](https://berrykit.in/tools/weighted-average/) | Build | — |
| [Wi-Fi QR Code](https://berrykit.in/tools/wifi-qr/) | Web | [qr-generator](./qr-generator) |
| [Working Days Calculator](https://berrykit.in/tools/working-days/) | Build | — |
| [World Clock](https://berrykit.in/tools/world-clock/) | Build | — |

## Text tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Active to Passive Voice Converter](https://berrykit.in/tools/active-to-passive-voice-converter/) | Build | — |
| [Bold Text Generator](https://berrykit.in/tools/bold-text-generator/) | Build | — |
| [Bubble Text](https://berrykit.in/tools/bubble-text/) | Build | — |
| [camelCase](https://berrykit.in/tools/camel-case/) | Build | — |
| [Case Converter](https://berrykit.in/tools/case-converter/) | Build | — |
| [Character Counter](https://berrykit.in/tools/character-counter/) | Build | — |
| [CONSTANT_CASE](https://berrykit.in/tools/constant-case/) | Build | — |
| [Cursive Text Generator](https://berrykit.in/tools/cursive-text-generator/) | Build | — |
| [Direct to Indirect Speech Converter](https://berrykit.in/tools/direct-to-indirect-speech-converter/) | Build | — |
| [dot.case](https://berrykit.in/tools/dot-case/) | Build | — |
| [Duplicate Word Finder](https://berrykit.in/tools/duplicate-word-finder/) | Build | — |
| [Extract Emails](https://berrykit.in/tools/extract-emails/) | Build | — |
| [Extract Hashtags](https://berrykit.in/tools/extract-hashtags/) | Build | — |
| [Extract Mentions](https://berrykit.in/tools/extract-mentions/) | Build | — |
| [Extract Numbers](https://berrykit.in/tools/extract-numbers/) | Build | — |
| [Extract Phone Numbers](https://berrykit.in/tools/extract-phone-numbers/) | Build | — |
| [Extract URLs](https://berrykit.in/tools/extract-urls/) | Build | — |
| [Fancy Text Generator](https://berrykit.in/tools/fancy-text-generator/) | Build | — |
| [Fancy Text to Plain Text](https://berrykit.in/tools/fancy-to-plain-text/) | Build | — |
| [Find & Replace](https://berrykit.in/tools/find-replace/) | Build | — |
| [Grammar Checker](https://berrykit.in/tools/grammar-checker/) | Build | — |
| [HTML to Markdown](https://berrykit.in/tools/html-to-markdown/) | Build | — |
| [Italic Text Generator](https://berrykit.in/tools/italic-text-generator/) | Build | — |
| [kebab-case](https://berrykit.in/tools/kebab-case/) | Build | — |
| [Line Counter](https://berrykit.in/tools/line-counter/) | Build | — |
| [Line Numbers](https://berrykit.in/tools/line-numbers/) | Build | — |
| [Lorem Ipsum](https://berrykit.in/tools/lorem-ipsum/) | Build | — |
| [lowercase](https://berrykit.in/tools/lowercase/) | Build | — |
| [Markdown Diff](https://berrykit.in/tools/markdown-diff/) | Build | — |
| [Markdown Editor](https://berrykit.in/tools/markdown-editor/) | Build | — |
| [Markdown Formatter](https://berrykit.in/tools/markdown-formatter/) | Build | — |
| [Markdown Link Extractor](https://berrykit.in/tools/markdown-link-extractor/) | Build | — |
| [Markdown Preview](https://berrykit.in/tools/markdown-preview/) | Build | — |
| [Markdown to HTML](https://berrykit.in/tools/markdown-to-html/) | Build | — |
| [Markdown TOC Generator](https://berrykit.in/tools/markdown-toc/) | Build | — |
| [Paragraph Counter](https://berrykit.in/tools/paragraph-counter/) | Build | — |
| [PascalCase](https://berrykit.in/tools/pascal-case/) | Build | — |
| [Passive to Active Voice Converter](https://berrykit.in/tools/passive-to-active-voice/) | Build | — |
| [path/case](https://berrykit.in/tools/path-case/) | Build | — |
| [Reading Time](https://berrykit.in/tools/reading-time/) | Build | — |
| [Remove Duplicate Lines](https://berrykit.in/tools/remove-duplicate-lines/) | Build | — |
| [Remove Empty Lines](https://berrykit.in/tools/remove-empty-lines/) | Build | — |
| [Remove Extra Spaces](https://berrykit.in/tools/remove-extra-spaces/) | Build | — |
| [Repeated Phrase Finder](https://berrykit.in/tools/repeated-phrase-finder/) | Build | — |
| [Reverse Lines](https://berrykit.in/tools/reverse-lines/) | Build | — |
| [Sentence case](https://berrykit.in/tools/sentence-case/) | Build | — |
| [Sentence Counter](https://berrykit.in/tools/sentence-counter/) | Build | — |
| [Sentence Rewriter](https://berrykit.in/tools/sentence-rewriter/) | Build | — |
| [Shuffle Lines](https://berrykit.in/tools/shuffle-lines/) | Build | — |
| [Slug Generator](https://berrykit.in/tools/slug-generator/) | Build | — |
| [Small Caps Text](https://berrykit.in/tools/small-caps-text/) | Build | — |
| [Smart Quotes to Straight](https://berrykit.in/tools/smart-quotes/) | Build | — |
| [snake_case](https://berrykit.in/tools/snake-case/) | Build | — |
| [Sort Lines](https://berrykit.in/tools/sort-lines/) | Build | — |
| [Strikethrough Text](https://berrykit.in/tools/strikethrough-text/) | Build | — |
| [Strip HTML Tags](https://berrykit.in/tools/strip-html-tags/) | Build | — |
| [Text Analyzer](https://berrykit.in/tools/text-analyzer/) | Build | — |
| [Text Cleaner](https://berrykit.in/tools/text-cleaner/) | Build | — |
| [Text Diff](https://berrykit.in/tools/text-diff/) | Build | — |
| [Title Case](https://berrykit.in/tools/title-case/) | Build | — |
| [Trim Whitespace](https://berrykit.in/tools/trim-whitespace/) | Build | — |
| [UPPERCASE](https://berrykit.in/tools/uppercase/) | Build | — |
| [Upside Down Text](https://berrykit.in/tools/upside-down-text/) | Build | — |
| [Whitespace Visualizer](https://berrykit.in/tools/whitespace-visualizer/) | Build | — |
| [Word Counter](https://berrykit.in/tools/word-counter/) | Build | — |

## PDF tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Add Date to PDF](https://berrykit.in/tools/pdf-add-date/) | Build | — |
| [Add Margins to PDF](https://berrykit.in/tools/pdf-margins/) | Build | — |
| [Add Page Numbers](https://berrykit.in/tools/pdf-page-numbers/) | Web | [pdf-tools](./pdf-tools) |
| [Add Watermark](https://berrykit.in/tools/pdf-watermark/) | Web | [pdf-tools](./pdf-tools) |
| [Bates Numbering](https://berrykit.in/tools/pdf-bates/) | Build | — |
| [Change PDF Password](https://berrykit.in/tools/pdf-change-password/) | Build | — |
| [Compare PDFs](https://berrykit.in/tools/pdf-compare/) | Build | — |
| [Compress PDF](https://berrykit.in/tools/pdf-compress/) | Web | [pdf-tools](./pdf-tools) |
| [Crop PDF](https://berrykit.in/tools/pdf-crop/) | Web | [pdf-tools](./pdf-tools) |
| [Delete Pages](https://berrykit.in/tools/pdf-delete-pages/) | Web | [pdf-tools](./pdf-tools) |
| [Duplicate Pages](https://berrykit.in/tools/pdf-duplicate/) | Build | — |
| [Extract Odd or Even Pages](https://berrykit.in/tools/pdf-extract-odd-even/) | Build | — |
| [Extract Pages](https://berrykit.in/tools/pdf-extract/) | Web | [pdf-tools](./pdf-tools) |
| [Extract PDF Images](https://berrykit.in/tools/pdf-images/) | Build | — |
| [Flatten PDF Form](https://berrykit.in/tools/pdf-flatten/) | Build | — |
| [HTML to PDF](https://berrykit.in/tools/html-to-pdf/) | Web | [pdf-tools](./pdf-tools) |
| [Images to PDF](https://berrykit.in/tools/images-to-pdf/) | Web | [pdf-tools](./pdf-tools) |
| [Markdown to PDF](https://berrykit.in/tools/markdown-to-pdf/) | Build | — |
| [Merge Front & Back Scans](https://berrykit.in/tools/pdf-interleave/) | Build | — |
| [Merge PDF](https://berrykit.in/tools/pdf-merge/) | Web | [pdf-tools](./pdf-tools) |
| [N-up PDF (Pages per Sheet)](https://berrykit.in/tools/pdf-n-up/) | Build | — |
| [Page Organizer](https://berrykit.in/tools/pdf-organizer/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Annotator](https://berrykit.in/tools/pdf-annotate/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Attachment Extractor](https://berrykit.in/tools/pdf-attachments/) | Build | — |
| [PDF Booklet Maker](https://berrykit.in/tools/pdf-booklet/) | Build | — |
| [PDF Color Space Inspector](https://berrykit.in/tools/pdf-color-space/) | Build | — |
| [PDF Editor](https://berrykit.in/tools/pdf-editor/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Font Inspector](https://berrykit.in/tools/pdf-fonts/) | Build | — |
| [PDF Header & Footer](https://berrykit.in/tools/pdf-header-footer/) | Build | — |
| [PDF Metadata](https://berrykit.in/tools/pdf-inspector/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Page Counter](https://berrykit.in/tools/pdf-page-counter/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Page Size & Orientation](https://berrykit.in/tools/pdf-page-dimensions/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Presentation Mode](https://berrykit.in/tools/pdf-presentation/) | Build | — |
| [PDF Screenshot](https://berrykit.in/tools/pdf-screenshot/) | Build | — |
| [PDF Size Analyzer](https://berrykit.in/tools/pdf-size-analyzer/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Structure Inspector](https://berrykit.in/tools/pdf-structure/) | Build | — |
| [PDF Studio](https://berrykit.in/tools/pdf-studio/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to HTML](https://berrykit.in/tools/pdf-to-html/) | Build | — |
| [PDF to Images](https://berrykit.in/tools/pdf-to-images/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to JPG](https://berrykit.in/tools/pdf-to-jpg/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to PNG](https://berrykit.in/tools/pdf-to-png/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to Text](https://berrykit.in/tools/pdf-to-text/) | Web | [pdf-tools](./pdf-tools) |
| [PDF to WebP](https://berrykit.in/tools/pdf-to-webp/) | Web | [pdf-tools](./pdf-tools) |
| [PDF Version Checker](https://berrykit.in/tools/pdf-version/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Viewer](https://berrykit.in/tools/pdf-viewer/) | Partial | [pdf-tools](./pdf-tools) |
| [PDF Word Counter](https://berrykit.in/tools/pdf-word-counter/) | Build | — |
| [PowerPoint to PDF](https://berrykit.in/tools/pptx-to-pdf/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Protect PDF](https://berrykit.in/tools/pdf-protect/) | Web | [pdf-tools](./pdf-tools) |
| [Redact PDF (secure)](https://berrykit.in/tools/pdf-redact/) | Build | — |
| [Remove Pages by Range](https://berrykit.in/tools/pdf-delete-blank/) | Build | — |
| [Remove PDF Metadata](https://berrykit.in/tools/pdf-remove-metadata/) | Web | [pdf-tools](./pdf-tools) |
| [Reorder Pages](https://berrykit.in/tools/pdf-reorder/) | Web | [pdf-tools](./pdf-tools) |
| [Resize PDF Pages](https://berrykit.in/tools/pdf-resize/) | Build | — |
| [Restrict PDF Permissions](https://berrykit.in/tools/pdf-restrict/) | Partial | [pdf-tools](./pdf-tools) |
| [Reverse Pages](https://berrykit.in/tools/pdf-reverse/) | Build | — |
| [Rotate Pages](https://berrykit.in/tools/pdf-rotate/) | Web | [pdf-tools](./pdf-tools) |
| [Sign PDF](https://berrykit.in/tools/pdf-sign/) | Web | [pdf-tools](./pdf-tools) |
| [Split PDF](https://berrykit.in/tools/pdf-split/) | Web | [pdf-tools](./pdf-tools) |
| [Text to PDF](https://berrykit.in/tools/text-to-pdf/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Unlock PDF](https://berrykit.in/tools/pdf-unlock/) | Web | [pdf-tools](./pdf-tools) |
| [Word to PDF](https://berrykit.in/tools/docx-to-pdf/) | Windows | [universal-converter](./universal-converter/README.md) |

## Media tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Audio Fade In / Out](https://berrykit.in/tools/audio-fade/) | Build | — |
| [Audio Inspector](https://berrykit.in/tools/audio-inspector/) | Build | — |
| [Audio Joiner](https://berrykit.in/tools/audio-joiner/) | Build | — |
| [Audio Spectrogram](https://berrykit.in/tools/audio-spectrogram/) | Build | — |
| [Audio to WAV Converter](https://berrykit.in/tools/audio-converter/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Audio Trimmer](https://berrykit.in/tools/audio-trimmer/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Binaural Beats](https://berrykit.in/tools/binaural-beats/) | Build | — |
| [Change Audio Speed](https://berrykit.in/tools/audio-speed/) | Build | — |
| [Change Audio Volume](https://berrykit.in/tools/audio-volume/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Change Tempo (Keep Pitch)](https://berrykit.in/tools/audio-tempo/) | Build | — |
| [Change Video Speed](https://berrykit.in/tools/video-speed/) | Build | — |
| [Compress Video](https://berrykit.in/tools/video-compress/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Crop Video](https://berrykit.in/tools/video-crop/) | Build | — |
| [DTMF Tone Generator](https://berrykit.in/tools/dtmf-generator/) | Build | — |
| [Extract Audio from Video](https://berrykit.in/tools/extract-audio/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Frequency Sweep](https://berrykit.in/tools/frequency-sweep/) | Build | — |
| [GIF Frame Extractor](https://berrykit.in/tools/gif-frames/) | Build | — |
| [Images to GIF](https://berrykit.in/tools/gif-maker-media/) | Build | — |
| [Metronome](https://berrykit.in/tools/metronome/) | Build | — |
| [Normalize Audio](https://berrykit.in/tools/normalize-audio/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Pitch Shifter](https://berrykit.in/tools/audio-pitch/) | Build | — |
| [Remove Audio from Video](https://berrykit.in/tools/mute-video/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Remove Silence](https://berrykit.in/tools/remove-silence/) | Build | — |
| [Resize Video](https://berrykit.in/tools/video-resize/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Reverse Audio](https://berrykit.in/tools/reverse-audio/) | Build | — |
| [Rotate / Flip Video](https://berrykit.in/tools/video-rotate/) | Build | — |
| [Screen Recorder](https://berrykit.in/tools/screen-recorder/) | Build | — |
| [Stereo ↔ Mono](https://berrykit.in/tools/stereo-to-mono/) | Build | — |
| [Tone Generator](https://berrykit.in/tools/tone-generator/) | Build | — |
| [Trim Video](https://berrykit.in/tools/video-trim/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Video Converter (WebM / MP4)](https://berrykit.in/tools/video-converter/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Video Frame Extractor](https://berrykit.in/tools/video-frames/) | Build | — |
| [Video Metadata](https://berrykit.in/tools/video-inspector/) | Build | — |
| [Video Thumbnails](https://berrykit.in/tools/video-thumbnails/) | Build | — |
| [Video to GIF](https://berrykit.in/tools/video-to-gif/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Voice Recorder](https://berrykit.in/tools/voice-recorder/) | Build | — |
| [Waveform Viewer](https://berrykit.in/tools/audio-waveform/) | Build | — |
| [Webcam Photo](https://berrykit.in/tools/webcam-photo/) | Build | — |
| [Webcam Recorder](https://berrykit.in/tools/webcam-recorder/) | Build | — |
| [White / Pink / Brown Noise](https://berrykit.in/tools/noise-generator/) | Build | — |

## Design tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [8px Grid Calculator](https://berrykit.in/tools/grid-calculator/) | Build | — |
| [Background Generator](https://berrykit.in/tools/background-generator/) | Build | — |
| [Border Radius](https://berrykit.in/tools/border-radius/) | Build | — |
| [Color Blindness Simulator](https://berrykit.in/tools/color-blindness-simulator/) | Build | — |
| [Color Picker](https://berrykit.in/tools/color-tools/) | Build | — |
| [Color Picker](https://berrykit.in/tools/color-picker/) | Build | — |
| [Contrast Checker](https://berrykit.in/tools/contrast-checker/) | Build | — |
| [CSS Blob Generator](https://berrykit.in/tools/css-blob-generator/) | Build | — |
| [CSS Button Generator](https://berrykit.in/tools/css-button-generator/) | Build | — |
| [CSS clamp() Generator](https://berrykit.in/tools/clamp-generator/) | Build | — |
| [CSS Noise Generator](https://berrykit.in/tools/css-noise-generator/) | Build | — |
| [CSS Pattern Generator](https://berrykit.in/tools/css-pattern-generator/) | Build | — |
| [Font Pairing](https://berrykit.in/tools/font-pairing/) | Build | — |
| [Font Preview](https://berrykit.in/tools/font-inspector/) | Build | — |
| [Glassmorphism Generator](https://berrykit.in/tools/glassmorphism-generator/) | Build | — |
| [Golden Ratio Calculator](https://berrykit.in/tools/golden-ratio/) | Build | — |
| [Gradient Generator](https://berrykit.in/tools/gradient-generator/) | Build | — |
| [Mesh Gradient Generator](https://berrykit.in/tools/mesh-gradient-generator/) | Build | — |
| [Neo-Brutalism Generator](https://berrykit.in/tools/neo-brutalism-generator/) | Build | — |
| [Neumorphism Generator](https://berrykit.in/tools/neumorphism-generator/) | Build | — |
| [Noise Texture Generator](https://berrykit.in/tools/noise-texture-generator/) | Build | — |
| [Palette Generator](https://berrykit.in/tools/palette-generator/) | Build | — |
| [Pattern Generator](https://berrykit.in/tools/pattern-generator/) | Build | — |
| [px ⇄ rem / em Converter](https://berrykit.in/tools/px-to-rem/) | Build | — |
| [Responsive Font Calculator](https://berrykit.in/tools/responsive-font-calculator/) | Build | — |
| [Shadow Generator](https://berrykit.in/tools/css-shadow/) | Build | — |
| [Spacing Calculator](https://berrykit.in/tools/spacing-calculator/) | Build | — |
| [SVG Inspector](https://berrykit.in/tools/svg-inspector/) | Build | — |
| [SVG Optimizer](https://berrykit.in/tools/svg-optimizer/) | Build | — |
| [SVG to PNG](https://berrykit.in/tools/svg-to-png/) | Web | [image-converter](./image-converter) |
| [SVG Viewer](https://berrykit.in/tools/svg-tools/) | Build | — |
| [Text Shadow Generator](https://berrykit.in/tools/text-shadow-generator/) | Build | — |
| [Type Scale](https://berrykit.in/tools/type-scale/) | Build | — |
| [Viewport Unit Calculator](https://berrykit.in/tools/viewport-calculator/) | Build | — |

## Data tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Column Merger](https://berrykit.in/tools/csv-merge-columns/) | Build | — |
| [Column Splitter](https://berrykit.in/tools/csv-split-column/) | Build | — |
| [CSV Analyzer](https://berrykit.in/tools/csv-analyzer/) | Build | — |
| [CSV Charts](https://berrykit.in/tools/csv-chart/) | Build | — |
| [CSV Cleaner](https://berrykit.in/tools/csv-cleaner/) | Build | — |
| [CSV Delimiter Converter](https://berrykit.in/tools/csv-delimiter-converter/) | Build | — |
| [CSV Formatter](https://berrykit.in/tools/csv-formatter/) | Build | — |
| [CSV Studio](https://berrykit.in/tools/csv-studio/) | Build | — |
| [CSV to JSON](https://berrykit.in/tools/csv-to-json/) | Build | — |
| [CSV to TSV](https://berrykit.in/tools/csv-to-tsv/) | Build | — |
| [CSV Validator](https://berrykit.in/tools/csv-validator/) | Build | — |
| [Duplicate Row Finder](https://berrykit.in/tools/csv-duplicates/) | Build | — |
| [JSON Diff](https://berrykit.in/tools/json-diff/) | Build | — |
| [JSON Formatter](https://berrykit.in/tools/json-formatter/) | Build | — |
| [JSON Schema Generator](https://berrykit.in/tools/json-schema/) | Build | — |
| [JSON Studio](https://berrykit.in/tools/json-studio/) | Build | — |
| [JSON to CSV](https://berrykit.in/tools/json-to-csv/) | Build | — |
| [JSON Validator](https://berrykit.in/tools/json-validator/) | Build | — |
| [JSON Viewer](https://berrykit.in/tools/json-viewer/) | Build | — |
| [Missing Value Analyzer](https://berrykit.in/tools/csv-missing/) | Build | — |
| [Percentile Calculator](https://berrykit.in/tools/percentile-calculator/) | Build | — |
| [Sort & Filter Data](https://berrykit.in/tools/csv-sort-filter/) | Build | — |
| [Standard Deviation Calculator](https://berrykit.in/tools/standard-deviation/) | Build | — |
| [Statistics Calculator](https://berrykit.in/tools/statistics-calculator/) | Build | — |
| [TSV to CSV](https://berrykit.in/tools/tsv-to-csv/) | Build | — |

## Business tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Break-even Calculator](https://berrykit.in/tools/break-even-calculator/) | Build | — |
| [Commission Calculator](https://berrykit.in/tools/commission-calculator/) | Build | — |
| [Conversion Rate Calculator](https://berrykit.in/tools/conversion-rate/) | Build | — |
| [CPC Calculator](https://berrykit.in/tools/cpc-calculator/) | Build | — |
| [CPM Calculator](https://berrykit.in/tools/cpm-calculator/) | Build | — |
| [Credit Note](https://berrykit.in/tools/credit-note/) | Build | — |
| [CTR Calculator](https://berrykit.in/tools/ctr-calculator/) | Build | — |
| [Expense Report](https://berrykit.in/tools/expense-report/) | Build | — |
| [FD Calculator](https://berrykit.in/tools/fd-calculator/) | Build | — |
| [Freelance Rate Calculator](https://berrykit.in/tools/freelance-rate-calculator/) | Build | — |
| [Hourly ↔ Annual Salary](https://berrykit.in/tools/salary-calculator/) | Build | — |
| [Income Tax Calculator](https://berrykit.in/tools/income-tax-calculator/) | Build | — |
| [Invoice Generator](https://berrykit.in/tools/invoice-generator/) | Build | — |
| [Markup Calculator](https://berrykit.in/tools/markup-calculator/) | Build | — |
| [Packing Slip](https://berrykit.in/tools/packing-slip/) | Build | — |
| [Profit Margin Calculator](https://berrykit.in/tools/profit-margin/) | Build | — |
| [Proforma Invoice](https://berrykit.in/tools/proforma-invoice/) | Build | — |
| [Purchase Order Generator](https://berrykit.in/tools/purchase-order/) | Build | — |
| [Quote / Estimate Generator](https://berrykit.in/tools/quote-generator/) | Build | — |
| [Receipt Generator](https://berrykit.in/tools/receipt-generator/) | Build | — |
| [Revenue Calculator](https://berrykit.in/tools/revenue-calculator/) | Build | — |
| [ROAS Calculator](https://berrykit.in/tools/roas-calculator/) | Build | — |
| [ROI Calculator](https://berrykit.in/tools/roi-calculator/) | Build | — |
| [Simple Bill Generator](https://berrykit.in/tools/bill-generator/) | Build | — |
| [Timesheet to Invoice](https://berrykit.in/tools/invoice-hours/) | Partial | [work-hour](./work-hour) |

## Privacy & security

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [2FA Code Generator (TOTP)](https://berrykit.in/tools/totp-generator/) | Build | — |
| [Decrypt File](https://berrykit.in/tools/decrypt-file/) | Build | — |
| [Decrypt Text](https://berrykit.in/tools/decrypt-text/) | Build | — |
| [Encrypt File](https://berrykit.in/tools/encrypt-file/) | Build | — |
| [Encrypt Text](https://berrykit.in/tools/encrypt-text/) | Build | — |
| [EXIF Remover](https://berrykit.in/tools/exif-remover/) | Windows | [universal-converter](./universal-converter/README.md) |
| [EXIF Viewer](https://berrykit.in/tools/exif-viewer/) | Windows | [universal-converter](./universal-converter/README.md) |
| [File Hash / Checksum](https://berrykit.in/tools/file-hash/) | Build | — |
| [Key Pair Generator](https://berrykit.in/tools/key-pair-generator/) | Build | — |
| [Passphrase Generator](https://berrykit.in/tools/passphrase-generator/) | Build | — |
| [Password Generator](https://berrykit.in/tools/password-generator/) | Build | — |
| [PIN Generator](https://berrykit.in/tools/pin-generator/) | Build | — |
| [Random Base64 / Key Generator](https://berrykit.in/tools/random-base64/) | Build | — |
| [Random Hex Generator](https://berrykit.in/tools/random-hex/) | Build | — |
| [Random String Generator](https://berrykit.in/tools/random-string/) | Build | — |
| [RSA Key Generator](https://berrykit.in/tools/rsa-key-generator/) | Build | — |
| [Secret Key Generator](https://berrykit.in/tools/secret-generator/) | Build | — |
| [SSH Key Generator](https://berrykit.in/tools/ssh-key-generator/) | Build | — |
| [Text Redactor](https://berrykit.in/tools/text-redactor/) | Build | — |
| [Token Inspector](https://berrykit.in/tools/jwt-inspect/) | Build | — |

## Social media tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Caption Formatter](https://berrykit.in/tools/caption-formatter/) | Build | — |
| [Hashtag Formatter](https://berrykit.in/tools/hashtag-formatter/) | Build | — |
| [Instagram Post (1080×1080)](https://berrykit.in/tools/instagram-post-image/) | Build | — |
| [Instagram Story (1080×1920)](https://berrykit.in/tools/instagram-story-image/) | Build | — |
| [Line Break Formatter](https://berrykit.in/tools/line-break-formatter/) | Build | — |
| [LinkedIn Banner (1584×396)](https://berrykit.in/tools/linkedin-banner-image/) | Build | — |
| [LinkedIn Post (1200×627)](https://berrykit.in/tools/linkedin-post-image/) | Build | — |
| [Open Graph Image (1200×630)](https://berrykit.in/tools/og-image-maker/) | Build | — |
| [Profile Picture Maker](https://berrykit.in/tools/profile-picture-maker/) | Build | — |
| [Social Character Counter](https://berrykit.in/tools/social-character-counter/) | Build | — |
| [Social Image Maker](https://berrykit.in/tools/social-image-maker/) | Build | — |
| [Social Image Resizer](https://berrykit.in/tools/social-image-resizer/) | Build | — |
| [Thread Splitter](https://berrykit.in/tools/thread-splitter/) | Build | — |
| [X / Twitter Header (1500×500)](https://berrykit.in/tools/x-header-image/) | Build | — |
| [X / Twitter Post Image (1600×900)](https://berrykit.in/tools/x-post-image/) | Build | — |
| [YouTube Banner (2560×1440)](https://berrykit.in/tools/youtube-banner-image/) | Build | — |
| [YouTube Thumbnail (1280×720)](https://berrykit.in/tools/youtube-thumbnail-image/) | Build | — |

## File tools

| BerryKit | Coverage | ElseAI |
|---|---|---|
| [Archive Browser](https://berrykit.in/tools/zip-browser/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Batch Image Processor](https://berrykit.in/tools/batch-images/) | Windows | [universal-converter](./universal-converter/README.md) |
| [Batch Rename](https://berrykit.in/tools/batch-rename/) | Build | — |
| [Duplicate File Finder](https://berrykit.in/tools/duplicate-files/) | Build | — |
| [File Compare](https://berrykit.in/tools/file-compare/) | Build | — |
| [File Inspector](https://berrykit.in/tools/file-inspector/) | Build | — |
| [File Size Analyzer](https://berrykit.in/tools/file-size-analyzer/) | Build | — |
| [File Type Detector](https://berrykit.in/tools/file-type-detector/) | Build | — |
| [Folder Overview](https://berrykit.in/tools/folder-inspector/) | Build | — |
| [Hex Viewer](https://berrykit.in/tools/hex-viewer/) | Build | — |
| [Office Viewer](https://berrykit.in/tools/office-viewer/) | Build | — |
| [ZIP Creator](https://berrykit.in/tools/zip-create/) | Windows | [universal-converter](./universal-converter/README.md) |
| [ZIP Extractor](https://berrykit.in/tools/zip-tool/) | Windows | [universal-converter](./universal-converter/README.md) |

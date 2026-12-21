# ElseAI tool roadmap

**47 recommendations across 12 categories** drawn from 89 entries in the [559-tool BerryKit catalog](BerryKit-tools.md). Related actions share one workspace under the first listed feature’s category. A row can be an upgrade to an existing page.

## What to build first

Start with **Signature Extractor**, **Stitch Screenshots** and **Extract PDF Images**. All three can use existing image or PDF pages. Each gives someone a new output they cannot get directly from the current tool list.

| Order | First release | Where it belongs | First useful outcome |
|---:|---|---|---|
| 1 | Signature Extractor | FormReady + Image Tools | FormReady already sizes signatures. Isolate ink from a paper photo and export transparent PNG for the next step. |
| 2 | Stitch Screenshots (Vertical) | Image Tools | Join scrolling receipts or chat screenshots with manual overlap adjustment and a final crop. |
| 3 | Extract PDF Images | PDF Tools | Export embedded originals as separate files. Existing PDF to JPG renders whole pages. |
| 4 | QR Code Scanner | QR Generator | Read a saved QR screenshot on the same phone. Show the decoded value before offering to open a link. |
| 5 | Text Cleaner | Image to Text OCR | Add a cleanup step after OCR. Preview changes and preserve paragraph breaks by default. |
| 6 | SGPA to CGPA Calculator | Student utilities | Serve students using Assignment Writer. Accept credits per semester and show the weighted calculation. |
| 7 | Invoice Generator | Business tools | Give freelancers a reusable client and line-item template with INR formatting and printable PDF output. Dairy billing is specific to milk records. |
| 8 | JSON Formatter | FormForge + Data tools | Give FormForge users a way to fix malformed JSON before import. Point to the error line and offer a collapsible tree. |

## How to read the shortlist

- **P1 · 8** — Build first. Clear gap in an existing workflow or a frequent task with a compact first version.
- **P2 · 25** — Build next. Prioritize requests from real users and features that reuse the first release.
- **P3 · 14** — Validate first. More specialized audience, extra dependencies or higher browser compatibility risk.
- **Effort** is relative. S means a focused input and output, M means a richer editor or file workflow, L means significant format or browser testing.
- Ranking is editorial. No traffic, search volume or revenue figures were assumed. Each linked name opens its BerryKit reference.

## Category index

| Category | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| [Image tools](#image-tools) | 2 | 2 | 0 | 4 |
| [PDF tools](#pdf-tools) | 1 | 2 | 1 | 4 |
| [Utilities](#utilities) | 2 | 4 | 2 | 8 |
| [Text tools](#text-tools) | 1 | 4 | 1 | 6 |
| [Business tools](#business-tools) | 1 | 2 | 1 | 4 |
| [Data tools](#data-tools) | 1 | 2 | 1 | 4 |
| [Privacy & security](#privacy--security) | 0 | 1 | 1 | 2 |
| [File tools](#file-tools) | 0 | 1 | 0 | 1 |
| [Developer tools](#developer-tools) | 0 | 3 | 2 | 5 |
| [Design tools](#design-tools) | 0 | 2 | 2 | 4 |
| [Social media tools](#social-media-tools) | 0 | 1 | 2 | 3 |
| [Media tools](#media-tools) | 0 | 1 | 1 | 2 |
| **Total** | **8** | **25** | **14** | **47** |

## Image tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [Signature Extractor](https://berrykit.in/tools/signature-extractor/) | FormReady already sizes signatures. Isolate ink from a paper photo and export transparent PNG for the next step. | M |
| P1 | [Stitch Screenshots (Vertical)](https://berrykit.in/tools/screenshot-stitch-vertical/) | Join scrolling receipts or chat screenshots with manual overlap adjustment and a final crop. | M |
| P2 | [Favicon Generator](https://berrykit.in/tools/favicon-generator/) · [App Icon Generator](https://berrykit.in/tools/app-icon-generator/) | Turn one logo into a preview and a ZIP of browser and app icons with padding controls. | M |
| P2 | [Image Splitter](https://berrykit.in/tools/image-split/) | Cut a long scan or visual into equal rows, columns or hand-positioned sections. Export numbered files. | S |

## PDF tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [Extract PDF Images](https://berrykit.in/tools/pdf-images/) | Export embedded originals as separate files. Existing PDF to JPG renders whole pages. | M |
| P2 | [Merge Front & Back Scans](https://berrykit.in/tools/pdf-interleave/) | Interleave two scan batches. Preview the order and reverse the back stack when required. | M |
| P2 | [PDF Booklet Maker](https://berrykit.in/tools/pdf-booklet/) | Add folded-sheet page ordering and blank-page padding to PrintGrid. Standard N-up printing does not impose booklet order. | M |
| P3 | [Markdown to PDF](https://berrykit.in/tools/markdown-to-pdf/) | Reuse the Markdown preview with paper size, margins and page-break preview for printable notes. | M |

## Utilities

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [QR Code Scanner](https://berrykit.in/tools/qr-scanner/) | Read a saved QR screenshot on the same phone. Show the decoded value before offering to open a link. | S |
| P1 | [SGPA to CGPA Calculator](https://berrykit.in/tools/sgpa-to-cgpa/) | Serve students using Assignment Writer. Accept credits per semester and show the weighted calculation. | S |
| P2 | [Percentage Calculator](https://berrykit.in/tools/percentage-calculator/) · [Percentage Change](https://berrykit.in/tools/percentage-change/) · [Discount Calculator](https://berrykit.in/tools/discount-calculator/) | Cover marks, price changes and discounts with a single two-value calculator and an explanation of the result. | S |
| P2 | [EMI Calculator](https://berrykit.in/tools/emi-calculator/) · [Loan Calculator](https://berrykit.in/tools/loan-calculator/) | Show monthly payments, total interest and a downloadable repayment table with editable assumptions. | M |
| P2 | [VAT / GST / Sales Tax](https://berrykit.in/tools/vat-calculator/) | Support tax-inclusive and tax-exclusive prices. Let users supply the rate and send the breakdown to the invoice tool. | S |
| P2 | [Working Days Calculator](https://berrykit.in/tools/working-days/) · [Add / Subtract Days](https://berrykit.in/tools/add-days/) | Plan application deadlines using configurable weekends and a list of excluded dates. | S |
| P3 | [Barcode Generator](https://berrykit.in/tools/barcode-generator/) · [EAN-13 Barcode](https://berrykit.in/tools/ean-barcode/) · [UPC-A Barcode](https://berrykit.in/tools/upc-barcode/) | Provide printable retail labels with input checks and SVG export. Keep this separate from QR creation. | M |
| P3 | [Time Zone Converter](https://berrykit.in/tools/timezone-converter/) · [World Clock](https://berrykit.in/tools/world-clock/) | Compare meeting times across cities on a selected date and show when a date changes. | S |

## Text tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [Text Cleaner](https://berrykit.in/tools/text-cleaner/) · [Remove Extra Spaces](https://berrykit.in/tools/remove-extra-spaces/) · [Remove Empty Lines](https://berrykit.in/tools/remove-empty-lines/) · [Trim Whitespace](https://berrykit.in/tools/trim-whitespace/) | Add a cleanup step after OCR. Preview changes and preserve paragraph breaks by default. | S |
| P2 | [Case Converter](https://berrykit.in/tools/case-converter/) · [Title Case](https://berrykit.in/tools/title-case/) · [Sentence case](https://berrykit.in/tools/sentence-case/) · [UPPERCASE](https://berrykit.in/tools/uppercase/) · [lowercase](https://berrykit.in/tools/lowercase/) | Add case controls to Text Cleaner for headings, application forms and copied lists. | S |
| P2 | [Remove Duplicate Lines](https://berrykit.in/tools/remove-duplicate-lines/) · [Sort Lines](https://berrykit.in/tools/sort-lines/) · [Line Numbers](https://berrykit.in/tools/line-numbers/) | Add a list mode to Text Cleaner for attendance lists and pasted spreadsheet columns. Preserve the first occurrence. | S |
| P2 | [Text Diff](https://berrykit.in/tools/text-diff/) | Show line and word changes between two drafts. Include a switch to ignore spacing changes. | S |
| P2 | [Markdown Editor](https://berrykit.in/tools/markdown-editor/) · [Markdown Preview](https://berrykit.in/tools/markdown-preview/) · [Markdown to HTML](https://berrykit.in/tools/markdown-to-html/) | Offer students and writers live preview and export. Render pasted content without running embedded scripts. | M |
| P3 | [Extract URLs](https://berrykit.in/tools/extract-urls/) · [Markdown Link Extractor](https://berrykit.in/tools/markdown-link-extractor/) | Collect links from notes and Markdown into a deduplicated list with labels and a CSV download. | S |

## Business tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [Invoice Generator](https://berrykit.in/tools/invoice-generator/) | Give freelancers a reusable client and line-item template with INR formatting and printable PDF output. Dairy billing is specific to milk records. | M |
| P2 | [Quote / Estimate Generator](https://berrykit.in/tools/quote-generator/) · [Receipt Generator](https://berrykit.in/tools/receipt-generator/) | Reuse invoice fields so an estimate can become an invoice and a paid receipt without retyping. | M |
| P2 | [Timesheet to Invoice](https://berrykit.in/tools/invoice-hours/) | Bring Work Hours totals into the invoice tool with an editable rate and billing period. | M |
| P3 | [Profit Margin Calculator](https://berrykit.in/tools/profit-margin/) · [Markup Calculator](https://berrykit.in/tools/markup-calculator/) · [Break-even Calculator](https://berrykit.in/tools/break-even-calculator/) | Compare costs and sale prices and calculate units needed to cover fixed expenses. | S |

## Data tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P1 | [JSON Formatter](https://berrykit.in/tools/json-formatter/) · [JSON Validator](https://berrykit.in/tools/json-validator/) · [JSON Viewer](https://berrykit.in/tools/json-viewer/) · [JSON Minifier](https://berrykit.in/tools/json-minifier/) | Give FormForge users a way to fix malformed JSON before import. Point to the error line and offer a collapsible tree. | S |
| P2 | [CSV Cleaner](https://berrykit.in/tools/csv-cleaner/) · [CSV Validator](https://berrykit.in/tools/csv-validator/) · [Duplicate Row Finder](https://berrykit.in/tools/csv-duplicates/) · [Missing Value Analyzer](https://berrykit.in/tools/csv-missing/) | Clean exported form responses. Select unique columns and preview which rows would change before downloading. | M |
| P2 | [CSV to JSON](https://berrykit.in/tools/csv-to-json/) · [JSON to CSV](https://berrykit.in/tools/json-to-csv/) | Move spreadsheet records into web projects. Keep leading zeros intact and preview column names. | S |
| P3 | [CSV Charts](https://berrykit.in/tools/csv-chart/) · [CSV Analyzer](https://berrykit.in/tools/csv-analyzer/) | Reuse the CSV import preview for column summaries and a chart that can be exported as an image. | M |

## Privacy & security

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [Password Generator](https://berrykit.in/tools/password-generator/) · [Passphrase Generator](https://berrykit.in/tools/passphrase-generator/) | Offer a local generator with length and separator choices. Use browser randomness and avoid storing results. | S |
| P3 | [Text Redactor](https://berrykit.in/tools/text-redactor/) | Preview user-selected removals from pasted text and copy a plain-text result without the original values. | M |

## File tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [Batch Rename](https://berrykit.in/tools/batch-rename/) | Rename selected files by prefix, sequence or date. Show conflicts before creating a ZIP of renamed copies. | M |

## Developer tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [UUID Generator](https://berrykit.in/tools/uuid-generator/) | Generate one or many identifiers for test datasets and form templates with copy and download options. | S |
| P2 | [Timestamp Converter](https://berrykit.in/tools/timestamp-converter/) | Translate seconds or milliseconds to readable dates with local and UTC views. | S |
| P2 | [Regex Tester](https://berrykit.in/tools/regex-tester/) · [Regex Match Extractor](https://berrykit.in/tools/regex-match-extractor/) | Highlight matches and capture groups in sample text. Run matching in a worker with a time limit. | M |
| P3 | [SQL Formatter](https://berrykit.in/tools/sql-formatter/) · [SQL Minifier](https://berrykit.in/tools/sql-minifier/) | Format queries for reading and documentation. Start with a clearly named dialect. | M |
| P3 | [JSON to TypeScript](https://berrykit.in/tools/json-to-typescript/) · [JSON Schema Generator](https://berrykit.in/tools/json-schema/) | Extend the JSON workspace with editable type and schema suggestions. Flag uncertain optional fields. | M |

## Design tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [Contrast Checker](https://berrykit.in/tools/contrast-checker/) | Check text and background combinations with a live type sample. Add it alongside the QR color controls. | S |
| P2 | [Palette Generator](https://berrykit.in/tools/palette-generator/) | Let creators lock brand colors, generate matching palettes and export CSS variables. | S |
| P3 | [SVG Viewer](https://berrykit.in/tools/svg-tools/) · [SVG Optimizer](https://berrykit.in/tools/svg-optimizer/) | Compare original and optimized artwork, preview as an isolated image and report size savings. | M |
| P3 | [Gradient Generator](https://berrykit.in/tools/gradient-generator/) · [Shadow Generator](https://berrykit.in/tools/css-shadow/) | Provide a live CSS preview and copyable declarations for landing pages and portfolio projects. | S |

## Social media tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [Thread Splitter](https://berrykit.in/tools/thread-splitter/) · [Social Character Counter](https://berrykit.in/tools/social-character-counter/) | Split a draft at sentence boundaries and reserve room for numbering. Let the writer adjust the limit. | S |
| P3 | [Social Image Maker](https://berrykit.in/tools/social-image-maker/) · [Open Graph Image (1200×630)](https://berrykit.in/tools/og-image-maker/) · [YouTube Banner (2560×1440)](https://berrykit.in/tools/youtube-banner-image/) | Offer composition guides and safe areas for banners and link previews. Avoid another generic resizer. | M |
| P3 | [Caption Formatter](https://berrykit.in/tools/caption-formatter/) · [Line Break Formatter](https://berrykit.in/tools/line-break-formatter/) | Clean pasted captions and preview spacing before copying to a social platform. | S |

## Media tools

| Priority | Tool or combined features | Suggested first version | Effort |
|---|---|---|:---:|
| P2 | [Audio Joiner](https://berrykit.in/tools/audio-joiner/) | Combine separately recorded voice notes in a chosen order with short optional gaps and a single playback preview. | M |
| P3 | [Screen Recorder](https://berrykit.in/tools/screen-recorder/) · [Voice Recorder](https://berrykit.in/tools/voice-recorder/) | Record short tutorials or voice notes with explicit capture controls, playback and local download. | M |

## What was excluded and why

Compared the [main and image catalog](projects-data.js), [PDF registry](pdf-tools/tool-registry.js), bundled features and the [desktop converter guide](universal-converter/docs/USER-GUIDE.md). The list is selective. Omitted BerryKit entries also include low-priority variants and tasks with unclear added value. It is not a count of all missing features.

| Existing ElseAI capability | Examples left out |
|---|---|
| QR Generator, Age Calculator and Unit Converter | QR creation including Wi-Fi and contacts, age, and common measurement conversions |
| Image Tools and FormReady | Standard compression, resizing, format changes, basic editing, bulk document preparation and background removal |
| PDF Tools and PrintGrid | Merge, split, compress, rotate, reorder, OCR, signatures, page extraction and N-up printing |
| Assignment Writer | Basic word and character counts already appear in its writing view |
| Universal Converter desktop app | Office conversion, archive handling, image comparison, watermarking, metadata removal, duplicate finding, media trimming and frame export |
| SB Studio and YouTube Thumbnail Downloader | YouTube SEO suggestions and retrieving existing thumbnails |

External services were compared using the project descriptions and available local source. Verify their latest features before starting a new build. The list does not assume that desktop-only features need separate browser pages.

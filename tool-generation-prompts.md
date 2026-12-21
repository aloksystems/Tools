# ElseAI Tool Generation Prompts

This pack covers the 30 tools currently listed on the ElseAI homepage. To generate a tool, paste the **Shared Build Instructions** first, followed by that tool's **Individual Prompt**.

## Shared Build Instructions

```text
Build a complete, runnable implementation of the tool described below for the ElseAI Tools collection. Keep the work in a dedicated tool folder and do not modify the main homepage or unrelated tools.

DESIGN AND ICONS
- Use ElseAI's existing visual language: clean, focused, friendly, and teal-led. Use #14B8A6 and #0F766E in light mode, and #2DD4BF with the existing deep navy surfaces in dark mode.
- Support both light and dark themes. Prefer the shared `tools-theme` localStorage setting when available, and do not force a sub-tool into a different theme from the main site.
- Make the tool icon distinctive and directly related to its function. Use a simple local SVG with a 24x24 viewBox, rounded stroke caps/joins, consistent stroke weight, and `currentColor` or theme-aware CSS variables. Do not use emoji, random gradients, unrelated icon packs, or colors that clash with ElseAI's teal/neutral palette. Ensure the icon remains legible in both themes.
- Use responsive layouts that work from 320px mobile width through desktop, with no horizontal overflow. Include visible focus states, semantic labels, keyboard access, and reduced-motion support.

FUNCTIONALITY AND QUALITY
- Implement the requested behavior, not just a mockup. Include useful empty, loading, success, and error states where relevant; validate user input; provide clear/reset actions where they make sense.
- Do not claim a file is processed locally unless it actually stays in the browser. Do not upload user files unless the brief explicitly requires a server-backed feature, and explain any server storage clearly.
- Never hardcode API keys, passwords, or other secrets. Use a documented server-side integration or an explicit user-provided configuration when a third-party API is necessary.
- Avoid invented integrations, fake success states, and dead controls. Keep dependencies minimal and explain any required service setup.
- Return the complete source files, folder structure, dependency/setup instructions, and a short manual test checklist. Do not edit files outside the dedicated tool folder.
```

## Individual Prompts

### 1. Universal Converter

```text
Build Universal Converter, a Windows desktop app using Tauri and Rust for privacy-first offline conversion of images, documents, audio, video, and archive files. Let users choose source files, select an output format, configure supported conversion options, process multiple files, and save results locally. Show supported formats clearly, validate unavailable conversions, and report per-file progress and errors. Keep conversion offline; do not add an online upload service or engine/resource download feature.
```

### 2. tempmail

```text
Build tempmail, a lightweight disposable-email inbox for privacy-conscious testing and receiving verification messages. Let a user create or select a temporary address, view incoming messages, inspect message content, refresh the inbox, and discard the address. Make address lifetime and service limitations clear. Add anti-abuse controls such as rate limiting; do not send mail, automate signups, or provide bulk account-creation features. Do not imply messages are private if the service can access them.
```

### 3. PDF Tool

```text
Build a browser-based PDF Tools suite for merging, splitting, compressing, converting, editing, protecting, and inspecting PDF documents. Present a searchable, categorized catalog of individual tools with clear descriptions and working destinations. Implement tools as separate focused workflows, process files locally whenever the chosen libraries allow it, and disclose any operation that requires a service. Include safe file validation, progress, clear errors, and downloadable results.
```

### 4. QR Code Generator

```text
Build a QR Code Generator for URLs, plain text, Wi-Fi credentials, and vCards. Provide validated input forms, live preview, color and size controls, and PNG/SVG downloads. Include a way to reset the form and make clear when content is embedded in the code. Generate codes in the browser without uploading the user's input.
```

### 5. FormForge

```text
Build FormForge, a structured specification editor that turns a user's JSON form definition into a Google Form and a linked Google Spreadsheet. Validate and explain JSON errors, preview the generated sections and questions, allow editing before creation, and show clear progress and success/error results. Use an authorized Google integration with secrets kept server-side; never expose credentials in client code or imply creation succeeded before Google confirms it.
```

### 6. Assignment Writer

```text
Build Assignment Writer, a paced writing companion for copying an assignment by hand. Let users paste or type text, choose whether to reveal it one word, phrase, or sentence at a time, and follow a readable moving highlight as they progress. Include pause/resume, previous/next, adjustable pace and text size, progress, and a clear/reset action. Keep the text in the browser and do not upload it.
```

### 7. PrintGrid

```text
Build PrintGrid, a PDF and image printing layout tool. Let users add multiple files or pages, reorder them, choose an N-up grid, paper size, orientation, margins, and fit behavior, and inspect a live print preview. Calculate sheet counts automatically and export or print the composed result as a PDF. Validate files and explain print limitations before export.
```

### 8. Todo

```text
Build a focused Todo app with secure sign-in, task creation and editing, search, priority, completion, filters, and sorting. Make a task's first click open a readable, non-editable detail view; expose editing through a separate explicit action. Include reminders with a chosen date/time and explain notification permission and browser/tab requirements honestly. Do not claim server push if reminders are client-side.
```

### 9. snapshare

```text
Build SnapShare, a photo and video transfer app that creates expiring share links. Support multiple files, optional password protection, configurable expiry, one-time viewing, and download controls; allow the sender to copy or share the link by email or WhatsApp. If files are uploaded to temporary server storage, state this plainly, protect transfers in transit, enforce expiry/deletion server-side, validate file types and sizes, and never describe server-stored files as staying only in the browser.
```

### 10. Age Calculator

```text
Build an Age Calculator that accepts a birth date and a selected reference date, then reports elapsed years, months, days, and (where practical) hours, minutes, and seconds. Handle leap days, month lengths, future dates, and invalid input correctly. Support comparing multiple birth dates without sending personal dates to a server.
```

### 11. Form Builder

```text
Build a privacy-first bulk document preparation tool for photos, signatures, certificates, and PDFs. Let users define per-document requirements such as dimensions and output type, batch convert/resize/compress files, preview results, and download items individually or as a ZIP. Validate every file and setting, preserve originals, and process files locally wherever the implementation supports it.
```

### 12. Unit Converter

```text
Build a Unit Converter for length, mass, temperature, and volume. Provide clear category selection, searchable units, accurate SI-based conversions, sensible precision, and immediate two-way input updates. Handle temperature offsets correctly, reject invalid values, and make it easy to swap units or clear the conversion.
```

### 13. Number Counting

```text
Build Number Counting, an accessible interactive app for learning and practicing number skills. Provide clear count controls, configurable increments or practice ranges, immediate visual feedback, and a simple way to restart a round. Make controls usable by keyboard and touch, and avoid distracting motion or sounds by default.
```

### 14. Image Pixel Resizer

```text
Build a browser-based Image Pixel Resizer. Accept an image, show its current dimensions, let users enter exact output width and height, optionally preserve aspect ratio, preview the result, and download it in a selected supported format. Keep image data on-device, validate dimensions and file types, and report when browser limits prevent processing a very large image.
```

### 15. ID Photo Studio

```text
Build ID Photo Studio for preparing passport and ID photos. Let users upload or select a photo, choose a clearly labeled size/standard, crop and position the subject, preview the final dimensions, and create a printable photo sheet. Process locally, keep the original unchanged, and avoid claiming official acceptance by any authority.
```

### 16. Image Compressor

```text
Build a client-side Image Compressor. Accept multiple images, expose supported output formats and quality settings, preview before/after dimensions and estimated size, and download results individually or together. Process locally, preserve source files, validate unsupported formats, and describe quality-versus-size tradeoffs clearly.
```

### 17. Image Converter

```text
Build a browser-based Image Converter for PNG, JPG/JPEG, WebP, and AVIF where supported. Let users choose output format and quality, preview and download converted images, and handle batches. SVG output may wrap a raster image in an SVG container, but must be labeled as a raster-in-SVG wrapper and must not be presented as vector tracing. Keep image processing local.
```

### 18. Image to Text OCR

```text
Build Image to Text OCR using browser-based Tesseract.js. Accept drag-and-drop or file selection, show OCR progress, present editable extracted text, and provide copy, download, and clear actions. Explain language/model loading and browser limitations, handle unreadable images gracefully, and do not upload the image or OCR text.
```

### 19. Image Editor

```text
Build a browser-based Image Editor with resize, rotate, crop, basic filters, and text overlays. Provide an undo/reset path, a preview, and export controls that preserve the original file. Make crop and text controls usable on touch screens, validate image dimensions, and keep processing in the browser.
```

### 20. YouTube Thumbnail Downloader

```text
Build a client-side YouTube Thumbnail Downloader. Accept a YouTube video URL or ID, validate and extract the video ID, preview available thumbnail resolutions, and let the user open or download a selected image. Show unavailable resolutions clearly and do not request account credentials, bypass access controls, or claim to download the video itself.
```

### 21. Background Remover

```text
Build a browser-based AI Background Remover. Let users add an image, show model-loading and processing progress, preview the transparent result on light and dark backgrounds, and download a transparent PNG. Keep files on-device, disclose model/download requirements, handle unsupported browsers or memory limits, and provide a clear error instead of a fake result.
```

### 22. AI ChatBot

```text
Build AI ChatBot, a chat interface for choosing from configured AI models and maintaining separate conversation histories per model. Include streaming or clear loading feedback, cancel/retry, message copy, and a visible error state. Use OpenRouter through a secure server-side proxy or explicit user-managed key storage; never ship a secret in frontend code or silently fall back to a fake response.
```

### 23. Global Chat

```text
Build Global Chat with authenticated users, a global room and private rooms, real-time messages, replies, reactions, editing/deleting, presence, and typing indicators. Use Firebase with security rules that enforce room membership and ownership on the backend. Include loading, offline, empty, and error states; do not expose private messages or credentials.
```

### 24. Dairy Management

```text
Build Dairy Management for recording milk delivery schedules and calculating customer accounts. Track expected deliveries, quantities, missed deliveries, and payments; let users choose a date range and generate a clear report. Make date and amount validation explicit, support practical printing/export, and do not invent tax or accounting guarantees.
```

### 25. Work Hours

```text
Build Work Hours for tracking work sessions, productivity patterns, and estimated earnings. Let users configure pay rates and work schedules, record/edit sessions, review summaries over time, and export or clear records. Calculate durations across midnight correctly, protect private data, and label earnings as estimates based on the user's settings.
```

### 26. MyFinance

```text
Build MyFinance as a private, local-first personal finance tracker for income, expenses, budgets, savings goals, debts, and loans. Provide useful summaries and charts, category and date filters, editable transactions, and backup/export and restore. Keep financial data on the user's device by default, handle decimal currency values safely, and clearly explain any optional synchronization.
```

### 27. Android Apps

```text
Build an Android Apps catalogue for ElseAI. Present searchable app cards with icon, description, version/release information, compatibility notes, and verified APK download links. Make download source and file size clear, avoid fabricated ratings or release details, and include a safe, accessible detail view.
```

### 28. Single Counter

```text
Build Single Counter, a minimal counter with configurable preset quick-add amounts, a live count, a short history, and persistence in localStorage. Include increment, decrement, undo/reset with confirmation where data would be lost, keyboard/touch controls, and a clear empty state. Do not add accounts or remote storage.
```

### 29. SB Studio

```text
Build SB Studio, a self-hosted YouTube SEO toolkit for the Smart Bihar Study channel. Provide workflows for generating titles, tags, hashtags, descriptions, and video ideas, plus a 28-day video performance analysis view. Connect only to explicitly configured services, protect API keys server-side, distinguish generated suggestions from measured analytics, and report unavailable data honestly.
```

### 30. Habit Tracker

```text
Build Habit Tracker with daily habit creation and completion, streak tracking, progress statistics, and charts. Support editing and archiving habits, date navigation, and a useful empty state. Use Next.js, TypeScript, and Firebase, with an Android-ready design via Capacitor; secure user data with Firebase rules and avoid resetting streaks incorrectly across time zones.
```

(function () {
    const categories = [
        { id: 'organize', label: 'Organize', description: 'Merge, split, reorder, extract, rotate, and delete pages.' },
        { id: 'convert', label: 'Convert', description: 'Convert PDFs to and from images, text, HTML, and OCR text.' },
        { id: 'edit-review', label: 'Edit & Review', description: 'Sign, watermark, highlight, crop, number, and inspect PDFs.' },
        { id: 'secure', label: 'Secure', description: 'Add or remove real AES password protection locally.' },
        { id: 'media', label: 'Media', description: 'Turn scans and photos into clean PDFs.' }
    ];

    const tools = [
        {
            id: 'Pdf-Size-Reducer',
            title: 'Compress PDF',
            description: 'Shrink a PDF to a target size in KB or MB while keeping the best quality that fits.',
            category: 'organize',
            icon: 'minimize-2',
            href: 'Pdf-Size-Reducer/index.html',
            tips: ['Pick a target such as 200 KB or 1 MB.', 'Choose Balanced to keep text when possible.'],
            keywords: ['compress', 'reduce', 'size', 'kb', 'mb', 'optimize', 'PDF Size Reducer']
        },
        {
            id: 'Merge-PDF',
            title: 'Merge PDFs',
            description: 'Combine PDFs in the order you want, with thumbnails, page ranges, and reordering.',
            category: 'organize',
            icon: 'files',
            href: 'Merge-PDF/index.html',
            tips: ['Drag rows to change the file order.', 'Use a page range to merge only part of a file.'],
            keywords: ['merge', 'combine', 'join', 'organize', 'Merge PDF']
        },
        {
            id: 'Split-PDF',
            title: 'Split PDF',
            description: 'Split by fixed ranges, every N pages, or into one file per page — downloaded as a ZIP.',
            category: 'organize',
            icon: 'cut',
            href: 'Split-PDF/index.html',
            tips: ['Custom ranges look like 1-3, 5, 8-10.', 'One page per file is great for sharing single sheets.'],
            keywords: ['split', 'range', 'separate', 'extract']
        },
        {
            id: 'Rotate-PDF',
            title: 'Rotate PDF',
            description: 'Rotate individual pages or the whole document in 90° steps with a live preview.',
            category: 'organize',
            icon: 'rotate',
            href: 'Rotate-PDF/index.html',
            tips: ['Click a page thumbnail to rotate just that page.', 'Use Rotate all when a scan is consistently sideways.'],
            keywords: ['rotate', 'pages', 'orientation', 'landscape']
        },
        {
            id: 'Extract-Pages',
            title: 'Extract Pages',
            description: 'Pick pages visually and export them as one PDF or a ZIP of separate files.',
            category: 'organize',
            icon: 'file-export',
            href: 'Extract-Pages/index.html',
            tips: ['Click thumbnails to select pages.', 'The code 2-6, 9 works too if you prefer typing.'],
            keywords: ['extract', 'pages', 'export', 'select']
        },
        {
            id: 'Delete-Pages',
            title: 'Delete Pages',
            description: 'Remove unwanted pages visually and keep everything else untouched.',
            category: 'organize',
            icon: 'trash',
            href: 'Delete-Pages/index.html',
            tips: ['Selected pages are the ones that get removed.', 'Use Select all then untick pages to keep.'],
            keywords: ['delete', 'pages', 'remove']
        },
        {
            id: 'Reorder-PDF-Pages',
            title: 'Reorder Pages',
            description: 'Drag thumbnails into a new order, reverse the document, or move pages by buttons.',
            category: 'organize',
            icon: 'arrows-up-down',
            href: 'Reorder-PDF-Pages/index.html',
            tips: ['Drag thumbnails to rearrange them.', 'Use the arrow buttons for precise moves.'],
            keywords: ['reorder', 'pages', 'organize', 'arrange', 'Reorder PDF Pages']
        },
        {
            id: 'Add-Page-Numbers',
            title: 'Add Page Numbers',
            description: 'Stamp page numbers with your choice of position, format, size, colour, and start number.',
            category: 'edit-review',
            icon: 'list-numbers',
            href: 'Add-Page-Numbers/index.html',
            tips: ['Use “Page 1 of 12” for reports.', 'Skip the first page for cover sheets.'],
            keywords: ['page numbers', 'paginate', 'footer', 'header']
        },
        {
            id: 'Sign-PDF',
            title: 'Sign PDF',
            description: 'Draw, type, or upload a signature and place it exactly where it belongs.',
            category: 'edit-review',
            icon: 'signature',
            href: 'Sign-PDF/index.html',
            tips: ['Draw with a mouse or finger.', 'Drag the signature preview before you save.'],
            keywords: ['sign', 'signature', 'initial', 'date']
        },
        {
            id: 'Watermark-PDF',
            title: 'Watermark PDF',
            description: 'Add text or image watermarks with opacity, rotation, tiling, and page ranges.',
            category: 'edit-review',
            icon: 'droplet',
            href: 'Watermark-PDF/index.html',
            tips: ['Use tiling for a document-wide watermark.', 'Lower opacity keeps text readable underneath.'],
            keywords: ['watermark', 'protect', 'draft', 'confidential']
        },
        {
            id: 'Crop-PDF',
            title: 'Crop PDF',
            description: 'Trim margins visually or auto-detect the content area, then apply to any page range.',
            category: 'edit-review',
            icon: 'crop',
            href: 'Crop-PDF/index.html',
            tips: ['Auto trim detects the content box for you.', 'Negative values can extend the page slightly.'],
            keywords: ['crop', 'trim', 'margins', 'whitespace']
        },
        {
            id: 'Highlight-PDF',
            title: 'Highlight PDF',
            description: 'Draw translucent highlight regions on any page with custom colours and opacity.',
            category: 'edit-review',
            icon: 'highlight',
            href: 'Highlight-PDF/index.html',
            tips: ['Drag directly on the page preview.', 'Add as many highlights per page as you need.'],
            keywords: ['highlight', 'annotate', 'review', 'mark']
        },
        {
            id: 'Edit-PDF-Text',
            title: 'Add Text to PDF',
            description: 'Place new text anywhere on a page, with font, size, colour, and optional whiteout.',
            category: 'edit-review',
            icon: 'text-recognition',
            href: 'Edit-PDF-Text/index.html',
            tips: ['Click the page to place text.', 'Use whiteout to cover the old value first.'],
            keywords: ['edit', 'text', 'overlay', 'whiteout', 'Edit PDF Text']
        },
        {
            id: 'PDF-Metadata-Editor',
            title: 'PDF Metadata Editor',
            description: 'Read and rewrite the title, author, subject, keywords, creator, and producer.',
            category: 'edit-review',
            icon: 'info-circle',
            href: 'PDF-Metadata-Editor/index.html',
            tips: ['Clear hidden metadata before sharing.', 'Keywords are comma separated.'],
            keywords: ['metadata', 'info', 'title', 'author']
        },
        {
            id: 'PDF-Info',
            title: 'PDF Info',
            description: 'Inspect metadata, page sizes, orientation, encryption, and document statistics.',
            category: 'edit-review',
            icon: 'file-info',
            href: 'PDF-Info/index.html',
            tips: ['Export the report as JSON.', 'The page table shows every page size.'],
            keywords: ['info', 'metadata', 'stats', 'details']
        },
        {
            id: 'PDF-to-JPG',
            title: 'PDF to Images',
            description: 'Export pages as JPG, PNG, or WebP at 72–300 DPI, individually or as a ZIP.',
            category: 'convert',
            icon: 'photo-scan',
            href: 'PDF-to-JPG/index.html',
            tips: ['Use 150 DPI for sharing and 300 DPI for print.', 'Pick a page range to export only some pages.'],
            keywords: ['pdf', 'png', 'jpg', 'webp', 'image', 'export', 'PDF to JPG']
        },
        {
            id: 'JPG-to-PDF',
            title: 'Images to PDF',
            description: 'Combine photos and scans into one PDF with page size, margin, rotation, and quality control.',
            category: 'convert',
            icon: 'photo',
            href: 'JPG-to-PDF/index.html',
            tips: ['Drag image rows to change page order.', 'Use A4 with a small margin for printing.'],
            keywords: ['jpg', 'png', 'webp', 'images', 'combine', 'convert', 'JPG to PDF']
        },
        {
            id: 'PDF-to-Text',
            title: 'PDF to Text',
            description: 'Extract readable text page by page and export as TXT or RTF.',
            category: 'convert',
            icon: 'file-text',
            href: 'PDF-to-Text/index.html',
            tips: ['Scanned PDFs need OCR instead.', 'Preview and edit the text before downloading.'],
            keywords: ['pdf', 'text', 'rtf', 'txt', 'extract']
        },
        {
            id: 'HTML-to-PDF',
            title: 'HTML to PDF',
            description: 'Render HTML and CSS into a print-ready PDF with page size and margin options.',
            category: 'convert',
            icon: 'code',
            href: 'HTML-to-PDF/index.html',
            tips: ['Use the preview to check layout before saving.', 'External images need CORS-enabled hosts.'],
            keywords: ['html', 'css', 'render', 'convert', 'webpage']
        },
        {
            id: 'OCR-PDF',
            title: 'PDF OCR',
            description: 'Recognise text in scans and images with Tesseract, then copy it or save a searchable PDF.',
            category: 'convert',
            icon: 'scan-eye',
            href: 'OCR-PDF/index.html',
            tips: ['English and Hindi are supported.', 'Searchable PDF works best with clean Latin text.'],
            keywords: ['ocr', 'scan', 'text recognition', 'searchable', 'OCR PDF']
        },
        {
            id: 'Protect-PDF',
            title: 'Protect PDF',
            description: 'Encrypt a PDF with AES-256, a password, and precise print/copy/modify permissions.',
            category: 'secure',
            icon: 'lock',
            href: 'Protect-PDF/index.html',
            tips: ['Store the password somewhere safe — it cannot be recovered.', 'An owner password protects permissions.'],
            keywords: ['protect', 'password', 'security', 'encrypt', 'aes']
        },
        {
            id: 'Unlock-PDF',
            title: 'Unlock PDF',
            description: 'Remove a known password from a PDF you own and save a clean, unrestricted copy.',
            category: 'secure',
            icon: 'lock-open',
            href: 'Unlock-PDF/index.html',
            tips: ['You need the current password.', 'Restriction-only PDFs usually unlock with an empty user password.'],
            keywords: ['unlock', 'password', 'decrypt', 'restrictions']
        },
        {
            id: 'Scan-to-PDF',
            title: 'Scan to PDF',
            description: 'Capture pages with your camera or upload photos, clean them up, and build a PDF.',
            category: 'media',
            icon: 'scan',
            href: 'Scan-to-PDF/index.html',
            tips: ['Use good lighting for cleaner scans.', 'The B&W filter is ideal for documents.'],
            keywords: ['scan', 'camera', 'photo', 'pdf']
        }
    ];

    // Phase 5 start
    tools.push(...[
        {
            "id": "pdf-reverse",
            "title": "Reverse PDF Pages",
            "description": "Save pages in reverse order, starting with the last page.",
            "category": "organize",
            "href": "pdf-reverse/index.html",
            "icon": "files",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "reverse"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-duplicate",
            "title": "Duplicate PDF Pages",
            "description": "Insert copies immediately after each selected page.",
            "category": "organize",
            "href": "pdf-duplicate/index.html",
            "icon": "files",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "duplicate"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-extract-odd-even",
            "title": "Extract Odd or Even Pages",
            "description": "Save alternating pages as a separate PDF.",
            "category": "organize",
            "href": "pdf-extract-odd-even/index.html",
            "icon": "files",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "extract",
                "odd",
                "even"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-delete-blank",
            "title": "Remove Pages by Range",
            "description": "Remove selected page numbers and ranges from a PDF.",
            "category": "organize",
            "href": "pdf-delete-blank/index.html",
            "icon": "files",
            "tips": [
                "Use comma-separated page numbers or ranges such as 1, 3-5. This does not detect blank pages.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "delete",
                "blank"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-interleave",
            "title": "Merge Front and Back Scans",
            "description": "Alternate pages from two PDFs. Reverse the back scans if needed.",
            "category": "organize",
            "href": "pdf-interleave/index.html",
            "icon": "files",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "interleave"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-n-up",
            "title": "N-up PDF",
            "description": "Arrange two, four or six pages on each A4 or Letter sheet.",
            "category": "organize",
            "href": "pdf-n-up/index.html",
            "icon": "files",
            "tips": [
                "Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "n",
                "up"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-booklet",
            "title": "PDF Booklet Maker",
            "description": "Arrange pairs of pages for folded duplex printing with blank padding.",
            "category": "organize",
            "href": "pdf-booklet/index.html",
            "icon": "files",
            "tips": [
                "Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "booklet"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-margins",
            "title": "Add Margins to PDF",
            "description": "Expand each sheet with equal white margins measured in millimetres.",
            "category": "organize",
            "href": "pdf-margins/index.html",
            "icon": "files",
            "tips": [
                "Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "margins"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-resize",
            "title": "Resize PDF Pages",
            "description": "Fit pages proportionally to A4, Letter or A3 sheets.",
            "category": "organize",
            "href": "pdf-resize/index.html",
            "icon": "files",
            "tips": [
                "Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "resize"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-images",
            "title": "Extract PDF Images",
            "description": "Download embedded raster images as PNGs in a ZIP.",
            "category": "convert",
            "href": "pdf-images/index.html",
            "icon": "file-text",
            "tips": [
                "Exports decoded image pixels, not full-page screenshots. Vector art and masks are excluded.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "images"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-attachments",
            "title": "PDF Attachment Extractor",
            "description": "Save embedded document attachments in a ZIP.",
            "category": "convert",
            "href": "pdf-attachments/index.html",
            "icon": "file-text",
            "tips": [
                "Inspect filenames before opening any attachment.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "attachments"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-to-html",
            "title": "PDF to HTML",
            "description": "Export selectable text as a standalone HTML document grouped by page.",
            "category": "convert",
            "href": "pdf-to-html/index.html",
            "icon": "file-text",
            "tips": [
                "Text only. Use OCR first for scanned pages.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "to",
                "html"
            ],
            "module": "workbench"
        },
        {
            "id": "text-to-pdf",
            "title": "Text to PDF",
            "description": "Turn UTF-8 text into a paginated A4 PDF.",
            "category": "convert",
            "href": "text-to-pdf/index.html",
            "icon": "file-text",
            "tips": [
                "Upload a text file or paste text below. Output uses rendered pages.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "text",
                "to",
                "pdf"
            ],
            "module": "workbench"
        },
        {
            "id": "markdown-to-pdf",
            "title": "Markdown to PDF",
            "description": "Convert headings, lists, emphasis and code blocks to printable A4 pages.",
            "category": "convert",
            "href": "markdown-to-pdf/index.html",
            "icon": "file-text",
            "tips": [
                "Supports common Markdown formatting. Images and raw HTML are not loaded.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "markdown",
                "to",
                "pdf"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-add-date",
            "title": "Add Date to PDF",
            "description": "Stamp a date on selected pages with a choice of position.",
            "category": "edit-review",
            "href": "pdf-add-date/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "add",
                "date"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-header-footer",
            "title": "PDF Header and Footer",
            "description": "Apply running titles and page numbers to selected pages.",
            "category": "edit-review",
            "href": "pdf-header-footer/index.html",
            "icon": "file-text",
            "tips": [
                "Insert {page} for the page number and {total} for the page count.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "header",
                "footer"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-bates",
            "title": "Bates Numbering",
            "description": "Add sequential reference numbers with a prefix and zero padding.",
            "category": "edit-review",
            "href": "pdf-bates/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "bates"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-flatten",
            "title": "Flatten PDF Form",
            "description": "Turn filled AcroForm fields into fixed page content.",
            "category": "edit-review",
            "href": "pdf-flatten/index.html",
            "icon": "file-text",
            "tips": [
                "Review field appearances before sharing. XFA forms are not supported.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "flatten"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-compare",
            "title": "Compare PDFs",
            "description": "Find changed pages by comparing page dimensions, rendered pixels and extracted text.",
            "category": "edit-review",
            "href": "pdf-compare/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "compare"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-viewer",
            "title": "PDF Viewer",
            "description": "Browse pages and zoom in or out without uploading the document.",
            "category": "edit-review",
            "href": "pdf-viewer/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "viewer"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-presentation",
            "title": "PDF Presentation Mode",
            "description": "Present one page at a time with fullscreen and arrow key controls.",
            "category": "edit-review",
            "href": "pdf-presentation/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "presentation"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-screenshot",
            "title": "PDF Screenshot",
            "description": "Render a selected page to a PNG at your chosen resolution.",
            "category": "edit-review",
            "href": "pdf-screenshot/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "screenshot"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-annotate",
            "title": "PDF Annotator",
            "description": "Draw highlights, outlines and notes directly onto a preview.",
            "category": "edit-review",
            "href": "pdf-annotate/index.html",
            "icon": "file-text",
            "tips": [
                "Drag to mark an area. Notes and shapes are saved as page content.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "annotate"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-redact",
            "title": "Redact PDF",
            "description": "Draw opaque rectangles and rebuild all pages from the covered pixels.",
            "category": "edit-review",
            "href": "pdf-redact/index.html",
            "icon": "file-text",
            "tips": [
                "Only marked areas are covered. Review the exported pages carefully. Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "redact"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-word-counter",
            "title": "PDF Word Counter",
            "description": "Count words and characters by page from selectable text.",
            "category": "edit-review",
            "href": "pdf-word-counter/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "word",
                "counter"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-version",
            "title": "PDF Version Checker",
            "description": "Read the PDF header version and any catalog version override.",
            "category": "edit-review",
            "href": "pdf-version/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "version"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-size-analyzer",
            "title": "PDF Size Analyzer",
            "description": "Find the largest stored streams and compare image, font and content sizes.",
            "category": "edit-review",
            "href": "pdf-size-analyzer/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "size",
                "analyzer"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-structure",
            "title": "PDF Structure Inspector",
            "description": "Inspect indirect objects, page references and stream filters.",
            "category": "edit-review",
            "href": "pdf-structure/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "structure"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-fonts",
            "title": "PDF Font Inspector",
            "description": "List font objects, subtypes, encodings and embedded font programs.",
            "category": "edit-review",
            "href": "pdf-fonts/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "fonts"
            ],
            "module": "workbench"
        },
        {
            "id": "pdf-color-space",
            "title": "PDF Color Space Inspector",
            "description": "Inspect declared color resources and image color spaces.",
            "category": "edit-review",
            "href": "pdf-color-space/index.html",
            "icon": "file-text",
            "tips": [
                "Choose a PDF without a password.",
                "Keep the source document and review your output before sharing."
            ],
            "keywords": [
                "pdf",
                "color",
                "space"
            ],
            "module": "workbench"
        }
    ]);
    // Phase 5 end
    function getToolById(id) {
        return tools.find(function (tool) {
            return tool.id === id || tool.href === id;
        });
    }

    function getToolByHref(href) {
        return tools.find(function (tool) {
            return tool.href === href;
        });
    }

    window.PDF_STUDIO_REGISTRY = {
        categories: categories,
        tools: tools,
        getToolById: getToolById,
        getToolByHref: getToolByHref
    };
})();

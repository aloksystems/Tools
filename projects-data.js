const projectsData = [
  {
    name: "Universal Converter",
    logo: "assets/tools/universal-converter.svg",
    category: "Desktop App",
    description:
      "A privacy-first desktop converter that turns images, documents, audio, video and archives into other formats entirely offline — files never leave your PC. Built with Tauri and Rust for fast, native performance.",
    tags: ["Windows", "Desktop", "Offline", "Rust", "Tauri"],
    demo: "/universal-converter-download/",
    repo: "https://github.com/aloksystems/Tools/tree/main/universal-converter",
    icon: "⇄",
    iconColor: "#14B8A6",
    pinned: true,
    featured: true,
  },
  // Developer Tools
  {
    name: "tempmail",
    logo: "assets/tools/tempmail.svg",
    category: "Developer Tools",
    description:
      "A secure and lightweight temporary email service that lets users generate disposable email addresses instantly for OTPs, testing, signups, and privacy protection. Fast, clean, and easy to use with real-time inbox support.",
    tags: ["JavaScript", "Temp Mail", "Email"],
    demo: "/tempmail/",
    icon: "@",
    iconColor: "#0EA5E9",
    pinned: true,
  },
  {
    name: "PDF Tool",
    logo: "assets/tools/pdf-tool.svg",
    category: "Developer Tools",
    description:
      "A comprehensive suite of browser-based PDF manipulation tools that allow you to convert, edit, protect, and optimize PDF documents. All processing happens locally in your browser — your files never leave your computer!",
    tags: ["JavaScript", "PDF", "Document Processing"],
    demo: "/pdf-tools/",
    icon: "PDF",
    iconColor: "#EF4444",
    pinned: true,
    featured: true,
  },
  {
    name: "QR Code Generator",
    logo: "assets/tools/qr-code-generator.svg",
    category: "Developer Tools",
    description:
      "Generate QR codes instantly for URLs, text, WiFi networks, and vCards. Fully customizable with color, size options and PNG/SVG download.",
    tags: ["JavaScript", "QR Code", "Utilities"],
    demo: "/qr-generator/",
    icon: "▣",
    iconColor: "#0D9488",
    pinned: true,
  },
  // Productivity & Utilities
  {
    name: "FormForge",
    logo: "assets/tools/formforge.svg",
    category: "Productivity",
    description:
      "A smart Google Forms and Sheets generator that turns structured JSON specifications into ready-to-use Google Forms and linked Google Spreadsheets. Simply paste your form requirements, preview and edit questions, and generate forms automatically with minimal manual effort.",
    tags: ["Google Forms", "Google Sheets", "JSON", "Automation"],
    demo:
      "https://script.google.com/macros/s/AKfycbx1AGk1GHLlva2hf7tuK4k62JYLaIV-a89vqRsUE9qrykZQp6TseDQURARuwMJ9pZLb/exec",
    icon: "📝",
    iconColor: "#0F9D58",
    pinned: true,
  },
  {
    name: "Assignment Writer",
    logo: "assets/tools/assignment-writer.svg",
    category: "Productivity",
    description:
      "A paced writing assistant for handwritten assignments. Paste an assignment, choose how much text to see at once — word, phrase, or sentence — and follow a moving highlight as you write it out by hand at your own speed. Runs entirely in the browser with no uploads.",
    tags: ["Assignments", "Writing", "Productivity", "Study"],
    demo: "/assignment-writer/",
    icon: "A",
    iconColor: "#14B8A6",
    pinned: true,
  },
  {
    name: "PrintGrid",
    logo: "assets/tools/printgrid.svg",
    category: "Productivity",
    description:
      "A smart PDF and image printing tool for fitting multiple pages onto fewer physical sheets with customizable N-up grid layouts, live print preview, page reordering, paper settings, automatic sheet calculation, and PDF export.",
    tags: [
      "React",
      "TypeScript",
      "PDF",
      "Image Tools",
      "N-up Printing",
      "Productivity",
    ],
    demo: "/one-page-print/",
    icon: "≡",
    iconColor: "#3B82F6",
    pinned: true,
    featured: true,
  },
  {
    name: "Todo",
    logo: "assets/tools/todo.svg",
    category: "Productivity",
    description:
      "A modern task management app designed for simplicity and focus, featuring secure authentication, task search, priority-based organization, completion tracking, filtering, and sorting.",
    tags: [
      "React",
      "TypeScript",
      "Supabase",
      "Productivity",
      "Task Management",
    ],
    demo: "https://tools-izjo.vercel.app/inbox",
    icon: "✓",
    iconColor: "#10B981",
    pinned: true,
    featured: true,
  },
  {
    name: "snapshare",
    logo: "assets/tools/snapshare.svg",
    category: "Productivity",
    description:
      "Bundle photos and videos into a self-destructing share link with a password, an expiry timer and one-time view — everything stays in your browser.",
    tags: ["TypeScript", "Express", "Vite", "File Sharing", "Security"],
    demo: "/snapshare/",
    icon: "S",
    iconColor: "#6366F1",
    pinned: true,
    featured: true,
  },
  {
    name: "Age Calculator",
    logo: "assets/tools/age-calculator.svg",
    category: "Productivity",
    description:
      "Calculate your exact age down to the second with a clean, instant interface. Supports multiple birth dates and provides years, months, and days breakdown.",
    tags: ["JavaScript", "Date", "Calculator"],
    demo: "/age-calculator/",
    icon: "A",
    iconColor: "#F97316",
  },
  {
    name: "Form Builder",
    logo: "assets/tools/form-builder.svg",
    category: "Productivity",
    description:
      "A privacy-first bulk document preparation tool for converting, resizing, and compressing photos, signatures, certificates, and PDFs for government and non-government forms. Process multiple files at once, customize requirements for each document, and download everything individually or as a ZIP — entirely in your browser.",
    tags: ["PDF", "Image", "Converter", "Compressor", "Documents"],
    demo: "/formready/",
    icon: "F",
    iconColor: "#0D9488",
    pinned: true,
  },
  {
    name: "Unit Converter",
    logo: "assets/tools/unit-converter.svg",
    category: "Productivity",
    description:
      "Convert between units of length, mass, temperature, and volume instantly. Accurate SI-based conversions with a clean interface.",
    tags: ["JavaScript", "Utilities", "Converter"],
    demo: "/unit-converter/",
    icon: "U",
    iconColor: "#6366F1",
  },

  // Games & Fun
  {
    name: "Number Counting",
    logo: "assets/tools/number-counting.svg",
    category: "Media Tools",
    description:
      "An interactive number counting application for learning and practicing number skills with engaging visual feedback.",
    tags: ["JavaScript", "Educational", "Interactive"],
    demo: "/number-count/",
    icon: "N",
    iconColor: "#F43F5E",
  },

  // Media Tools
  {
    name: "Image Pixel Resizer",
    logo: "assets/tools/image-pixel-resizer.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A privacy-friendly, browser-based image resizing tool that lets users resize images to exact pixel dimensions while maintaining aspect ratio when needed. All processing happens locally in the browser without uploading images to any server.",
    tags: ["JavaScript", "Image Processing", "Resizer"],
    demo: "/image-pixel-resizer/",
    icon: "P",
    iconColor: "#8B5CF6",
    featured: true,
  },
  {
    name: "ID Photo Studio",
    logo: "assets/tools/id-photo-studio.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A browser-based passport photo maker that allows users to create properly sized passport and ID photos, adjust dimensions, crop images, and generate printable photo sheets. All image processing happens locally in the browser without uploading photos to any server.",
    tags: ["JavaScript", "Image Processing", "Passport Photo"],
    demo: "/passport-size-image-maker/",
    icon: "ID",
    iconColor: "#14B8A6",
    featured: true,
  },
  {
    name: "Image Compressor",
    logo: "assets/tools/image-compressor.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A modern, client-side image compression tool that allows users to compress images without uploading them to any server. All processing happens directly in the browser for maximum privacy and security.",
    tags: ["JavaScript", "Image Processing", "Compression"],
    demo: "/image-compressor/",
    icon: "C",
    iconColor: "#F59E0B",
    featured: true,
  },
  {
    name: "Image Converter",
    logo: "assets/tools/image-converter.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A powerful, browser-based image conversion tool that allows users to convert images between multiple formats (PNG, JPG, WebP, AVIF) with customizable quality settings.",
    tags: ["JavaScript", "Image Processing", "Converter"],
    demo: "/image-converter/",
    icon: "⌁",
    iconColor: "#6366F1",
  },
  {
    name: "Image to Text OCR",
    logo: "assets/tools/image-to-text-ocr.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "Convert images containing text into editable text using OCR technology powered by Tesseract.js. Supports drag-and-drop image uploading and a clean, modern UI.",
    tags: ["JavaScript", "OCR", "AI"],
    demo: "/image-to-text/",
    icon: "OCR",
    iconColor: "#0EA5E9",
    pinned: true,
  },
  {
    name: "Image Editor",
    logo: "assets/tools/image-editor.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "Edit images with resize, rotate, crop, filters, and text overlays. Built with HTML, CSS, and JavaScript using the Canvas API and Cropper.js.",
    tags: ["JavaScript", "Image Processing", "Editing"],
    demo: "/image-editor/",
    icon: "E",
    iconColor: "#EC4899",
  },
  {
    name: "YouTube Thumbnail Downloader",
    logo: "assets/tools/youtube-thumbnail-downloader.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A powerful, client-side YouTube thumbnail downloader that allows users to extract and download thumbnails from any YouTube video in multiple resolutions without requiring any server-side processing.",
    tags: ["JavaScript", "YouTube API", "Downloader"],
    demo: "/thumbnail-downloader/",
    icon: "▶",
    iconColor: "#F97316",
  },
  {
    name: "Background Remover",
    logo: "assets/tools/background-remover.svg",
    category: "Media Tools",
    site: "image-tools",
    description:
      "A browser-based image background removal tool that instantly removes the background from any image with AI-powered precision. No uploads required — all processing happens locally.",
    tags: ["JavaScript", "Image Processing", "AI"],
    demo: "/bg-remove/",
    icon: "⊗",
    iconColor: "#10B981",
  },

  // AI & Chatbots
  {
    name: "AI ChatBot",
    logo: "assets/tools/ai-chatbot.svg",
    category: "AI & Chatbots",
    description:
      "A modern web application for chatting with various AI models using the OpenRouter.ai API. The app allows users to select from multiple AI models and maintains chat history for each model.",
    tags: ["Python", "AI", "NLP"],
    demo: "/ai-chatbot/",
    icon: "AI",
    iconColor: "#8B5CF6",
    featured: true,
    pinned: true,
  },
  {
    name: "Global Chat",
    logo: "assets/tools/global-chat.svg",
    category: "AI & Chatbots",
    description:
      "Real-time chat with a global room and private rooms. Sign in, reply, react, edit, and delete messages, with presence and typing indicators.",
    tags: ["JavaScript", "Firebase", "Realtime"],
    demo: "/global-chatbot/",
    icon: "G",
    iconColor: "#14B8A6",
  },

  // Finance & Business
  {
    name: "Dairy Management",
    logo: "assets/tools/dairy-management.svg",
    category: "Finance & Business",
    description:
      "Calculate milk delivery accounts, track schedules, account for missed deliveries, and generate reports for specific date ranges.",
    tags: ["JavaScript", "Agriculture", "Finance"],
    demo: "/dairy-management/",
    icon: "D",
    iconColor: "#F59E0B",
  },
  {
    name: "Work Hours",
    logo: "assets/tools/work-hours.svg",
    category: "Finance & Business",
    description:
      "Track work hours, manage productivity, analyze work patterns, and monitor earnings with a clean, responsive interface.",
    tags: ["JavaScript", "Productivity", "Time Tracking"],
    demo: "/work-hour/",
    icon: "W",
    iconColor: "#3B82F6",
  },
  {
    name: "MyFinance",
    logo: "assets/tools/myfinance.svg",
    category: "Finance & Business",
    description:
      "A private, local-first personal finance tracker for managing expenses, income, budgets, savings goals, debts, and loans. Your financial data stays on your device.",
    tags: ["React", "TypeScript", "Finance", "Budgeting", "Privacy"],
    demo: "https://myfinance-seven-snowy.vercel.app/",
    icon: "₹",
    iconColor: "#155A4D",
    featured: true,
    pinned: true,
  },
  {
    name: "Android Apps",
    logo: "assets/tools/android-apps.svg",
    category: "Android Apps",
    description:
      "A catalogue of Android apps from ElseAI, with app details, release information, and APK downloads.",
    tags: ["Android", "APK", "Apps"],
    demo: "/android-apps/",
    icon: "A",
    iconColor: "#3B82F6",
    pinned: true,
    featured: true,
  },
  {
    name: "Single Counter",
    logo: "assets/tools/single-counter.svg",
    category: "Productivity",
    description:
      "A minimal, distraction-free counter with preset quick-add amounts, live count history, and persistent localStorage — great for tallying reps, stock, or any repeated count.",
    tags: ["JavaScript", "Counter", "Utilities"],
    demo: "/count/",
    icon: "+1",
    iconColor: "#F43F5E",
  },
  {
    name: "SB Studio",
    logo: "assets/tools/sb-studio.svg",
    category: "AI & Chatbots",
    description:
      "A professional, self-hosted YouTube SEO toolkit for the Smart Bihar Study channel — AI-generated titles, tags, hashtags, descriptions, video idea generation, and 28-day video performance analysis.",
    tags: ["Node.js", "Express", "AI", "YouTube", "SEO"],
    demo: "https://sb-studio-lime.vercel.app/",
    repo: "https://github.com/aloksystems/sb-studio",
    icon: "🎬",
    iconColor: "#8B5CF6",
    featured: true,
  },
  {
    name: "Habit Tracker",
    logo: "assets/tools/habit-tracker.svg",
    category: "Productivity",
    description:
      "A modern habit tracking app with streak tracking, stats, and charts to build and maintain daily routines. Built with Next.js and Firebase, with an Android app via Capacitor.",
    tags: ["Next.js", "Firebase", "TypeScript", "Habits", "Charts"],
    demo: "https://habbit-tracker-lilac-gamma.vercel.app/",
    repo: "https://github.com/aloksystems/habbit-tracker",
    icon: "✓",
    iconColor: "#10B981",
    featured: true,
  },
];

// Local folders have no automatic directory index when opened without HTTP.
if (typeof document !== "undefined" && document.currentScript?.src) {
  const root = new URL("./", document.currentScript.src);
  for (const project of projectsData) {
    if (!project.demo?.startsWith("/")) continue;
    const path = project.demo.slice(1);
    project.demo = root.protocol === "file:"
      ? new URL(path + "index.html", root).href
      : root.pathname + path;
  }
}

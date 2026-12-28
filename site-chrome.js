/* ============================================================
   ElseAI Tools — Shared Site Chrome (header + footer)
   ------------------------------------------------------------
   Injects one canonical header + footer into every tool subpage
   so they match the main site (https://elseai.in/).

   Usage (in each tool's <head>):
     <link rel="stylesheet" href="../site-chrome.css">
     <script src="../site-chrome.js" defer></script>

   Behaviour:
   - Keeps the homepage footer and attaches its live directory search.
   - Removes any legacy site header/footer the tool shipped with
     (elements marked [data-ec-legacy] or the old .global-shell /
     .global-tool-footer / .site-header / .site-footer chrome),
     but PRESERVES in-app headers (app toolbars, modals, drawers)
     by only removing elements that look like site chrome.
   - Adds the shared header at the top of <body> and the shared
     footer at the bottom.
   - Theme toggle syncs with localStorage "tools-theme".
   - Search box redirects to the main site with ?q=.
   ============================================================ */
(function () {
  "use strict";

  // Resolve from this script so Windows file previews stay inside the project.
  var siteRoot = new URL(document.currentScript.dataset.siteRoot || "./", document.currentScript.src);
  var filePreview = siteRoot.protocol === "file:";
  var MAIN_SITE = filePreview ? new URL("index.html", siteRoot).href :
    (location.origin === siteRoot.origin ? siteRoot.pathname : siteRoot.href);
  var THEME_KEY = "tools-theme";

  function isHomepage() {
    if (location.origin !== siteRoot.origin) return false;
    return location.pathname === siteRoot.pathname ||
      location.pathname === siteRoot.pathname + "index.html";
  }

  function resolveSibling(file) {
    return new URL(file, siteRoot).href;
  }

  function fixPreviewLinks() {
    if (!filePreview) return;
    document.querySelectorAll('a[href$="/"]').forEach(function (link) {
      if (link.protocol === "file:") link.href = new URL("index.html", link.href).href;
    });
  }

  function ensureStylesheet() {
    if (document.querySelector('link[data-ec-chrome],link[href$="site-chrome.css"]')) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = resolveSibling("site-chrome.css");
    link.setAttribute("data-ec-chrome", "");
    document.head.appendChild(link);
  }

  function ensureAhrefsAnalytics() {
    if (document.querySelector('script[src="https://analytics.ahrefs.com/analytics.js"][data-key="4Eo2E4lkhPMinherh9Ktkg"]')) return;
    var script = document.createElement("script");
    script.src = "https://analytics.ahrefs.com/analytics.js";
    script.async = true;
    script.dataset.key = "4Eo2E4lkhPMinherh9Ktkg";
    document.head.appendChild(script);
  }

  function ensureAfterHoursWidget() {
    var script = document.querySelector('script[src="https://afterhours.vynorix.in/widget.js"][data-widget-key="wk_0de6cb16046bd6bae4781f1b"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://afterhours.vynorix.in/widget.js";
      script.async = true;
      script.dataset.widgetKey = "wk_0de6cb16046bd6bae4781f1b";
      document.body.appendChild(script);
    }

    function positionWidget() {
      document.querySelectorAll('body > div[style*="position:fixed"][style*="z-index:2147483000"]').forEach(function (host) {
        host.style.position = "fixed";
        host.style.left = "auto";
        host.style.top = "auto";
        host.style.right = "24px";
        host.style.bottom = "24px";
      });
    }

    positionWidget();
    if (window.MutationObserver && !window.__elseaiWidgetPositionObserver) {
      window.__elseaiWidgetPositionObserver = new MutationObserver(positionWidget);
      window.__elseaiWidgetPositionObserver.observe(document.body, { childList: true, subtree: false });
    }
  }

  function applyStoredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        document.documentElement.setAttribute("data-theme", saved);
      } else if (!document.documentElement.hasAttribute("data-theme")) {
        document.documentElement.setAttribute(
          "data-theme",
          window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
        );
      }
    } catch (e) {}
  }

  function toggleTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    syncAppTheme(next);
  }

  // Keep any in-app dark-mode toggle in sync with the shared header.
  function syncAppTheme(next) {
    var checkbox = document.querySelector("#dark-mode-toggle, [data-dark-mode-toggle]");
    if (checkbox) {
      var shouldBeDark = next === "dark";
      if (checkbox.checked !== shouldBeDark) {
        checkbox.checked = shouldBeDark;
        checkbox.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }

  function isSiteChrome(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute("data-ec-legacy")) return true;
    var cls = el.className || "";
    if (typeof cls !== "string") return false;
    // Old shared chrome + main-site chrome classes.
    return /(^|\s)(global-shell|global-tool-footer|site-header|site-footer)(\s|$)/.test(cls);
  }

  function removeLegacyChrome() {
    // Remove old injected shells / footers and main-site header/footer
    // that a tool may have copied. Never touch in-app headers.
    var candidates = document.querySelectorAll(
      "body > .global-shell, body > .global-tool-footer, body > .site-header, body > .site-footer, [data-ec-legacy]"
    );
    candidates.forEach(function (el) {
      if (isSiteChrome(el)) el.remove();
    });
    // Also remove a legacy <header class="site-header"> anywhere at body level.
    document.querySelectorAll("body > header.site-header, body > footer.site-footer").forEach(function (el) {
      el.remove();
    });
  }

  function isImageToolsSite() {
    try {
      var path = window.location.pathname || "/";
      return /(^|\/)image-tools(\/|$)/i.test(path);
    } catch (e) {
      return false;
    }
  }

  function buildHeader() {
    if (!document.querySelector('link[rel="icon"]')) {
      const favicon = document.createElement("link");
      favicon.rel = "icon";
      favicon.href = resolveSibling("assets/logo/favicon-64.png");
      document.head.appendChild(favicon);
    }

    var header = document.createElement("header");
    header.className = "ec-header";
    header.setAttribute("data-ec-header", "");
    var onImageTools = isImageToolsSite();
    var onPdfTools = location.pathname.startsWith(siteRoot.pathname + "pdf-tools/");
    if (isHomepage()) header.id = "home";
    header.innerHTML =
      '<div class="ec-container ec-header-inner">' +
        '<a class="ec-brand" href="' + MAIN_SITE + '" aria-label="ElseAI Tools — home">' +
          '<span class="ec-brand-mark" aria-hidden="true"></span>' +
          '<span class="ec-brand-text">' +
            '<span class="ec-brand--top">ElseAI</span>' +
            '<span class="ec-brand--bottom">Tools</span>' +
          '</span>' +
        '</a>' +
        '<nav class="ec-nav" aria-label="Primary">' +
          '<a class="ec-nav-link" href="' + MAIN_SITE + "#tools" + '">All tools</a>' +
          '<a class="ec-nav-link" href="' + resolveSibling("image-tools/") + '" target="_blank" rel="noopener"' + (onImageTools ? ' aria-current="page"' : '') + '>Image tools</a>' +
          '<a class="ec-nav-link" href="' + resolveSibling("pdf-tools/") + '" target="_blank" rel="noopener"' + (onPdfTools ? ' aria-current="page"' : '') + '>PDF tools</a>' +
          '<a class="ec-nav-link" href="' + MAIN_SITE + "#feedback" + '">Feedback</a>' +
        '</nav>' +
        '<div class="ec-header-actions">' +
          '<div class="ec-search">' +
            '<svg class="ec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg>' +
            '<input type="search" placeholder="Search tools..." autocomplete="off" spellcheck="false" aria-label="Search tools" />' +
            '<kbd class="ec-kbd" aria-hidden="true">Ctrl K</kbd>' +
          '</div>' +
          '<button class="ec-icon-btn ec-theme-toggle" type="button" aria-label="Toggle color theme">' +
            '<svg class="ec-icon ec-theme-icon ec-theme-icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>' +
            '<svg class="ec-icon ec-theme-icon ec-theme-icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>' +
          '</button>' +
          '<button class="ec-icon-btn ec-search-toggle" type="button" aria-label="Search tools" aria-expanded="false">' +
            '<svg class="ec-icon ec-search-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path></svg>' +
            '<svg class="ec-icon ec-search-toggle-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>' +
          '</button>' +
          '<button class="ec-icon-btn ec-menu-toggle" type="button" aria-label="Toggle menu" aria-expanded="false">' +
            '<svg class="ec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h16"></path><path d="M4 6h16"></path><path d="M4 18h16"></path></svg>' +
          '</button>' +
        '</div>' +
      '</div>';
    return header;
  }

  function buildFooter() {
    var footer = document.createElement("footer");
    footer.className = "ec-footer";
    footer.setAttribute("data-ec-footer", "");
    footer.innerHTML =
      '<div class="ec-container ec-footer-inner">' +
        '<div class="ec-footer-left">' +
          '<p class="ec-footer-line">Built with <span class="ec-footer-heart" aria-label="love">\u2665</span> by <strong>ElseAI</strong></p>' +
          '<span class="ec-footer-divider" aria-hidden="true"></span>' +
          '<p class="ec-footer-tagline">Free tools for a better, more productive web.</p>' +
        '</div>' +
        '<div class="ec-footer-right">' +
          '<a class="ec-footer-social" href="https://www.instagram.com/elseaiofficial" target="_blank" rel="noopener noreferrer" aria-label="ElseAI on Instagram (@elseaiofficial)">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
              '<rect x="2" y="2" width="20" height="20" rx="5.5"></rect>' +
              '<circle cx="12" cy="12" r="4.2"></circle>' +
              '<circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none"></circle>' +
            '</svg>' +
            '<span>@elseaiofficial</span>' +
          '</a>' +
          '<p class="ec-policies"><a href="' + resolveSibling("all-tools.html") + '">All tools</a> <a href="' + resolveSibling("privacy/") + '">Privacy</a> <a href="' + resolveSibling("terms/") + '">Terms</a></p>' +
          '<p class="ec-footer-copy">\u00A9 ' + new Date().getFullYear() + ' ElseAI Tools. All rights reserved.</p>' +
        '</div>' +
      '</div>';
    return footer;
  }

  function buildRelatedTools() {
    var path = location.pathname.toLowerCase();
    var groups = [
      {
        match: /\/pdf-tools\//,
        links: [
          ["pdf-tools/Merge-PDF/", "Merge PDFs"],
          ["pdf-tools/Pdf-Size-Reducer/", "Compress PDF"],
          ["pdf-tools/Split-PDF/", "Split PDF"],
          ["pdf-tools/PDF-to-JPG/", "PDF to Images"],
          ["pdf-tools/Crop-PDF/", "Crop PDF"],
          ["pdf-tools/Protect-PDF/", "Protect PDF"]
        ]
      },
      {
        match: /\/(image-tools|image-studio|image-compressor|image-converter|image-editor|image-pixel-resizer|image-to-text)\//,
        links: [
          ["image-compressor/", "Image Compressor"],
          ["image-converter/", "Image Converter"],
          ["image-pixel-resizer/", "Image Pixel Resizer"],
          ["image-editor/", "Image Editor"],
          ["image-to-text/", "Image to Text"],
          ["image-studio/batch-crop.html", "Batch Crop to Ratio"]
        ]
      },
      {
        match: /\/(utilities|unit-converter|age-calculator|work-hour|count|number-count)\//,
        links: [
          ["unit-converter/", "Unit Converter"],
          ["age-calculator/", "Age Calculator"],
          ["work-hour/", "Work Hours Calculator"],
          ["utilities/bmi-calculator.html", "BMI Calculator"],
          ["count/", "Word Counter"],
          ["number-count/", "Number Counter"]
        ]
      },
      {
        match: /\/(tempmail|privacy-tools)\//,
        links: [
          ["tempmail/", "Temporary Email"],
          ["privacy-tools/", "Privacy Tools"],
          ["privacy-tools/password-generator.html", "Password Generator"],
          ["privacy-tools/file-hash.html", "File Hash"],
          ["privacy-tools/exif-remover.html", "EXIF Remover"],
          ["text-tools/", "Text Tools"]
        ]
      },
      {
        match: /\/(developer|text-tools)\//,
        links: [
          ["developer/json-formatter.html", "JSON Formatter"],
          ["developer/markdown-table.html", "Markdown Table Generator"],
          ["developer/url-encoder.html", "URL Encoder"],
          ["text-tools/", "Text Tools"],
          ["developer/html-formatter.html", "HTML Formatter"],
          ["privacy-tools/text-redactor.html", "Text Redactor"]
        ]
      },
      {
        match: /\/social-tools\//,
        links: [
          ["social-tools/hashtag-formatter.html", "Hashtag Formatter"],
          ["social-tools/caption-formatter.html", "Caption Formatter"],
          ["social-tools/thread-splitter.html", "Thread Splitter"],
          ["social-tools/social-character-counter.html", "Social Character Counter"],
          ["social-tools/youtube-thumbnail-image.html", "YouTube Thumbnail Maker"],
          ["thumbnail-downloader/", "YouTube Thumbnail Downloader"]
        ]
      }
    ];
    var fallback = [
      ["qr-generator/", "QR Code Generator"],
      ["image-compressor/", "Image Compressor"],
      ["pdf-tools/Merge-PDF/", "Merge PDFs"],
      ["age-calculator/", "Age Calculator"],
      ["unit-converter/", "Unit Converter"],
      ["tempmail/", "Temporary Email"]
    ];
    var group = groups.find(function (item) { return item.match.test(path); });
    var links = (group ? group.links : fallback).filter(function (item) {
      return new URL(item[0], siteRoot).pathname.toLowerCase() !== path;
    }).slice(0, 6);
    if (!links.length) return null;

    var section = document.createElement("section");
    section.className = "ec-related";
    section.setAttribute("aria-labelledby", "ec-related-title");
    var container = document.createElement("div");
    container.className = "ec-container";
    var heading = document.createElement("h2");
    heading.id = "ec-related-title";
    heading.textContent = "Related tools";
    var nav = document.createElement("nav");
    nav.className = "ec-related-links";
    nav.setAttribute("aria-label", "Related tools");
    links.forEach(function (item) {
      var link = document.createElement("a");
      link.href = resolveSibling(item[0]);
      link.textContent = item[1];
      nav.appendChild(link);
    });
    container.append(heading, nav);
    section.appendChild(container);
    return section;
  }

  function decorateTool(link) {
    link.target = "_blank";
    link.rel = "noopener";
    const key = link.getAttribute("href").toLowerCase();

    if (!link.querySelector("strong")) {
      const title = document.createElement("strong");
      title.textContent = link.textContent.replace(/[\u2197\u2192]/g, "").trim();
      link.replaceChildren(title);
    }
    link.prepend(toolIcon(key));
  }
  let visibleIcons = 0;
  function toolIcon(key) {
    const directory = key.match(/\/([a-z0-9-]+)\/index\.html$/i);
    const slug = directory ? directory[1] : key.toLowerCase().split(/[\/#]/).pop().replace(/\.html$/, "");
    const icon = document.createElement("img");
    icon.className = "directory-icon";
    icon.alt = "";
    icon.width = icon.height = 44;
    icon.loading = visibleIcons++ < 8 ? "eager" : "lazy";
    icon.decoding = "async";
    icon.src = resolveSibling((directory ? "assets/tools/" : "assets/actions/") + slug + ".svg");
    return icon;
  }
  window.ElseAIToolCard = decorateTool;
  window.ElseAIToolIcon = toolIcon;

  function prepareWorkspace(main) {
    const intro = main.querySelector(":scope > .intro");
    if (!intro) return;
    const id = main.dataset.tool;
    if (id) {
      const icon = toolIcon(id);
      icon.className = "workspace-icon";
      icon.width = icon.height = 54;
      intro.prepend(icon);
      return;
    }
    const search = main.querySelector("#findTool");
    const sections = [...main.querySelectorAll(":scope > section")];
    if (!search || sections.length < 2) return;
    const nav = document.createElement("nav");
    nav.className = "section-jumps";
    nav.setAttribute("aria-label", "Jump to a tool group");
    sections.forEach((section, index) => {
      const heading = section.querySelector("h2");
      if (!heading) return;
      if (!section.id) section.id = "group-" + (index + 1);
      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = heading.textContent;
      nav.append(link);
    });
    search.after(nav);
    search.addEventListener("input", () => { nav.hidden = Boolean(search.value.trim()); });
  }

  function adoptToolSearch(header) {
    var toolInput = document.querySelector("#imageToolSearch, #searchInput");
    if (!toolInput) return false;
    var slot = header.querySelector(".ec-search");
    if (!slot) return false;

    var oldInput = slot.querySelector("input");
    if (oldInput) oldInput.remove();

    var imageSearch = toolInput.closest(".image-search");
    if (imageSearch) imageSearch.style.display = "none";
    toolInput.classList.add("ec-search-input");
    toolInput.setAttribute("placeholder", "Search tools...");
    slot.appendChild(toolInput);

    // Keep the tool's own dropdown anchored under the shared search box.
    var dropdown = document.getElementById("searchDropdown");
    if (dropdown) {
      dropdown.classList.add("ec-search-dropdown");
      slot.appendChild(dropdown);
    }
    var wrapper = document.getElementById("searchWrapper");
    if (wrapper) wrapper.remove();
    return true;
  }

  function wireHeader(header) {
    var themeBtn = header.querySelector(".ec-theme-toggle");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

    var menuBtn = header.querySelector(".ec-menu-toggle");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = header.classList.toggle("is-menu-open");
        menuBtn.setAttribute("aria-expanded", String(open));
        header.classList.remove("is-search-open");
        searchToggle.setAttribute("aria-expanded", "false");
      });
    }

    var searchToggle = header.querySelector(".ec-search-toggle");
    if (searchToggle) {
      searchToggle.addEventListener("click", function () {
        var open = header.classList.toggle("is-search-open");
        searchToggle.setAttribute("aria-expanded", String(open));
        header.classList.remove("is-menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
        if (open) {
          var input = header.querySelector(".ec-search input");
          if (input) input.focus();
        }
      });
    }

    var input = header.querySelector(".ec-search input");
    if (input && !header.hasAttribute("data-ec-tool-search")) {
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          var q = input.value.trim();
          if (q) window.location.href = MAIN_SITE + "?q=" + encodeURIComponent(q);
        }
      });
    }

    // Hide the Ctrl+K hint as soon as the user starts typing so it never
    // overlaps the native search clear (x) button.
    var kbd = header.querySelector(".ec-kbd");
    if (input && kbd) {
      var syncKbd = function () {
        kbd.classList.toggle("is-hidden", input.value.length > 0);
      };
      input.addEventListener("input", syncKbd);
      input.addEventListener("change", syncKbd);
      input.addEventListener("search", syncKbd);
      syncKbd();
    }

    // Ctrl/Cmd + K focuses the search box.
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (input && !input.offsetParent && searchToggle) searchToggle.click();
        if (input) input.focus();
      }
    });
    header.querySelector(".ec-nav").addEventListener("click", function () {
      header.classList.remove("is-menu-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  }

  function inject() {
    if (!document.body) return;

    if (document.querySelector("[data-ec-header]")) return;

    ensureStylesheet();
    ensureAhrefsAnalytics();
    ensureAfterHoursWidget();
    applyStoredTheme();
    if (!isHomepage()) removeLegacyChrome();

    var header = buildHeader();

    var first = document.body.firstElementChild;
    if (first && (first.classList.contains("skip-link") || first.classList.contains("ff-skip"))) {
      document.body.insertBefore(header, first.nextSibling);
    } else {
      document.body.insertBefore(header, first);
    }
    if (!isHomepage()) {
      var relatedTools = buildRelatedTools();
      if (relatedTools) document.body.appendChild(relatedTools);
      document.body.appendChild(buildFooter());
    }

    if (isHomepage()) {
      header.querySelector(".ec-search input").id = "search-input";
      header.setAttribute("data-ec-tool-search", "");
    } else if (adoptToolSearch(header)) header.setAttribute("data-ec-tool-search", "");

    const workspace = document.querySelector("main[data-tool]");
    if (workspace) {
      prepareWorkspace(workspace);
      workspace.querySelectorAll("a.tile").forEach(decorateTool);
    }
    fixPreviewLinks();
    wireHeader(header);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject, { once: true });
  } else {
    inject();
  }
})();

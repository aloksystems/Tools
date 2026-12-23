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
  var siteRoot = new URL("./", document.currentScript.src);
  var filePreview = siteRoot.protocol === "file:";
  var MAIN_SITE = filePreview ? new URL("index.html", siteRoot).href : siteRoot.pathname;
  var THEME_KEY = "tools-theme";

  function isHomepage() {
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
    const favicon = document.querySelector('link[rel="icon"]') || document.createElement("link");
    favicon.rel = "icon";
    favicon.type = "image/svg+xml";
    favicon.href = resolveSibling("favicon.svg");
    if (!favicon.isConnected) document.head.appendChild(favicon);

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
          '<p class="ec-footer-copy">\u00A9 ' + new Date().getFullYear() + ' ElseAI Tools. All rights reserved.</p>' +
        '</div>' +
      '</div>';
    return footer;
  }

  // Some tools (pdf-tools) ship their own live-filter search box. Instead of
  // dropping that functionality, move the existing input into the shared
  // header so the chrome looks identical while the tool keeps filtering.
  // Use the same symbols in collection grids and related-tool links.
  const symbols = [
    [/valid|check|verify/, "M4 12l5 5L20 6", "teal"],
    [/search|find|inspect|analy|extract/, "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6", "blue"],
    [/sort|order|arrange/, "M3 5h18M3 10h14M3 15h10M3 20h6", "blue"],
    [/minif|compress|resize/, "M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6", "teal"],
    [/diff|compare|duplicate/, "M3 4h12v12H3zM9 16v4h12V8h-6", "rose"],
    [/number|count|hashtag/, "M10 3L6 21M18 3l-4 18M4 9h17M3 15h17", "blue"],
    [/path|tree|flatten/, "M4 3v14h6M4 8h6m0-3h10v6H10zM10 14h10v6H10z", "teal"],
    [/json|brace/, "M9 3Q6 3 6 7v2q0 3-3 3 3 0 3 3v2q0 4 3 4M15 3q3 0 3 4v2q0 3 3 3-3 0-3 3v2q0 4-3 4", "violet"],
    [/csv|tsv|table|sheet|column|sql/, "M3 4h18v16H3zM3 10h18M3 15h18M10 10v10", "teal"],
    [/audio|sound|wav|mp3|voice|volume/, "M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4", "violet"],
    [/video|gif|clip|movie/, "M3 5h18v14H3zM10 9l5 3-5 3z", "rose"],
    [/lock|password|key|encrypt|decrypt|pin|privacy/, "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3", "teal"],
    [/color|gradient|palette|hex/, "M12 3C9 8 5 11 5 15a7 7 0 0 0 14 0c0-4-4-7-7-12zM9 15q0 2 2 3", "rose"],
    [/image|photo|png|jpg|webp|pixel|svg|crop|blur/, "M3 4h18v16H3zM3 17l5-5 4 4 4-6 5 6M10 8H8", "blue"],
    [/date|day|month|year|age-/, "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 15h3", "rose"],
    [/time|clock|duration|hour/, "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2", "blue"],
    [/calcul|percent|rate|profit|loan|tax|salary|interest|price/, "M5 3h14v18H5zM8 7h8M9 12h1m4 0h1m-6 5h1m4 0h1", "teal"],
    [/url|link|utm/, "M10 14l4-4M8 10l-3 3a4 4 0 0 0 6 6l3-3M16 14l3-3a4 4 0 0 0-6-6l-3 3", "blue"],
    [/case|text|word|line|font|caption|letter|space|character/, "M3 7V4h18v3m-9-3v16m-4 0h8", "violet"],
    [/code|git|dev|regex|html|css|binary|base|xml/, "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16", "blue"],
    [/./, "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4", "amber"]
  ];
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
  function toolIcon(key) {
    const [, path, tone] = symbols.find(([test]) => test.test(key.toLowerCase()));
    const icon = document.createElement("i");
    icon.className = "directory-icon " + tone;
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
    return icon;
  }
  window.ElseAIToolCard = decorateTool;
  window.ElseAIToolIcon = toolIcon;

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
    applyStoredTheme();
    if (!isHomepage()) removeLegacyChrome();

    var header = buildHeader();
    var footer = buildFooter();

    var first = document.body.firstElementChild;
    if (first && (first.classList.contains("skip-link") || first.classList.contains("ff-skip"))) {
      document.body.insertBefore(header, first.nextSibling);
    } else {
      document.body.insertBefore(header, first);
    }
    if (!isHomepage()) document.body.appendChild(footer);

    if (isHomepage()) {
      header.querySelector(".ec-search input").id = "search-input";
      header.setAttribute("data-ec-tool-search", "");
    } else if (adoptToolSearch(header)) header.setAttribute("data-ec-tool-search", "");

    document.querySelectorAll("main[data-tool] a.tile").forEach(decorateTool);
    fixPreviewLinks();
    wireHeader(header);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject, { once: true });
  } else {
    inject();
  }
})();

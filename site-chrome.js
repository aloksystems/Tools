/* ============================================================
   ElseAI Tools — Shared Site Chrome (header + footer)
   ------------------------------------------------------------
   Injects one canonical header + footer into every tool subpage
   so they match the main site (https://elseai.in/).

   Usage (in each tool's <head>):
     <link rel="stylesheet" href="../site-chrome.css">
     <script src="../site-chrome.js" defer></script>

   Behaviour:
   - Skips the homepage (elseai.in root).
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

  var MAIN_SITE = "https://elseai.in/";
  var THEME_KEY = "tools-theme";

  function isHomepage() {
    try {
      var path = window.location.pathname || "/";
      var parts = path.split("/").filter(function (s) { return s.length > 0; });
      if (parts.length === 0) return true;
      if (parts.length === 1 && parts[0].toLowerCase() === "index.html") return true;
      return false;
    } catch (e) {
      return false;
    }
  }

  function resolveSibling(file) {
    var script = document.currentScript;
    if (!script) script = document.querySelector('script[src$="/site-chrome.js"], script[src="site-chrome.js"]');
    if (script && script.src) return new URL(file, script.src).href;
    return file;
  }

  function ensureStylesheet() {
    if (document.querySelector('link[data-ec-chrome]')) return;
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
    var header = document.createElement("header");
    header.className = "ec-header";
    header.setAttribute("data-ec-header", "");
    var onImageTools = isImageToolsSite();
    var imageToolsHref = onImageTools ? "./" : MAIN_SITE + "image-tools/";
    var imageToolsAttrs = onImageTools ? ' aria-current="page"' : "";
    header.innerHTML =
      '<div class="ec-container ec-header-inner">' +
        '<a class="ec-brand" href="' + MAIN_SITE + '" aria-label="ElseAI Tools — home">' +
          '<span class="ec-brand-mark" aria-hidden="true">' +
          '<svg viewBox="0 0 64 64" width="100%" height="100%" focusable="false">' +
            '<g fill="currentColor">' +
              '<rect x="17" y="17" width="30" height="7" rx="3.5"></rect>' +
              '<rect x="17" y="28.5" width="21" height="7" rx="3.5"></rect>' +
              '<rect x="17" y="40" width="30" height="7" rx="3.5"></rect>' +
            '</g>' +
            '<circle cx="45.5" cy="32" r="4.5" fill="currentColor"></circle>' +
          '</svg>' +
        '</span>' +
          '<span class="ec-brand-text">' +
            '<span class="ec-brand--top">ElseAI</span>' +
            '<span class="ec-brand--bottom">Tools</span>' +
          '</span>' +
        '</a>' +
        '<nav class="ec-nav" aria-label="Primary">' +
          '<a class="ec-nav-link" href="' + MAIN_SITE + '">Home</a>' +
          '<a class="ec-nav-link" href="' + MAIN_SITE + '#tools">All Tools</a>' +
          '<a class="ec-nav-link" href="' + MAIN_SITE + '#about">About</a>' +
        '</nav>' +
        '<div class="ec-site-links" aria-label="ElseAI websites">' +
          '<a class="ec-site-link" href="https://pdf-tools.elseai.in/" target="_blank" rel="noopener noreferrer">' +
            '<svg class="ec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><path d="M14 2v6h6"></path></svg>' +
            '<span>PDF Tools</span>' +
          '</a>' +
          '<a class="ec-site-link' + (onImageTools ? ' is-active' : '') + '" href="' + imageToolsHref + '"' + imageToolsAttrs + '>' +
            '<svg class="ec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="m21 15-5-5L5 21"></path></svg>' +
            '<span>Image Tools</span>' +
          '</a>' +
        '</div>' +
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
  function adoptToolSearch(header) {
    var toolInput = document.getElementById("searchInput");
    if (!toolInput) return false;
    var slot = header.querySelector(".ec-search");
    if (!slot) return false;

    var oldInput = slot.querySelector("input");
    if (oldInput) oldInput.remove();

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
    if (wrapper) wrapper.classList.add("ec-search-adopted");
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
      });
    }

    var searchToggle = header.querySelector(".ec-search-toggle");
    if (searchToggle) {
      searchToggle.addEventListener("click", function () {
        var open = header.classList.toggle("is-search-open");
        searchToggle.setAttribute("aria-expanded", String(open));
        header.classList.remove("is-menu-open");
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
        if (input) input.focus();
      }
    });
  }

  function inject() {
    if (!document.body) return;
    if (isHomepage()) return;
    if (document.querySelector("[data-ec-header]")) return;

    ensureStylesheet();
    applyStoredTheme();
    removeLegacyChrome();

    var header = buildHeader();
    var footer = buildFooter();

    var first = document.body.firstElementChild;
    if (first && (first.classList.contains("skip-link") || first.classList.contains("ff-skip"))) {
      document.body.insertBefore(header, first.nextSibling);
    } else {
      document.body.insertBefore(header, first);
    }
    document.body.appendChild(footer);

    if (adoptToolSearch(header)) header.setAttribute("data-ec-tool-search", "");

    wireHeader(header);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inject, { once: true });
  } else {
    inject();
  }
})();

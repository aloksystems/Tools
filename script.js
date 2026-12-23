/* ============================================================
   ElseAI Tools — Application
   ============================================================ */

/* ---------- Category icon set (inline SVGs, stroke style) ---------- */
const CATEGORY_ICONS = {
  ...Object.fromEntries(Object.entries({
    "Data & File Tools": "data-tools", "Design Tools": "design-tools",
    "Desktop App": "universal-converter", "Android Apps": "android-apps"
  }).map(([name, slug]) => [name, `<img class="icon" width="18" height="18" alt="" src="assets/tools/${slug}.svg">`])),
  all: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
  "Developer Tools":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>',
  Productivity:
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  "Media Tools":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  "AI & Chatbots":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>',
  "Finance & Business":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  "Writing Tools":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/></svg>',
  "Games & Fun":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
  "Document Tools":
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
};

/* Every category that exists in the data gets a tab, so no tool is left without
   a category in the filter bar. The order here controls the display order. */
const CATEGORY_ORDER = [
  "Developer Tools",
  "Productivity",
  "Media Tools",
  "AI & Chatbots",
  "Finance & Business",
];

const DEFAULT_ICON_COLORS = [
  "#7c3aed",
  "#0ea5e9",
  "#0d9488",
  "#f59e0b",
  "#ec4899",
  "#3b82f6",
  "#ef4444",
  "#10b981",
];

/* ---------- Helpers ---------- */
function normalize(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function slugify(category) {
  return category.toLowerCase().replace(/\s+/g, "-").replace(/&/g, "and");
}

function colorFor(str) {
  if (!str) return DEFAULT_ICON_COLORS[2];
  let sum = 0;
  for (let i = 0; i < str.length; i++) sum += str.charCodeAt(i);
  return DEFAULT_ICON_COLORS[sum % DEFAULT_ICON_COLORS.length];
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PROCESSING_LABELS = {
  "background-remover": "Online or desktop",
  "ai-chatbot": "AI providers",
  snapshare: "Uploads files",
  tempmail: "Email provider",
  "global-chat": "Online chat",
  myfinance: "Cloud storage",
  "habit-tracker": "Firebase sync",
  todo: "Online account",
  formforge: "Google services",
  "sb-studio": "Online AI",
  "text-tools": "Local text processing",
};

/* ---------- Application ---------- */
class ToolsApp {
  constructor() {
    this.projects =
      typeof projectsData !== "undefined" && Array.isArray(projectsData)
        ? projectsData.slice()
        : [];
    const textTools = this.projects.find(p => p.id === "text-tools");
    if (textTools) textTools.summaries = textDescriptions;
    const android = this.projects.find(p => p.id === "android-apps");
    if (android && window.ALOK_APPS?.length) {
      const entries = field => Object.fromEntries(window.ALOK_APPS.map(app => [app.slug, field(app)]));
      Object.assign(android, {
        actions: entries(app => app.name),
        summaries: entries(app => app.shortDescription),
        paths: entries(app => "apps/" + app.slug + ".html"),
        icons: entries(app => "./android-apps/" + app.icon.replace(/^\//, "")),
      });
    }
    this.filter = "all";
    this.search = "";
    this.init();
  }

  init() {
    this.cacheDom();
    const mobile = matchMedia("(max-width: 860px)");
    if (!mobile.matches || location.hash.startsWith("#filter=")) this.buildSidebar();
    mobile.addEventListener("change", () => {
      if (!mobile.matches) {
        this.closeSidebar();
        this.buildSidebar();
      }
    });
    this.buildQuickChips();
    this.bindEvents();

    this.setupHash();
    this.setupQuerySearch();

    this.applyFilters();

  }

  setupQuerySearch() {
    let query = "";
    try {
      query = new URLSearchParams(window.location.search).get("q") || "";
    } catch (e) {}
    if (!query) return;
    this.search = query;
    if (this.navSearch) this.navSearch.value = query;
  }

  cacheDom() {
    this.navSearch = document.getElementById("search-input");
    this.searchToggle = document.querySelector(".ec-search-toggle");
    this.searchContainer = this.navSearch
      ? this.navSearch.closest(".ec-header")
      : null;

    this.sidebarCatsEl = document.getElementById("sidebar-categories");
    this.sidebar = document.getElementById("app-sidebar");
    this.sidebarToggle = document.getElementById("sidebar-toggle");
    this.sidebarBackdrop = document.getElementById("sidebar-backdrop");
    this.categorySections = document.getElementById("category-sections");
    this.toolsHeading = document.getElementById("tools-heading");
    this.quickChips = document.getElementById("hero-quick-chips");
    this.noResults = document.getElementById("no-results");
    this.resultsCount = document.getElementById("results-count");

    this.form = document.getElementById("feedback-form");
  }

  toolCount(projects) {
    return projects.reduce((total, p) => total + (p.paths ? new Set(Object.values(p.paths)).size : Object.keys(p.actions || {}).length || 1), 0);
  }

  buildSidebar() {
    if (this.sidebarCatsEl?.childElementCount) return;
    const categories = new Set(this.projects.map((p) => p.category));
    const known = CATEGORY_ORDER.filter((c) => categories.has(c));
    const extras = [...categories].filter((c) => !CATEGORY_ORDER.includes(c));
    const ordered = ["all", ...known, ...extras];

    if (this.sidebarCatsEl) {
      this.sidebarCatsEl.innerHTML = ordered
        .map((cat) => {
          const isAll = cat === "all";
          const label = isAll ? "All Tools" : cat;
          const icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS["all"];
          const count = isAll
            ? this.toolCount(this.projects)
            : this.toolCount(this.projects.filter((p) => p.category === cat));
          const active = this.filter === cat ? " is-active" : "";
          return `<button class="sidebar-cat${active}" type="button" data-category="${escapeHtml(cat)}" aria-pressed="${this.filter === cat}">
            ${icon}
            <span>${label}</span>
            <span class="sidebar-cat-count">${count}</span>
          </button>`;
        })
        .join("");
    }
  }

  buildQuickChips() {
    if (!this.quickChips) return;
    const shortcuts = [
      ["qr-code-generator", "Create QR code"],
      ["unit-converter", "Convert units"],
      ["age-calculator", "Calculate age"],
      ["tempmail", "Temporary email"],
    ];
    this.quickChips.innerHTML = shortcuts.map(([id, label]) => {
      const tool = this.projects.find((item) => item.id === id);
      if (!tool) return "";
      return `<a class="shortcut" target="_blank" rel="noopener" href="${escapeHtml(tool.demo)}">
        <img src="${escapeHtml(tool.logo)}" width="32" height="32" alt="">
        <span>${label}</span>
      </a>`;
    }).join("");
  }

  bindEvents() {
    if (this.sidebarCatsEl) {
      this.sidebarCatsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".sidebar-cat");
        if (!btn) return;
        this.setFilter(btn.dataset.category);
        this.closeSidebar();
        const toolsSection = document.getElementById("tools");
        if (toolsSection) {
          toolsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    // Sidebar toggle (mobile)
    if (this.sidebarToggle && this.sidebar) {
      this.sidebarToggle.addEventListener("click", () => {
        this.buildSidebar();
        const open = this.sidebar.classList.toggle("is-open");
        this.sidebarToggle.setAttribute("aria-expanded", open);
        if (this.sidebarBackdrop) this.sidebarBackdrop.hidden = !open;
      });
    }
    if (this.sidebarBackdrop) {
      this.sidebarBackdrop.addEventListener("click", () => this.closeSidebar());
    }
    if (this.sidebar) {
      this.sidebar.addEventListener("click", (e) => {
        if (e.target.closest(".sidebar-link")) this.closeSidebar();
      });
    }

    // Search
    if (this.navSearch) {
      this.navSearch.addEventListener("input", (e) => {
        const hadQuery = Boolean(this.search);
        this.search = e.target.value;
        this.applyFilters();
        if (!hadQuery && this.search) {
          this.scrollToResults();
        }
      });
    }

    // Keyboard: Ctrl/Cmd + K, forward slash, and direct typing to search
    document.addEventListener("keydown", (e) => {
      let input = this.visibleSearchInput();
      const sticky = e.ctrlKey || e.metaKey;

      if (sticky && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (input) input.focus();
        return;
      }

      if (e.key === "/" && document.activeElement === document.body) {
        e.preventDefault();
        if (input) input.focus();
        return;
      }

      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = target
        ? target.closest("input, textarea, select, button, a, [contenteditable='true']")
        : false;
      if (
        e.key.length !== 1 ||
        sticky ||
        e.altKey ||
        isInteractive
      ) {
        return;
      }

      if (!input && this.navSearch && this.searchContainer) {
        this.searchContainer.classList.add("is-search-open");
        if (this.searchToggle) {
          this.searchToggle.setAttribute("aria-expanded", "true");
        }
        input = this.navSearch;
      }

      if (input) {
        e.preventDefault();
        input.focus();
        input.value += e.key;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeSidebar();
    });
  }

  closeSidebar() {
    if (!this.sidebar) return;
    this.sidebar.classList.remove("is-open");
    if (this.sidebarToggle) this.sidebarToggle.setAttribute("aria-expanded", "false");
    if (this.sidebarBackdrop) this.sidebarBackdrop.hidden = true;
  }

  updateSidebarSelection() {
    const cat = this.filter;
    if (this.sidebarCatsEl) {
      this.sidebarCatsEl.querySelectorAll(".sidebar-cat").forEach((btn) => {
        const active = btn.dataset.category === cat;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active);
      });
    }

  }

  setFilter(cat) {
    this.filter = cat;
    this.updateSidebarSelection();
    // Preserve deep-linkable filter hash
    if (cat === "all") {
      if (window.location.hash.startsWith("#filter=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } else {
      history.replaceState(null, "", `#filter=${encodeURIComponent(slugify(cat))}`);
    }

    this.applyFilters();
  }

  matches(project) {
    const filterMatches =
      this.filter === "all" ||
      normalize(project.category) === normalize(this.filter) ||
      normalize(project.category).includes(normalize(this.filter)) ||
      normalize(this.filter).includes(normalize(project.category));

    if (!filterMatches) return false;

    if (!this.search) return true;

    const query = this.search.trim().toLowerCase();
    const haystack = [
      project.name,
      ...Object.values(project.actions || {}),
      ...(project.aliases || []),
      project.description,
      project.category,
      ...(project.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  }

  applyFilters() {
    const query = this.search.trim().toLowerCase();
    const filtered = this.projects.filter((p) => this.matches(p)).flatMap((project) => {
      if (!project.actions || (!query && this.filter === "all")) return [project];
      const matches = Object.entries(project.actions).filter(([, name]) =>
        name.toLowerCase().includes(query)
      );
      if (!matches.length) return [project];
      const unique = new Map();
      for (const entry of matches) {
        const path = project.paths?.[entry[0]] || entry[0];
        if (!unique.has(path)) unique.set(path, entry);
      }
      return Array.from(unique.values(), ([id, name]) => ({
        ...project,
        id,
        name,
        actions: null,
        catalogue: false,
        subtool: !project.icons,
        logo: project.icons?.[id] || project.logo,
        description: project.summaries?.[id] || project.description,
        demo: new URL(project.paths?.[id] || (project.id === "text-tools" ? "#" + id : id + ".html"), new URL(project.demo, location.href)).href,
      }));
    });
    const grouped = this.filter === "all" && !this.search;

    this.renderTools(filtered);

    this.resultsCount.hidden = grouped;
    this.resultsCount.textContent = query
      ? `${filtered.length} result${filtered.length === 1 ? "" : "s"}`
      : `${filtered.length} of ${this.toolCount(this.projects)} tools`;

    if (this.toolsHeading) {
      this.toolsHeading.textContent =
        this.filter === "all" ? "All Tools" : this.filter;
    }

    this.noResults.hidden = filtered.length > 0;
  }

  renderTools(filtered) {
    const categories = [];
    const tools = [];
    for (const project of filtered) {
      if (project.actions || project.catalogue) categories.push(project);
      else tools.push(project);
    }

    const section = (title, items, kind) => items.length ? `
      <section class="category-section" aria-labelledby="directory-${kind}">
        <div class="category-section-head">
          <h3 class="category-section-title" id="directory-${kind}">${title}</h3>
          <span class="category-section-count">${items.length}</span>
          ${kind === "categories" && tools.length ? '<a class="jump-tools" href="#directory-tools">Jump to tools &darr;</a>' : ""}
        </div>
        <div class="tools-grid">${items.map(p => this.card(p)).join("")}</div>
      </section>` : "";

    this.categorySections.innerHTML =
      section("Browse categories", categories, "categories") +
      section("Individual tools", tools, "tools");
    this.categorySections.querySelectorAll("[data-symbol]").forEach(slot => {
      slot.replaceWith(window.ElseAIToolIcon(slot.dataset.symbol));
    });
  }

  card(project) {
    const title = project.name;
    const processing = PROCESSING_LABELS[project.id];
    const targetUrl = project.demo || project.repo || "#";
    const glyph = escapeHtml(project.icon || (project.name || "?")[0]);
    const color = project.iconColor || colorFor(project.name);
    const iconMarkup = project.logo
      ? `<img class="tool-icon-img" src="${escapeHtml(project.logo)}" alt="" loading="lazy" decoding="async" width="42" height="42" />`
      : glyph;
    if (project.actions || project.catalogue) {
      const hint = project.catalogue ? "App catalogue" : this.toolCount([project]) + " tools";
      return `<a class="collection-link" href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener">
        <span class="tool-icon has-logo" aria-hidden="true">${iconMarkup}</span>
        <span>${escapeHtml(title)}<small>${hint}${processing ? " &middot; " + processing : ""}</small></span>
        <span aria-hidden="true">&nearr;</span>
      </a>`;
    }

    const downloadLinks =
      Array.isArray(project.downloads) && project.downloads.length
        ? `<div class="tool-downloads">${project.downloads
            .map(
              (d) =>
                `<a class="tool-dl" href="${escapeHtml(d.url)}" download target="_blank" rel="noopener">${escapeHtml(d.label)}</a>`,
            )
            .join("")}</div>`
        : "";

    return `
      <div class="tool-card">
        <a class="tool-card-link" href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener" aria-label="Open ${escapeHtml(title)}">
          <div class="tool-card-top">
            ${project.subtool ? `<span data-symbol="${escapeHtml(project.id)}"></span>` : `<span class="tool-icon${project.logo ? " has-logo" : ""}" style="background:${color}" aria-hidden="true">${iconMarkup}</span>`}
            <h3 class="tool-title">${escapeHtml(title)}</h3>
          </div>
          ${processing ? '<small class="processing-label">' + processing + "</small>" : ""}
          <p class="tool-desc">${escapeHtml(project.description)}</p>
        </a>
        ${downloadLinks}
      </div>
    `;
  }

  setupHash() {
    const hash = window.location.hash;
    if (!hash.startsWith("#filter=")) return;

    let slug;
    try {
      slug = decodeURIComponent(hash.replace("#filter=", ""));
    } catch (e) {
      return;
    }

    let found = false;

    for (const btn of this.sidebarCatsEl.querySelectorAll(".sidebar-cat")) {
      const cat = btn.dataset.category;
      if (slugify(cat) === slug || cat === slug) {
        this.filter = cat;
        this.updateSidebarSelection();
        found = true;
        break;
      }
    }

    if (found) {
      const toolsSection = document.getElementById("tools");
      if (toolsSection) {
        setTimeout(() => {
          toolsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }

  visibleSearchInput() {
    if (this.navSearch && this.navSearch.offsetParent !== null) {
      return this.navSearch;
    }
    return null;
  }

  /* Bring the tools section into view when a search begins. */
  scrollToResults() {
    const toolsSection = document.getElementById("tools");
    if (!toolsSection) return;
    const rect = toolsSection.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) {
      toolsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

}

/* ============================================================
   Feedback form
   ============================================================ */
function initFeedbackForm() {
  const form = document.getElementById("feedback-form");
  if (!form) return;

  const message = document.getElementById("feedback-message");
  let suggested = "";
  document.querySelector('#no-results a[href="#feedback"]')?.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    form.elements.namedItem("type").value = "Tool Request";
    const query = document.getElementById("search-input")?.value.trim();
    if (!message.value.trim() || message.value === suggested) {
      suggested = query ? "Please add a tool for " + query : "";
      message.value = suggested;
      message.setCustomValidity("");
    }
    message.focus({ preventScroll: true });
    message.scrollIntoView({ block: "center" });
  });
  message.addEventListener("input", () => message.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    if (!message.value.trim()) {
      event.preventDefault();
      message.setCustomValidity("Please enter a message.");
      message.reportValidity();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  new ToolsApp();
  initFeedbackForm();
});

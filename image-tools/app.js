(function () {
  "use strict";

  const categoryByTool = {
    "image-pixel-resizer": "Resize & Edit",
    "image-editor": "Resize & Edit",
    "image-compressor": "Convert & Optimize",
    "image-converter": "Convert & Optimize",
    "id-photo-studio": "Create & Extract",
    "image-to-text-ocr": "Create & Extract",
    "youtube-thumbnail-downloader": "Create & Extract",
    "background-remover": "Create & Extract",
  };
  const categoryOrder = ["Resize & Edit", "Convert & Optimize", "Create & Extract"];
  const tools = projectsData
    .filter((tool) => tool.site === "image-tools")
    .map((tool) => ({ ...tool, imageCategory: categoryByTool[tool.id] }));

  const studio = projectsData.find(tool => tool.id === "image-studio");
  if (studio) {
    for (const [id, name] of Object.entries(studio.actions)) {
      const imageCategory = studio.groups[id];
      if (!categoryOrder.includes(imageCategory)) categoryOrder.push(imageCategory);
      tools.push({
        id, name, imageCategory, logo: studio.logo, description: studio.summaries[id],
        demo: new URL(id + ".html", new URL(studio.demo, location.href)).href,
      });
    }
  }
  if (!tools.length || tools.some((tool) => !tool.imageCategory || !tool.demo)) {
    throw new Error("Image Tools catalog is missing a category or destination.");
  }

  const filters = document.getElementById("imageToolFilters");
  const grid = document.getElementById("imageToolGrid");
  const search = document.getElementById("imageToolSearch");
  const searchClear = document.getElementById("clearImageToolSearch");
  const results = document.getElementById("imageToolResults");
  const emptyState = document.getElementById("imageToolEmpty");
  const clearEmptySearch = document.getElementById("clearImageSearch");

  if (
    !filters ||
    !grid ||
    !search ||
    !searchClear ||
    !results ||
    !emptyState ||
    !clearEmptySearch
  ) {
    throw new Error("Image Tools page is missing a required catalog element.");
  }

  let activeCategory = "all";

  function makeFilter(label, count, value) {
    const button = document.createElement("button");
    button.className = "image-filter";
    button.type = "button";
    button.dataset.category = value;
    button.setAttribute("aria-pressed", String(value === activeCategory));
    if (value === activeCategory) button.classList.add("is-active");

    const text = document.createElement("span");
    text.textContent = label;
    const total = document.createElement("span");
    total.className = "image-filter-count";
    total.textContent = String(count);
    button.append(text, total);
    return button;
  }

  function renderFilters() {
    filters.replaceChildren();
    filters.append(makeFilter("All image tools", tools.length, "all"));

    categoryOrder.forEach((category) => {
      const count = tools.filter((tool) => tool.imageCategory === category).length;
      if (count) filters.append(makeFilter(category, count, category));
    });
  }

  function makeToolCard(tool) {
    const card = document.createElement("a");
    card.className = "image-tool-card";
    card.href = tool.demo;
    card.target = "_blank";
    card.rel = "noopener";
    card.setAttribute("aria-label", `Open ${tool.name}`);

    const top = document.createElement("div");
    top.className = "image-tool-card-top";

    const logoWrap = document.createElement("span");
    logoWrap.className = "image-tool-logo";
    const logo = document.createElement("img");
    logo.src = `../${tool.logo}`;
    logo.alt = "";
    logo.loading = "lazy";
    logo.width = 48;
    logo.height = 48;
    logoWrap.append(logo);

    const category = document.createElement("span");
    category.className = "image-tool-category";
    category.textContent = tool.imageCategory;

    const title = document.createElement("h3");
    title.className = "image-tool-title";
    title.textContent = tool.name;

    const description = document.createElement("p");
    description.className = "image-tool-description";
    description.textContent = tool.description;

    const tags = document.createElement("div");
    tags.className = "image-tool-tags";
    (tool.tags || []).slice(0, 3).forEach((value) => {
      const tag = document.createElement("span");
      tag.className = "image-tool-tag";
      tag.textContent = value;
      tags.append(tag);
    });

    const chevron = document.createElement("span");
    chevron.className = "image-tool-chevron";
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"></path></svg>';

    top.append(tool.imageCategory && studio && tool.logo === studio.logo ? window.ElseAIToolIcon(tool.id) : logoWrap, title, chevron);
    card.append(category, top, description, tags);
    return card;
  }

  function renderTools() {
    const query = search.value.trim().toLowerCase();
    const visibleTools = tools.filter((tool) => {
      const categoryMatches =
        activeCategory === "all" || tool.imageCategory === activeCategory;
      const searchable = [
        tool.name,
        ...(tool.aliases || []),
        tool.description,
        tool.imageCategory,
        ...(tool.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return categoryMatches && (!query || searchable.includes(query));
    });

    grid.replaceChildren(...visibleTools.map(makeToolCard));
    results.textContent = `${visibleTools.length} of ${tools.length} image tools`;
    emptyState.hidden = visibleTools.length > 0;
  }

  function updateSearchClear() {
    searchClear.hidden = search.value.length === 0;
  }

  function clearSearch(resetCategory) {
    search.value = "";
    if (resetCategory) {
      activeCategory = "all";
      renderFilters();
    }
    search.dispatchEvent(new Event("input", { bubbles: true }));
    search.focus();
  }

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    filters.querySelectorAll(".image-filter").forEach((filter) => {
      const selected = filter.dataset.category === activeCategory;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    renderTools();
  });

  search.addEventListener("input", () => {
    updateSearchClear();
    renderTools();
  });
  searchClear.addEventListener("click", () => clearSearch(false));
  clearEmptySearch.addEventListener("click", () => clearSearch(true));

  document.addEventListener("keydown", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const isInteractive = target
      ? target.closest("input, textarea, select, button, a, [contenteditable='true']")
      : false;
    if (
      event.key.length !== 1 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      isInteractive
    ) {
      return;
    }

    event.preventDefault();
    if (!search.offsetParent) document.querySelector(".ec-search-toggle")?.click();
    search.focus();
    search.value += event.key;
    search.dispatchEvent(new Event("input", { bubbles: true }));
  });

  renderFilters();
  updateSearchClear();
  renderTools();
})();

(function () {
    'use strict';

    var STORAGE_KEY_THEME = 'pdfToolsTheme';
    var STORAGE_KEY_RECENT = 'pdfToolsRecent';
    var POPULAR_IDS = ['Merge-PDF', 'Pdf-Size-Reducer', 'PDF-to-JPG', 'JPG-to-PDF', 'Rotate-PDF', 'Split-PDF'];

    /* ===== CATEGORY COLORS ===== */
    var CATEGORY_COLORS = {
        'organize':    { bg: 'var(--cat-organize)', light: 'var(--cat-organize-light)', raw: '#0d9488', rawLight: '#ccfbf1' },
        'convert':     { bg: 'var(--cat-convert)', light: 'var(--cat-convert-light)', raw: '#7c3aed', rawLight: '#ede9fe' },
        'edit-review': { bg: 'var(--cat-edit)', light: 'var(--cat-edit-light)', raw: '#ea580c', rawLight: '#fff7ed' },
        'secure':      { bg: 'var(--cat-secure)', light: 'var(--cat-secure-light)', raw: '#dc2626', rawLight: '#fef2f2' },
        'media':       { bg: 'var(--cat-media)', light: 'var(--cat-media-light)', raw: '#2563eb', rawLight: '#eff6ff' }
    };

    var DEFAULT_COLOR = { bg: 'var(--text-secondary)', light: 'var(--pill-bg)', raw: '#6b7280', rawLight: '#f3f4f6' };

    var CATEGORY_ICONS = {
        'all':         '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
        'organize':    '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M21 3l-7 7"/><path d="M3 3l7 7"/><path d="M16 21h5v-5"/><path d="M8 21H3v-5"/><path d="M21 21l-7-7"/><path d="M3 21l7-7"/>',
        'convert':     '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
        'edit-review': '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
        'secure':      '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
        'media':       '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10.5" r="1.5"/><path d="m21 15-5-5L5 21"/>'
    };

    /* ===== HELPERS ===== */
    function getRegistry() {
        return window.PDF_STUDIO_REGISTRY || { categories: [], tools: [] };
    }

    function getCategoryLabel(id) {
        var cats = getRegistry().categories;
        for (var i = 0; i < cats.length; i++) {
            if (cats[i].id === id) return cats[i].label;
        }
        return id || 'Tools';
    }

    function getCategoryColor(id) {
        return CATEGORY_COLORS[id] || DEFAULT_COLOR;
    }

    function toolIcon(name, size) {
        var slug = name.toLowerCase();
        var width = size || 40;
        return '<img loading="lazy" decoding="async" alt="" width="' + width + '" height="' + width + '" src="../assets/actions/' + slug + '.svg">';
    }

    function catIconSvg(name, size) {
        var s = size || 14;
        var path = CATEGORY_ICONS[name] || CATEGORY_ICONS['all'];
        return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
    }

    function lockIconSvg() {
        return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
    }



    function readStorage(key, fallback) {
        try {
            var v = localStorage.getItem(key);
            return v ? JSON.parse(v) : fallback;
        } catch (e) { return fallback; }
    }

    function writeStorage(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }

    function getTheme() {
        var stored = readStorage(STORAGE_KEY_THEME, 'light');
        if (stored === 'dark' || stored === 'light') return stored;
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
        return 'light';
    }

    function setTheme(mode) {
        document.documentElement.setAttribute('data-theme', mode);
        writeStorage(STORAGE_KEY_THEME, mode);
        var icon = document.querySelector('.theme-icon');
        if (icon) {
            icon.innerHTML = mode === 'dark'
                ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/>'
                : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
        }
        var toggle = document.getElementById('themeToggle');
        if (toggle) toggle.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }

    function getRecentTools() {
        return readStorage(STORAGE_KEY_RECENT, []);
    }

    function addRecentTool(toolId) {
        var recent = getRecentTools().filter(function (id) { return id !== toolId; });
        recent.unshift(toolId);
        if (recent.length > 5) recent = recent.slice(0, 5);
        writeStorage(STORAGE_KEY_RECENT, recent);
    }

    /* ===== RENDER CATEGORIES ===== */
    function renderCategories() {
        var container = document.getElementById('categoriesScroll');
        if (!container) return;
        var registry = getRegistry();
        var totalTools = registry.tools.length;

        var html = '<button class="cat-pill active" data-category="all">' +
            catIconSvg('all') +
            'All <span class="cat-pill-count">\u00b7 ' + totalTools + '</span></button>';

        registry.categories.forEach(function (cat) {
            var count = registry.tools.filter(function (t) { return t.category === cat.id; }).length;
            html += '<button class="cat-pill" data-category="' + cat.id + '">' +
                catIconSvg(cat.id) +
                cat.label + ' <span class="cat-pill-count">\u00b7 ' + count + '</span></button>';
        });

        container.innerHTML = html;
    }

    /* ===== RENDER TOOL CARDS ===== */
    function renderTools() {
        var grid = document.getElementById('toolsGrid');
        if (!grid) return;
        var registry = getRegistry();

        grid.innerHTML = '';
        registry.tools.forEach(function (tool) {
            var color = getCategoryColor(tool.category);
            var isPopular = POPULAR_IDS.indexOf(tool.id) !== -1;
            var card = document.createElement('a');
            card.className = 'tool-card' + (isPopular ? ' is-popular' : '');
            card.href = tool.href;
            card.target = "_blank";
            card.rel = "noopener";
            card.dataset.category = tool.category;
            card.dataset.toolId = tool.id;
            card.dataset.search = [tool.title, tool.description, getCategoryLabel(tool.category), (tool.keywords || []).join(' ')].join(' ').toLowerCase();

            var tags = (tool.keywords || []).slice(0, 3).map(function (kw) {
                return '<span class="tool-tag">' + kw + '</span>';
            }).join('');

            var popularBadge = isPopular
                ? '<span class="popular-label" style="--cat-color:' + color.raw + ';--cat-color-light:' + color.rawLight + '">Popular</span>'
                : '';

            card.innerHTML =
                '<div class="tool-card-inner">' +
                    '<div class="tool-card-top">' +
                        '<div class="tool-card-icon-wrap">' +
                            toolIcon(tool.id) +
                        '</div>' +
                        '<div class="tool-card-title">' + tool.title + '</div>' +
                    '</div>' +
                    '<div class="tool-card-body">' +
                        '<div class="tool-card-category" style="--cat-color:' + color.raw + '">' +
                            getCategoryLabel(tool.category) +
                            (popularBadge ? ' ' + popularBadge : '') +
                        '</div>' +
                        '<div class="tool-card-desc">' + tool.description + '</div>' +
                    '</div>' +
                    '<div class="tool-card-tags">' + tags + '</div>' +
                '</div>' +
                '<div class="tool-card-footer">' +
                    lockIconSvg() +
                    '<span>Local processing</span>' +
                '</div>';

            card.addEventListener('click', function () {
                addRecentTool(tool.id);
            });

            grid.appendChild(card);
        });
    }

    /* ===== UPDATE TOOLS HEADING & COUNT ===== */
    function updateToolsInfo(activeCategory, visibleCount, totalCount) {
        var heading = document.getElementById('toolsHeading');
        var count = document.getElementById('toolsCount');
        if (heading) {
            heading.textContent = activeCategory === 'all' ? 'All tools' : getCategoryLabel(activeCategory);
        }
        if (count) {
            if (activeCategory === 'all') {
                count.textContent = totalCount + ' tools';
            } else {
                count.textContent = 'Showing ' + visibleCount + ' of ' + totalCount;
            }
        }
    }

    /* ===== SEARCH DROPDOWN ===== */
    function renderSearchDropdown(query) {
        var dropdown = document.getElementById('searchDropdown');
        if (!dropdown) return;
        var registry = getRegistry();

        if (!query || query.length < 1) {
            var recentIds = getRecentTools();
            var recentTools = recentIds.map(function (id) { return registry.tools.find(function (t) { return t.id === id; }); }).filter(Boolean);
            var popularTools = POPULAR_IDS.map(function (id) { return registry.tools.find(function (t) { return t.id === id; }); }).filter(Boolean);

            var html = '';
            if (recentTools.length > 0) {
                html += '<div class="search-dropdown-section"><div class="search-dropdown-label">Recent</div>';
                recentTools.forEach(function (tool) {
                    html += searchDropdownItem(tool);
                });
                html += '</div><div class="search-dropdown-divider"></div>';
            }
            html += '<div class="search-dropdown-section"><div class="search-dropdown-label">Popular</div>';
            popularTools.forEach(function (tool) {
                html += searchDropdownItem(tool);
            });
            html += '</div>';

            dropdown.innerHTML = html;
            bindDropdownItems(dropdown);
            return;
        }

        var matches = registry.tools.filter(function (tool) {
            var haystack = [tool.title, tool.description, getCategoryLabel(tool.category), (tool.keywords || []).join(' ')].join(' ').toLowerCase();
            return haystack.indexOf(query) !== -1;
        }).slice(0, 8);

        if (matches.length === 0) {
            dropdown.innerHTML = '<div class="search-dropdown-section"><div class="search-dropdown-label">No results</div><div class="search-dropdown-item" style="cursor:default;opacity:0.6">Try a different keyword</div></div>';
            return;
        }

        var html = '<div class="search-dropdown-section"><div class="search-dropdown-label">Tools</div>';
        matches.forEach(function (tool) {
            html += searchDropdownItem(tool);
        });
        html += '</div>';
        dropdown.innerHTML = html;
        bindDropdownItems(dropdown);
    }

    function searchDropdownItem(tool) {
        var color = getCategoryColor(tool.category);
        return '<a target="_blank" rel="noopener" class="search-dropdown-item" href="' + tool.href + '" role="option">' +
            '<div class="search-dropdown-item-icon">' +
                toolIcon(tool.id, 28) +
            '</div>' +
            '<div class="search-dropdown-item-text">' +
                '<div class="search-dropdown-item-title">' + tool.title + '</div>' +
                '<div class="search-dropdown-item-cat">' + getCategoryLabel(tool.category) + '</div>' +
            '</div>' +
        '</a>';
    }

    function bindDropdownItems(dropdown) {
        var items = dropdown.querySelectorAll('.search-dropdown-item[href]');
        items.forEach(function (item) {
            item.addEventListener('mousedown', function (e) {
                addRecentTool(item.href.replace(/.*\//, '').replace('/index.html', ''));
            });
        });
    }

    /* ===== SEARCH & FILTER ===== */
    function initFilters() {
        var searchInput = document.getElementById('searchInput');
        var grid = document.getElementById('toolsGrid');
        var emptyState = document.getElementById('emptyState');
        var dropdown = document.getElementById('searchDropdown');
        var searchWrapper = searchInput && searchInput.closest('.ec-search');
        var clearBtn = document.getElementById('clearSearch');
        var activeCategory = 'all';
        var registry = getRegistry();
        var totalTools = registry.tools.length;
        var dropdownOpen = false;

        function applyFilters() {
            var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
            var cards = grid ? Array.from(grid.querySelectorAll('.tool-card')) : [];
            var visible = 0;

            cards.forEach(function (card) {
                var cat = card.dataset.category || '';
                var haystack = card.dataset.search || '';
                var matchCat = activeCategory === 'all' || cat === activeCategory;
                var matchSearch = query.length === 0 || haystack.indexOf(query) !== -1;
                var show = matchCat && matchSearch;
                card.style.display = show ? '' : 'none';
                if (show) visible++;
            });

            if (emptyState) {
                emptyState.style.display = visible === 0 ? '' : 'none';
            }

            updateToolsInfo(activeCategory, visible, totalTools);
        }

        function openDropdown() {
            if (!dropdown) return;
            renderSearchDropdown((searchInput ? searchInput.value : '').trim().toLowerCase());
            dropdown.classList.add('is-open');
            dropdownOpen = true;
        }

        function closeDropdown() {
            if (!dropdown) return;
            dropdown.classList.remove('is-open');
            dropdownOpen = false;
        }

        // Category pills
        var pills = document.querySelectorAll('.cat-pill');
        pills.forEach(function (pill) {
            pill.addEventListener('click', function () {
                pills.forEach(function (p) { p.classList.remove('active'); });
                pill.classList.add('active');
                activeCategory = pill.dataset.category || 'all';
                applyFilters();
            });
        });

        // Search input
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                applyFilters();
                if (dropdownOpen) {
                    renderSearchDropdown(searchInput.value.trim().toLowerCase());
                }
            });

            searchInput.addEventListener('focus', function () {
                openDropdown();
            });
        }

        // Close dropdown on outside click
        document.addEventListener('click', function (e) {
            if (searchWrapper && !searchWrapper.contains(e.target)) {
                closeDropdown();
            }
        });

        // Close dropdown on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeDropdown();
                if (searchInput) searchInput.blur();
            }
        });

        // Clear search button
        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                applyFilters();
                openDropdown();
            });
        }

        // Keyboard shortcut Ctrl+K
        document.addEventListener('keydown', function (e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
        });

        applyFilters();
        updateToolsInfo('all', totalTools, totalTools);
    }

    /* ===== THEME TOGGLE ===== */
    function initTheme() {
        setTheme(getTheme());
        var btn = document.getElementById('themeToggle');
        if (btn) {
            btn.addEventListener('click', function () {
                var current = getTheme();
                setTheme(current === 'dark' ? 'light' : 'dark');
            });
        }
    }

    /* ===== INIT ===== */
    function init() {
        initTheme();
        renderCategories();
        renderTools();
        initFilters();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

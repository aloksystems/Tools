/* SB Studio — frontend logic (talks to the local backend). */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Translation dictionary (Hindi / English) ---------- */
  const I18N = {
    hi: {
      'brand.sub': 'YouTube Toolkit',
      'badge': 'Ready',
      'nav.seo': 'SEO Generator',
      'nav.ideas': 'Video Ideas',
      'nav.videos': 'Video Tracker',
      'nav.settings': 'Settings',
      'seo.h2': 'Title, Tags & Description',
      'seo.sub': 'टॉपिक डालो — तैयार SEO पाओ।',
      'seo.topic': 'वीडियो का टॉपिक',
      'seo.topicP': 'जैसे: बिहार का इतिहास निबंध',
      'seo.aud': 'दर्शक',
      'seo.kind': 'फॉर्मेट',
      'seo.lang': 'आउटपुट भाषा',
      'seo.photos': 'फोटो',
      'seo.photosHint': '(वैकल्पिक)',
      'seo.btn': 'SEO Generate',
      'seo.results': 'परिणाम',
      'ideas.h2': 'Video Idea Generator',
      'ideas.sub': 'थीम या फोटो से नए आइडिया।',
      'ideas.topic': 'बेस टॉपिक / थीम',
      'ideas.topicP': 'जैसे: गणित, पर्यावरण, यूपीएससी',
      'ideas.opt': '(वैकल्पिक)',
      'ideas.photos': 'फोटो',
      'ideas.btn': 'Get Ideas',
      'ideas.results': 'आइडिया',
      'videos.h2': 'Video Tracker',
      'videos.sub': '28 दिन — वीडियो जोड़ो, स्क्रीनशॉट डालो।',
      'videos.title': 'वीडियो का शीर्षक',
      'videos.titleP': 'वीडियो टाइटल',
      'videos.topic': 'टॉपिक',
      'videos.date': 'अपलोड तारीख',
      'videos.dateP': 'YYYY-MM-DD (खाली = आज)',
      'videos.add': 'Add Video',
      'settings.h2': 'AI Provider Settings',
      'settings.sub': 'अपना AI provider चुनो और API key डालो।',
      'settings.provider': 'Provider',
      'settings.keyP': 'Leave empty to use the key from .env',
      'settings.model': 'Model',
      'settings.modelOpt': '(optional)',
      'settings.modelP': 'Leave empty for the provider default',
      'settings.save': 'Save settings',
      'settings.notes': 'Provider notes',
      'settings.n1': '— free tier, supports image/screenshot analysis (recommended).',
      'settings.n2': '— chat completions.',
      'settings.n3': '— many models through one key.',
      'settings.n4': '— very fast inference.',
      'settings.n5': '— xAI models.',
      'settings.warn': 'Screenshot analysis (Videos tab) only works with Gemini.',
      'ft.login': 'No login',
      'ft.data': 'Local data',
      'ft.ai': 'AI-powered',
      'ft.fast': 'Fast',
    },
    en: {
      'brand.sub': 'YouTube Toolkit',
      'badge': 'Ready',
      'nav.seo': 'SEO Generator',
      'nav.ideas': 'Video Ideas',
      'nav.videos': 'Video Tracker',
      'nav.settings': 'Settings',
      'seo.h2': 'Title, Tags & Description',
      'seo.sub': 'Enter a topic and get ready-to-use SEO output.',
      'seo.topic': 'Video topic',
      'seo.topicP': 'e.g. Bihar history essay',
      'seo.aud': 'Audience',
      'seo.kind': 'Format',
      'seo.lang': 'Output language',
      'seo.photos': 'Photos',
      'seo.photosHint': '(optional)',
      'seo.btn': 'Generate SEO',
      'seo.results': 'Results',
      'ideas.h2': 'Video Idea Generator',
      'ideas.sub': 'Fresh video ideas from a theme or photos.',
      'ideas.topic': 'Base topic / theme',
      'ideas.topicP': 'e.g. math, environment, UPSC',
      'ideas.opt': '(optional)',
      'ideas.photos': 'Photos',
      'ideas.btn': 'Get Ideas',
      'ideas.results': 'Ideas',
      'videos.h2': 'Video Tracker',
      'videos.sub': '28-day tracker — add videos, upload screenshots.',
      'videos.title': 'Video title',
      'videos.titleP': 'Video title',
      'videos.topic': 'Topic',
      'videos.date': 'Upload date',
      'videos.dateP': 'YYYY-MM-DD (blank = today)',
      'videos.add': 'Add Video',
      'settings.h2': 'AI Provider Settings',
      'settings.sub': 'Choose your AI provider and enter an API key.',
      'settings.provider': 'Provider',
      'settings.keyP': 'Leave empty to use the key from .env',
      'settings.model': 'Model',
      'settings.modelOpt': '(optional)',
      'settings.modelP': 'Leave empty for the provider default',
      'settings.save': 'Save settings',
      'settings.notes': 'Provider notes',
      'settings.n1': '— free tier, supports image/screenshot analysis (recommended).',
      'settings.n2': '— chat completions.',
      'settings.n3': '— many models through one key.',
      'settings.n4': '— very fast inference.',
      'settings.n5': '— xAI models.',
      'settings.warn': 'Screenshot analysis (Videos tab) only works with Gemini.',
      'ft.login': 'No login',
      'ft.data': 'Local data',
      'ft.ai': 'AI-powered',
      'ft.fast': 'Fast',
    },
  };

  /* ---------- Router: activate panel from the current URL ---------- */
  const PAGE_META = {
    seo: { title: 'SEO Generator', sub: 'Title, tags & description' },
    ideas: { title: 'Video Ideas', sub: 'AI idea suggestions' },
    videos: { title: 'Video Tracker', sub: '28-day performance & analysis' },
    settings: { title: 'Settings', sub: 'AI provider & key' },
  };
  const TAB_FROM_PATH = { '/': 'seo', '/seo': 'seo', '/ideas': 'ideas', '/videos': 'videos', '/settings': 'settings' };

  function router() {
    const p = location.pathname.replace(/\/+$/, '') || '/';
    const tab = TAB_FROM_PATH[p] || 'seo';
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.panel').forEach((pl) => pl.classList.toggle('active', pl.id === 'panel-' + tab));
    const meta = PAGE_META[tab];
    if (meta) { $('page-title').textContent = meta.title; $('page-sub').textContent = meta.sub; }
  }

  /* ---------- Theme toggle ---------- */
  const applyTheme = (t) => {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('sbs_theme', t);
  };
  if ('sbs_theme' in localStorage) applyTheme(localStorage.getItem('sbs_theme'));
  const themeBtn = $('theme-toggle');
  themeBtn.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Mobile nav drawer ---------- */
  const menuBtn = $('menu-btn');
  const navOverlay = $('nav-overlay');
  const navSidebar = document.querySelector('.sidebar');
  function closeNav() {
    navSidebar.classList.remove('open');
    navOverlay.classList.remove('open');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      navSidebar.classList.toggle('open');
      navOverlay.classList.toggle('open');
    });
  }
  if (navOverlay) navOverlay.addEventListener('click', closeNav);
  document.querySelectorAll('.sidenav .tab').forEach((a) => a.addEventListener('click', closeNav));

  /* ---------- Language toggle ---------- */
  function applyLang(l) {
    document.documentElement.lang = l;
    localStorage.setItem('sbs_lang', l);
    document.querySelectorAll('[data-t]').forEach((el) => {
      if (el.childElementCount > 0) return; // keep nested spans (e.g. required *)
      const v = I18N[l] && I18N[l][el.dataset.t];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-tp]').forEach((el) => {
      const v = I18N[l] && I18N[l][el.dataset.tp];
      if (v !== undefined) el.placeholder = v;
    });
    $('lang-toggle').textContent = l === 'hi' ? 'EN' : 'हिं';
  }
  $('lang-toggle').addEventListener('click', () => {
    applyLang(document.documentElement.lang === 'hi' ? 'en' : 'hi');
  });
  applyLang(localStorage.getItem('sbs_lang') || 'en');

  /* ---------- Banner ---------- */
  const banner = $('banner');
  function showBanner(msg, type = 'error') {
    banner.textContent = msg;
    banner.className = 'banner show ' + type;
    window.clearTimeout(showBanner._t);
    showBanner._t = window.setTimeout(() => { banner.className = 'banner'; }, 5000);
  }

  /* ---------- API helper ---------- */
  async function api(path, opts = {}) {
    let res;
    try {
      res = await fetch(path, {
        ...opts,
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      });
    } catch {
      throw new Error('Cannot reach the server.');
    }
    let j = null;
    try { j = await res.json(); } catch { /* no body */ }
    if (!res.ok) {
      throw new Error((j && j.error && j.error.message) || 'Something went wrong.');
    }
    return j;
  }

  /* ---------- Image handling ---------- */
  function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(new Error('Could not read image.'));
      r.readAsDataURL(file);
    });
  }
  async function fileToImage(file) {
    const prefixOk = await readAsDataURL(file);
    const img = new Image();
    await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = () => reject(new Error('Could not read image.')); img.src = prefixOk; });
    const MAX = 768;
    let out = prefixOk;
    if (img.width > MAX || img.height > MAX) {
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      out = c.toDataURL('image/jpeg', 0.85);
    }
    const m = out.match(/^data:([a-z/]+);base64,/);
    return { mimeType: m ? m[1] : 'image/jpeg', data: out.slice(out.indexOf(',') + 1) };
  }
  async function collectImages(input, max) {
    const files = Array.from(input.files || []).slice(0, max);
    const out = [];
    for (const f of files) out.push(await fileToImage(f));
    return out;
  }

  /* ---------- Copy ---------- */
  function bindCopy(btn, text) {
    const label = btn.textContent;
    btn.classList.add('copy-btn');
    btn.setAttribute('title', 'Copy to clipboard');
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); }
      catch {
        const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a);
        a.select(); document.execCommand('copy'); a.remove();
      }
      btn.textContent = 'Copied ✓';
      btn.classList.add('ok');
      setTimeout(() => { btn.textContent = label; btn.classList.remove('ok'); }, 1300);
    });
  }

  /* ---------- Results renderer ---------- */
  function renderResults(box, data) {
    let html = '';
    if (data.titles && data.titles.length) {
      html += '<h3>Titles</h3><ol class="title-list">' +
        data.titles.map((t) => {
          const id = 't' + Math.random().toString(36).slice(2, 8);
          return `<li><span id="${id}">${esc(t)}</span><button class="btn btn-ghost btn-sm" data-copy="${id}">Copy</button></li>`;
        }).join('') + '</ol>';
    }
    if (data.tags && data.tags.length) {
      html += '<h3>Tags</h3><div class="chips">' +
        data.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('') +
        '</div><div style="margin-top:10px"><button class="btn btn-ghost btn-sm" id="copy-tags">Copy all tags</button></div>';
    }
    if (data.hashtags && data.hashtags.length) {
      const h = data.hashtags.map((x) => (x.startsWith('#') ? x : '#' + x)).join(' ');
      html += '<h3>Hashtags</h3><div class="chips"><span class="chip">' + esc(h) + '</span><button class="btn btn-ghost btn-sm" id="copy-hash">Copy</button></div>';
    }
    if (data.description) {
      html += '<h3>Description</h3><div class="desc-box" id="desc-box">' + esc(data.description) + '</div>' +
        '<div style="margin-top:10px"><button class="btn btn-ghost btn-sm" id="copy-desc">Copy description</button></div>';
    }
    if (!html) html = '<div class="empty">No results. Try again.</div>';
    box.innerHTML = html;
    box.querySelectorAll('[data-copy]').forEach((btn) => { const span = document.getElementById(btn.dataset.copy); bindCopy(btn, span ? span.textContent : ''); });
    const tagsBtn = box.querySelector('#copy-tags'); if (tagsBtn) bindCopy(tagsBtn, data.tags.join(', '));
    const hashBtn = box.querySelector('#copy-hash'); if (hashBtn) bindCopy(hashBtn, data.hashtags.map((x) => (x.startsWith('#') ? x : '#' + x)).join(' '));
    const descBtn = box.querySelector('#copy-desc'); if (descBtn) bindCopy(descBtn, data.description);
  }

  /* ================= SEO ================= */
  $('form-seo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const topic = $('seo-topic').value.trim();
    if (!topic) { showBanner('Enter a topic.'); return; }
    const btn = $('seo-go');
    const go = async () => {
      const imgs = await collectImages($('seo-imgs'), 3);
      const data = await api('/api/ai/generate', { method: 'POST', body: { feature: 'seo', topic, audience: $('seo-aud').value, kind: $('seo-kind').value, lang: $('seo-lang').value, images: imgs } });
      const box = $('seo-results'); box.hidden = false;
      renderResults(box.querySelector('.results'), data.data);
    };
    await runWith(btn, go);
  });
  $('seo-imgs').addEventListener('change', () => {
    const n = $('seo-imgs').files.length;
    $('seo-imgmsg').textContent = n ? 'Added ' + Math.min(n, 3) + ' photo(s)' : '';
  });

  /* ================= Ideas ================= */
  $('form-ideas').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('ideas-go');
    const go = async () => {
      const imgs = await collectImages($('ideas-imgs'), 3);
      const data = await api('/api/ai/generate', { method: 'POST', body: { feature: 'ideas', topic: $('ideas-topic').value.trim(), audience: $('ideas-aud').value, kind: $('ideas-kind').value, images: imgs } });
      const box = $('ideas-results'); box.hidden = false;
      const ideas = data.data.ideas || [];
      box.querySelector('.idea-grid').innerHTML = ideas.length
        ? ideas.map((i) => `<div class="idea"><div class="t">${esc(i.topic)}</div>${i.angle ? `<div class="a">${esc(i.angle)}</div>` : ''}</div>`).join('')
        : '<div class="empty">No ideas returned.</div>';
    };
    await runWith(btn, go);
  });

  /* ================= Videos ================= */
  const state = { videos: [] };
  function todayStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function dayOf(v) { const start = v.start ? v.start.slice(0, 10) : todayStr(); return Math.floor((new Date(todayStr() + 'T00:00:00') - new Date(start + 'T00:00:00')) / 864e5) + 1; }
  async function persistVideos() { await api('/api/videos', { method: 'PUT', body: { videos: state.videos } }); }
  async function loadVideos() { const data = await api('/api/videos'); state.videos = data.videos || []; }

  function renderVideos() {
    const list = $('video-list');
    if (!state.videos.length) { list.innerHTML = '<div class="empty">No videos yet. Add one above.</div>'; return; }
    list.innerHTML = state.videos.map((v, i) => {
      const d = Math.max(1, dayOf(v));
      const pct = Math.min(100, Math.round((d / 28) * 100));
      const done = d >= 28;
      return `<div class="video-card" data-idx="${i}">
        <div class="video-head">
          <div class="video-meta"><div class="t">${esc(v.title)}</div><div class="s">${esc(v.topic || '')} · Day ${d}/28</div></div>
          <div class="progress"><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-label">${done ? 'Complete' : pct + '%'}</div></div>
          <div class="video-actions">
            <button class="btn btn-danger btn-sm" data-del="${i}" title="Delete this video permanently">Delete</button>
          </div>
        </div>
        <div class="analysis">
          <div class="field">
            <label for="an-img-${i}">Screenshot (max 2)</label>
            <input type="file" id="an-img-${i}" accept="image/jpeg,image/png,image/webp" multiple>
          </div>
          <button class="btn btn-primary btn-sm" data-an="${i}" title="Analyze with AI">Analyze</button>
          <div class="an-out" id="an-out-${i}"></div>
        </div>
      </div>`;
    }).join('');

    list.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', async () => { state.videos.splice(Number(b.dataset.del), 1); await persistVideos(); renderVideos(); });
    });

    list.querySelectorAll('[data-an]').forEach((b) => {
      b.addEventListener('click', async () => {
        const i = Number(b.dataset.an);
        const v = state.videos[i];
        const input = document.getElementById('an-img-' + i);
        const out = document.getElementById('an-out-' + i);
        if (!input.files.length) { out.innerHTML = '<div class="banner show error">Choose a screenshot first.</div>'; return; }
        b.disabled = true;
        const old = b.innerHTML;
        b.innerHTML = 'Working…';
        try {
          const imgs = await collectImages(input, 2);
          const data = await api('/api/ai/generate', { method: 'POST', body: { feature: 'analysis', topic: v.title, day: dayOf(v), images: imgs } });
          v.analysis = data.data;
          await persistVideos();
          renderAnalysis(out, data.data);
        } catch (err) { out.innerHTML = `<div class="banner show error">${esc(err.message)}</div>`; }
        finally { b.disabled = false; b.innerHTML = old; }
      });
    });
  }

  function renderAnalysis(out, a) {
    const nums = (a.numbers || []).map((n) => `<div class="an-number"><div class="v">${esc(n.value || '')}</div><div class="l">${esc(n.label || '')}</div></div>`).join('');
    const sec = (t, arr) => (arr && arr.length) ? `<div class="an-section"><h4>${t}</h4><ul>${arr.map((x) => `<li>${esc(typeof x === 'string' ? x : JSON.stringify(x))}</li>`).join('')}</ul></div>` : '';
    out.innerHTML =
      (a.summary ? `<div class="an-section"><h4>Summary</h4><div class="desc-box">${esc(a.summary)}</div></div>` : '') +
      (nums ? `<div class="an-section"><h4>Numbers</h4><div class="an-numbers">${nums}</div></div>` : '') +
      sec('What went well', a.good) + sec('Problems', a.problems) + sec('Next steps', a.actions) + sec('Next video ideas', a.next) +
      (a.tip ? `<div class="an-section"><h4>Tip</h4><div class="desc-box">${esc(a.tip)}</div></div>` : '');
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  $('form-video').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = $('v-title').value.trim();
    if (!title) { showBanner('Enter a video title.'); return; }
    state.videos.unshift({ id: 'v' + Date.now() + Math.random().toString(36).slice(2, 7), title, topic: $('v-topic').value.trim(), start: $('v-date').value.trim() || todayStr(), analysis: null });
    $('v-title').value = $('v-topic').value = $('v-date').value = '';
    await persistVideos(); renderVideos();
  });

  /* ================= Settings ================= */
  const PROVIDER_META = {
    gemini: { hint: 'Free key: aistudio.google.com/apikey', url: 'https://aistudio.google.com/apikey' },
    openai: { hint: 'Key: platform.openai.com/api-keys', url: 'https://platform.openai.com/api-keys' },
    openrouter: { hint: 'Key: openrouter.ai/keys', url: 'https://openrouter.ai/keys' },
    groq: { hint: 'Key: console.groq.com/keys', url: 'https://console.groq.com/keys' },
    xai: { hint: 'Key: console.x.ai', url: 'https://console.x.ai/' },
  };
  const setKeyHint = () => {
    const p = $('set-provider').value;
    const meta = PROVIDER_META[p];
    $('set-keyhint').textContent = meta ? meta.hint : '';
    $('set-link').href = meta ? meta.url : '#';
  };
  $('set-provider').addEventListener('change', setKeyHint);

  async function loadSettings() {
    try {
      const j = await api('/api/settings');
      const s = j.settings || {};
      $('set-provider').value = s.provider || 'gemini';
      $('set-model').value = '';
      setKeyHint();
      $('set-status').textContent = s.hasKey ? '✓ Provider configured & active' : 'No API key set — falls back to .env.';
    } catch { /* server down */ }
  }

  $('form-settings').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('set-save');
    btn.disabled = true;
    try {
      await api('/api/settings', { method: 'PUT', body: { provider: $('set-provider').value, apiKey: $('set-key').value.trim(), model: $('set-model').value.trim() } });
      $('set-key').value = '';
      showBanner('Settings saved ✓', 'info');
      const j = await api('/api/settings');
      $('set-status').textContent = j.settings.hasKey ? '✓ Provider configured & active' : 'No API key set — falls back to .env.';
    } catch (err) { showBanner(err.message); }
    finally { btn.disabled = false; }
  });

  /* ---------- shared run wrapper ---------- */
  async function runWith(btn, fn) {
    const spin = btn.querySelector('.spin');
    const label = btn.getAttribute('data-label') || btn.innerHTML;
    btn.setAttribute('data-label', label);
    btn.disabled = true;
    if (spin) spin.hidden = false;
    try { await fn(); }
    catch (err) { showBanner(err.message); }
    finally { btn.disabled = false; btn.innerHTML = label; }
  }

  /* ---------- init ---------- */
  router();
  loadSettings();
  (async () => {
    try { await loadVideos(); renderVideos(); }
    catch { renderVideos(); }
  })();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));
  }
})();

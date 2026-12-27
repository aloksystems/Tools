(function () {
  'use strict';

  var HISTORY_KEY = 'snapshare_history';
  var MAX_IMAGE = 15 * 1024 * 1024;
  var MAX_VIDEO = 10 * 1024 * 1024;

  // Base URL for the Vercel API. Same origin when deployed on Vercel; override via window.SNAPSHARE_API if proxied.
  var API_BASE = (window.SNAPSHARE_API || '').replace(/\/+$/, '');

  var $ = function (id) { return document.getElementById(id); };
  var state = {
    files: [],
    expiry: '1h',
    customMinutes: 12,
    current: null,
    activeIndex: 0,
    shareUrl: '',
    timer: null,
    objectUrls: []
  };

  /* ---------- API helpers (Vercel Blob + Upstash Redis) ---------- */
  var creating = false;

  async function uploadBatch(files) {
    var uploaded = [];
    // Finish each pair before scheduling more, even when one request fails.
    for (var i = 0; i < files.length; i += 2) {
      var pair = files.slice(i, i + 2);
      var results = await Promise.allSettled(pair.map(function (f) { return uploadToBlob(f.blob); }));
      results.forEach(function (result) {
        if (result.status === 'rejected') throw result.reason;
        uploaded.push(result.value);
      });
    }
    return uploaded;
  }

  function api(path, options) {
    var url = API_BASE + path;
    var init = options || {};
    init.credentials = 'include';
    init.signal = AbortSignal.timeout(60000);
    if (init.body && typeof init.body !== 'string' && !(init.body instanceof FormData)) {
      init.headers = Object.assign({ 'Content-Type': 'application/json' }, init.headers || {});
      init.body = JSON.stringify(init.body);
    }
    return fetch(url, init).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        return { ok: res.ok, status: res.status, data: data };
      });
    });
  }

  function uploadToBlob(file) {
    // Blob uploads return a one-use receipt. Inline uploads return base64 data.
    return fetch(API_BASE + '/api/blob-upload', {
      method: 'POST',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'x-filename': encodeURIComponent(file.name)
      },
      signal: AbortSignal.timeout(120000),
      body: file
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok || !data || (!data.receipt && !data.data)) {
          if (res.status >= 500) throw new Error('Storage is temporarily unavailable. Try again later');
          var msg = (data && data.error) || 'Could not start upload';
          throw new Error(msg + ' for ' + file.name);
        }
        return {
          name: file.name,
          type: file.type,
          size: file.size,
          receipt: data.receipt || undefined,
          data: data.data || undefined
        };
      });
    });
  }

  function pruneExpired() { return Promise.resolve(); }

  /* ---------- helpers ---------- */
  function toast(text) {
    var el = $('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function showStatus(text, kind) {
    var el = $('statusMessage');
    if (!text) { el.hidden = true; return; }
    el.textContent = text;
    el.className = 'status-banner' + (kind ? ' ' + kind : '');
    el.hidden = false;
  }

  /* ---------- custom dialogs (no native confirm/prompt) ---------- */
  function buildDialog(title, message, withInput, defaultValue) {
    var overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    var card = document.createElement('div');
    card.className = 'dialog-card';

    var h = document.createElement('h2');
    h.className = 'dialog-title';
    h.textContent = title;
    card.appendChild(h);

    if (message) {
      var p = document.createElement('p');
      p.className = 'dialog-message';
      p.textContent = message;
      card.appendChild(p);
    }

    var input = null;
    if (withInput) {
      input = document.createElement('input');
      input.type = 'text';
      input.className = 'dialog-input';
      input.value = defaultValue || '';
      input.readOnly = true;
      card.appendChild(input);
    }

    var actions = document.createElement('div');
    actions.className = 'dialog-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-secondary';
    cancel.textContent = 'Cancel';
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn btn-primary';
    ok.textContent = withInput ? 'Copy' : 'Delete';
    actions.appendChild(cancel);
    actions.appendChild(ok);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(event) {
      if (event.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) close(); });
    cancel.addEventListener('click', close);
    ok.addEventListener('click', function () {
      if (withInput && input) {
        input.select();
        try { document.execCommand('copy'); } catch (e) {}
        toast('Link copied');
      }
      close();
    });
    setTimeout(function () { (input || ok).focus(); if (input) input.select(); }, 30);
    return { close: close };
  }

  function confirmDialog(message, onConfirm) {
    var overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    var card = document.createElement('div');
    card.className = 'dialog-card';
    var h = document.createElement('h2');
    h.className = 'dialog-title';
    h.textContent = 'Delete transfer?';
    var p = document.createElement('p');
    p.className = 'dialog-message';
    p.textContent = message;
    var actions = document.createElement('div');
    actions.className = 'dialog-actions';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-secondary';
    cancel.textContent = 'Cancel';
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn btn-danger-ghost';
    ok.textContent = 'Delete';
    actions.appendChild(cancel);
    actions.appendChild(ok);
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(event) {
      if (event.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) close(); });
    cancel.addEventListener('click', close);
    ok.addEventListener('click', function () { close(); onConfirm(); });
    setTimeout(function () { cancel.focus(); }, 30);
  }

  function promptDialog(title, value) {
    buildDialog(title, 'Select and copy the link below.', true, value);
  }

  function fmtBytes(bytes) {
    if (!bytes) return '0 KB';
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function fmtMinutes(minutes) {
    if (minutes >= 60) {
      var h = Math.floor(minutes / 60);
      var m = minutes % 60;
      return m ? h + 'h ' + m + 'm' : h + 'h';
    }
    return minutes + 'm';
  }

  function fmtRemaining(ms) {
    if (ms <= 0) return 'Expired';
    var total = Math.ceil(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    if (m >= 60) return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
    return m + 'm ' + (s < 10 ? '0' + s : s) + 's';
  }

  function uid(len) {
    var out = '';
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    var values = new Uint8Array(len || 8);
    (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(values) : values.forEach(function (_, i) { values[i] = Math.floor(Math.random() * 256); });
    for (var i = 0; i < values.length; i += 1) out += chars[values[i] % chars.length];
    return out;
  }

  function objectUrl(blob) {
    var url = URL.createObjectURL(blob);
    state.objectUrls.push(url);
    return url;
  }

  function releaseUrls() {
    state.objectUrls.forEach(function (url) { URL.revokeObjectURL(url); });
    state.objectUrls = [];
  }

  function expiryMinutes() {
    if (state.expiry === '5m') return 5;
    if (state.expiry === '10m') return 10;
    if (state.expiry === '30m') return 30;
    if (state.expiry === '1h') return 60;
    return state.customMinutes;
  }

  function shareLink(id) {
    return location.href.split('#')[0] + '#/s/' + id;
  }

  /* ---------- file picking ---------- */
  function addFiles(list) {
    if (creating) return;
    var incoming = Array.prototype.slice.call(list || []);
    if (!incoming.length) return;
    var errors = [];
    var added = 0;

    incoming.forEach(function (file) {
      var isImage = file.type.indexOf('image/') === 0;
      var isVideo = file.type.indexOf('video/') === 0;
      if (state.files.length >= 100) { errors.push('Maximum 100 files per transfer.'); return; }
      if ((!isImage && !isVideo) || file.type === 'image/svg+xml') { errors.push(file.name + ' is not a supported photo or video.'); return; }
      var limit = isVideo ? MAX_VIDEO : MAX_IMAGE;
      if (file.size > limit) { errors.push(file.name + ' is over ' + (isVideo ? '10' : '15') + 'MB.'); return; }
      var duplicate = state.files.some(function (f) { return f.name === file.name && f.size === file.size && f.type === file.type; });
      if (duplicate) return;
      state.files.push({ id: uid(6), name: file.name, size: file.size, type: file.type, blob: file });
      added += 1;
    });

    if (errors.length) showStatus(errors[0], 'error');
    else if (added) showStatus('', '');
    renderFiles();
  }

  function removeFile(id) {
    state.files = state.files.filter(function (f) { return f.id !== id; });
    renderFiles();
  }

  function renderFiles() {
    var list = $('fileList');
    (state.listUrls || []).forEach(function (url) { URL.revokeObjectURL(url); });
    state.listUrls = [];
    list.innerHTML = '';
    state.files.forEach(function (file) {
      var li = document.createElement('li');
      li.className = 'file-row';

      var thumb = document.createElement('div');
      thumb.className = 'file-thumb';
      var thumbUrl = URL.createObjectURL(file.blob);
      state.listUrls.push(thumbUrl);
      if (file.type.indexOf('video/') === 0) {
        var video = document.createElement('video');
        video.src = thumbUrl;
        video.muted = true;
        video.playsInline = true;
        thumb.appendChild(video);
      } else {
        var img = document.createElement('img');
        img.src = thumbUrl;
        img.alt = '';
        thumb.appendChild(img);
      }

      var meta = document.createElement('div');
      meta.className = 'file-meta';
      var name = document.createElement('p');
      name.className = 'file-name';
      name.textContent = file.name;
      var size = document.createElement('p');
      size.className = 'file-size';
      size.textContent = fmtBytes(file.size);
      meta.appendChild(name);
      meta.appendChild(size);

      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'icon-btn';
      remove.setAttribute('aria-label', 'Remove ' + file.name);
      remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
      remove.addEventListener('click', function () { removeFile(file.id); });

      li.appendChild(thumb);
      li.appendChild(meta);
      li.appendChild(remove);
      list.appendChild(li);
    });

    var total = state.files.reduce(function (sum, f) { return sum + f.size; }, 0);
    var summary = $('fileSummary');
    if (state.files.length) {
      summary.textContent = state.files.length + (state.files.length === 1 ? ' file' : ' files') + ' · ' + fmtBytes(total);
      summary.hidden = false;
    } else {
      summary.hidden = true;
    }

    $('createBtn').disabled = creating || !state.files.length;
    updateProfile();
  }

  /* ---------- settings ---------- */
  function updateProfile() {
    var minutes = expiryMinutes();
    var total = state.files.reduce(function (sum, f) { return sum + f.size; }, 0);
    $('profileCount').textContent = String(state.files.length);
    $('profileSize').textContent = fmtBytes(total);
    $('profileExpiry').textContent = fmtMinutes(minutes);
    $('profilePassword').textContent = $('passwordInput').value.trim() ? 'On' : 'Off';
    $('profileOneTime').textContent = $('oneTimeView').checked ? 'On' : 'Off';
    $('profileDownload').textContent = $('blockDownload').checked ? 'Blocked' : 'Allowed';
    $('expiryPreview').textContent = 'Expires in ' + fmtMinutes(minutes);
    var note = $('profileNote');
    if (!state.files.length) note.textContent = 'Add a file to see what your link will do.';
    else if ($('oneTimeView').checked) note.textContent = 'The link self-destructs shortly after it is opened.';
    else note.textContent = 'Ready — the link expires in ' + fmtMinutes(minutes) + '.';
  }

  function bindSettings() {
    Array.prototype.forEach.call(document.querySelectorAll('.chip[data-expiry]'), function (chip) {
      chip.addEventListener('click', function () {
        state.expiry = chip.getAttribute('data-expiry');
        Array.prototype.forEach.call(document.querySelectorAll('.chip[data-expiry]'), function (other) {
          var on = other === chip;
          other.classList.toggle('is-active', on);
          other.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        $('customExpiryRow').hidden = state.expiry !== 'custom';
        updateProfile();
      });
    });

    $('customMinutes').addEventListener('input', function () {
      var value = parseInt(this.value, 10);
      if (!isFinite(value) || value < 1) value = 1;
      if (value > 60) value = 60;
      state.customMinutes = value;
      updateProfile();
    });

    ['passwordInput', 'oneTimeView', 'selfDestruct', 'blockDownload', 'hideFilenames'].forEach(function (id) {
      $(id).addEventListener('input', updateProfile);
      $(id).addEventListener('change', updateProfile);
    });
  }

  /* ---------- create ---------- */
  function createShare() {
    if (creating || !state.files.length) return;
    var slug = $('slugInput').value.trim();
    if (slug && !/^[A-Za-z0-9-]{3,32}$/.test(slug)) {
      showStatus('Link name needs 3–32 letters, numbers, or dashes.', 'error');
      return;
    }

    var password = $('passwordInput').value.trim();
    var minutes = expiryMinutes();

    creating = true;
    $('viewHome').inert = true;
    $('createBtn').disabled = true;
    $('createBtn').setAttribute('aria-busy', 'true');
    showStatus('Uploading files...', 'info');
    uploadBatch(state.files.slice()).then(function (uploaded) {
      // 2. Create the transfer session on the server.
      return api('/api/upload', {
        method: 'POST',
        body: {
          files: uploaded,
          expiry: state.expiry,
          customExpiryMinutes: state.customMinutes,
          password: password || undefined,
          oneTimeView: $('oneTimeView').checked,
          selfDestruct: $('selfDestruct').checked,
          hideFilename: $('hideFilenames').checked,
          allowDownload: !$('blockDownload').checked,
          customSlug: slug || undefined
        }
      }).then(function (res) {
        if (!res.ok) {
          var msg = (res.data && res.data.error) || 'Could not create the share.';
          if (/Slug already in use/i.test(msg)) msg = 'That link name is already in use. Pick another.';
          throw new Error(msg);
        }
        return { id: res.data.id, expiresAt: res.data.expiresAt, filesCount: uploaded.length };
      });
    }).then(function (info) {
      addHistory(info);
      resetForm();
      showStatus('');
      toast('Secure link created');
      navigate('#/s/' + info.id);
    }).catch(function (err) {
      showStatus(err && err.name === 'TimeoutError' ? 'Upload timed out. Check your connection and try again.'
        : 'Could not create the share: ' + (err && err.message ? err.message : 'storage error') + '.', 'error');
    }).finally(function () {
      creating = false;
      $('viewHome').inert = false;
      $('createBtn').removeAttribute('aria-busy');
      $('createBtn').disabled = !state.files.length;
    });
  }

  function resetForm() {
    state.files = [];
    renderFiles();
    $('passwordInput').value = '';
    $('slugInput').value = '';
    $('oneTimeView').checked = false;
    $('selfDestruct').checked = false;
    $('blockDownload').checked = false;
    $('hideFilenames').checked = false;
    updateProfile();
  }

  function addHistory(item) {
    var list = readHistory();
    list.unshift({
      id: item.id,
      createdAt: Date.now(),
      expiresAt: item.expiresAt,
      filesCount: item.filesCount,
      passwordProtected: false
    });
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
    renderHistory();
  }

  function readHistory() {
    try {
      var list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      if (!Array.isArray(list)) return [];
      var now = Date.now();
      return list.filter(function (item) { return item && item.expiresAt > now; });
    } catch (e) { return []; }
  }

  function renderHistory() {
    var list = readHistory();
    var wrap = $('historyList');
    wrap.innerHTML = '';
    $('historyEmpty').hidden = list.length > 0;

    list.forEach(function (item) {
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.className = 'history-item';
      link.href = '#/s/' + item.id;

      var main = document.createElement('span');
      main.className = 'history-item-main';
      var id = document.createElement('span');
      id.className = 'history-id';
      id.textContent = '/s/' + item.id;
      var meta = document.createElement('span');
      meta.className = 'history-meta';
      meta.textContent = item.filesCount + (item.filesCount === 1 ? ' file' : ' files') + ' · ' + (item.passwordProtected ? 'Password' : 'No password');
      main.appendChild(id);
      main.appendChild(meta);

      var time = document.createElement('span');
      time.className = 'history-time';
      time.textContent = fmtRemaining(item.expiresAt - Date.now());

      link.appendChild(main);
      link.appendChild(time);
      li.appendChild(link);
      wrap.appendChild(li);
    });
  }

  /* ---------- routing ---------- */
  function navigate(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  function route() {
    var match = location.hash.match(/^#\/s\/([A-Za-z0-9_-]+)$/);
    cleanupShare();
    if (match) {
      $('viewHome').hidden = true;
      $('viewShare').hidden = false;
      openShare(match[1]);
    } else {
      $('viewShare').hidden = true;
      $('viewHome').hidden = false;
      renderHistory();
      updateProfile();
    }
  }

  function cleanupShare() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    if (state.oneTimeTimer) { clearTimeout(state.oneTimeTimer); state.oneTimeTimer = null; }
    if (state.stageUrl) { URL.revokeObjectURL(state.stageUrl); state.stageUrl = null; }
    releaseUrls();
    state.current = null;
    state.activeIndex = 0;
    $('shareUnavailable').hidden = true;
    $('shareLoading').hidden = false;
    $('shareGate').hidden = true;
    $('shareContent').hidden = true;
    $('shareExpired').hidden = true;
    $('gatePassword').value = '';
    $('gateError').hidden = true;
  }

  /* ---------- share view ---------- */
  function openShare(id) {
    api('/api/share?id=' + encodeURIComponent(id)).then(function (res) {
      if (res.status === 401) {
        state.current = { id: id, passwordRequired: true };
        $('shareLoading').hidden = true;
        $('shareGate').hidden = false;
        $('gatePassword').focus();
        return;
      }
      if (!res.ok || !res.data) {
        if (res.status === 404 || res.status === 410) {
          if (res.data && res.data.error === 'Transfer expired') showExpired();
          else if (res.data && res.data.error === 'Transfer not found') {
            showUnavailable('This transfer could not be found. It may not have been saved correctly. Create a new transfer.');
          } else showUnavailable();
        }
        else showUnavailable();
        return;
      }
      state.current = res.data;
      renderShare();
    }).catch(showUnavailable);
  }

  function showUnavailable(message) {
    $('shareLoading').hidden = true;
    $('shareGate').hidden = true;
    $('shareUnavailable').hidden = false;
    $('shareUnavailableMessage').textContent = message || 'Check your connection or try again in a moment.';
  }

  function showExpired() {
    $('shareLoading').hidden = true;
    $('shareGate').hidden = true;
    $('shareContent').hidden = true;
    $('shareExpired').hidden = false;
  }

  function renderShare() {
    var record = state.current;
    $('shareLoading').hidden = true;
    $('shareGate').hidden = true;
    $('shareExpired').hidden = true;
    $('shareContent').hidden = false;

    $('assetCount').textContent = record.files.length + (record.files.length === 1 ? ' ASSET' : ' ASSETS');
    $('deleteBtn').hidden = !record.canDelete;
    $('secPassword').textContent = record.password ? 'Protected' : 'None';
    $('secOneTime').textContent = record.oneTimeView ? 'On' : 'Off';
    $('secDownload').textContent = record.allowDownload ? 'Allowed' : 'Blocked';
    $('secNames').textContent = record.hideFilename ? 'Hidden' : 'Original';
    $('secExpiry').textContent = fmtMinutes(Math.max(1, Math.round((record.expiresAt - Date.now()) / 60000)));
    $('downloadBtn').disabled = !record.allowDownload;
    $('downloadBtn').title = record.allowDownload ? '' : 'Downloads are disabled for this transfer';

    renderThumbs();
    selectAsset(0);
    updateCountdown();
    state.timer = setInterval(updateCountdown, 1000);
  }

  function imageUrl(file) {
    return API_BASE + '/api/share?id=' + encodeURIComponent(state.current.id)
      + '&action=image&fileId=' + encodeURIComponent(file.id);
  }

  function displayName(file, index) {
    return file.name || ('Asset_' + (index + 1) + '.' + ((file.type.split('/').pop()) || 'bin'));
  }

  function renderThumbs() {
    var record = state.current;
    var strip = $('thumbStrip');
    strip.innerHTML = '';
    record.files.forEach(function (file, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn' + (index === 0 ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      btn.setAttribute('aria-label', displayName(file, index));
      if (file.type.indexOf('video/') === 0) {
        var v = document.createElement('video');
        v.src = imageUrl(file);
        v.muted = true;
        v.playsInline = true;
        v.setAttribute('data-type', file.type);
        btn.appendChild(v);
      } else {
        var i = document.createElement('img');
        i.setAttribute('data-type', file.type);
        i.src = imageUrl(file);
        i.alt = '';
        btn.appendChild(i);
      }
      btn.addEventListener('click', function () { selectAsset(index); });
      strip.appendChild(btn);
    });
  }

  function selectAsset(index) {
    var record = state.current;
    if (!record) return;
    var file = record.files[index];
    if (!file) return;
    state.activeIndex = index;

    var image = $('stageImage');
    var video = $('stageVideo');
    var placeholder = $('stagePlaceholder');
    image.hidden = true;
    video.hidden = true;
    video.pause();
    placeholder.hidden = true;
    image.removeAttribute('src');
    video.removeAttribute('src');

    var url = imageUrl(file);
    if (file.type.indexOf('video/') === 0) {
      video.src = url;
      video.hidden = false;
    } else {
      image.src = url;
      image.alt = displayName(file, index);
      image.hidden = false;
    }

    Array.prototype.forEach.call(document.querySelectorAll('.thumb-btn'), function (btn, i) {
      var on = i === index;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function updateCountdown() {
    var record = state.current;
    if (!record) return;
    var left = record.expiresAt - Date.now();
    if (left <= 0) {
      clearInterval(state.timer);
      state.timer = null;
      toast('Transfer expired');
      showExpired();
      return;
    }
    $('shareExpiry').textContent = 'Expires in ' + fmtRemaining(left);
  }

  function downloadCurrent() {
    var record = state.current;
    if (!record || !record.allowDownload) return;
    var file = record.files[state.activeIndex];
    if (!file) return;
    var a = document.createElement('a');
    a.href = imageUrl(file) + '&download=true';
    a.download = displayName(file, state.activeIndex);
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Download started');
  }

  function deleteCurrent() {
    var record = state.current;
    if (!record) return;
    confirmDialog('Delete this transfer now? The link will stop working.', function () {
      api('/api/share?id=' + encodeURIComponent(record.id) + '&action=delete', { method: 'POST', body: {} }).then(function (res) {
        if (res.ok) {
          toast('Transfer deleted');
          navigate('#/');
        } else {
          showStatus('Could not delete the transfer.', 'error');
        }
      }).catch(function () {
        showStatus('Could not delete the transfer.', 'error');
      });
    });
  }

  function copyLink() {
    var record = state.current;
    if (!record) return;
    var url = shareLink(record.id);
    var done = function () { toast('Share link copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { promptDialog('Copy this link', url); });
    } else {
      promptDialog('Copy this link', url);
    }
  }

  function shareMenuUrl() {
    var record = state.current;
    if (!record) return '';
    return shareLink(record.id);
  }

  function shareViaEmail() {
    var url = shareMenuUrl();
    if (!url) return;
    var subject = encodeURIComponent('Expiring File Share — files for you');
    var body = encodeURIComponent('Here is a link to the files I want to share with you:\n\n' + url + '\n\nIt expires automatically.');
    window.open('mailto:?subject=' + subject + '&body=' + body, '_blank');
  }

  function shareViaWhatsapp() {
    var url = shareMenuUrl();
    if (!url) return;
    var text = encodeURIComponent('Here is a share link for you: ' + url);
    window.open('https://wa.me/?text=' + text, '_blank', 'noopener,noreferrer');
  }

  function bindShareMenu() {
    var shareBtn = $('shareBtn');
    var menu = $('shareMenu');
    if (!shareBtn || !menu) return;
    shareBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      menu.hidden = !menu.hidden;
    });
    document.addEventListener('click', function () { menu.hidden = true; });
    var emailBtn = $('shareEmailBtn');
    var waBtn = $('shareWhatsappBtn');
    var copyBtn = $('shareCopyBtn');
    if (emailBtn) emailBtn.addEventListener('click', function (event) { event.preventDefault(); menu.hidden = true; shareViaEmail(); });
    if (waBtn) waBtn.addEventListener('click', function () { menu.hidden = true; shareViaWhatsapp(); });
    if (copyBtn) copyBtn.addEventListener('click', function (event) { event.preventDefault(); menu.hidden = true; copyLink(); });
  }

  /* ---------- events ---------- */
  function bindHome() {
    var dropArea = $('dropArea');
    var input = $('fileInput');

    input.addEventListener('change', function () {
      addFiles(input.files);
      input.value = '';
    });

    $('chooseBtn').addEventListener('click', function (event) {
      event.stopPropagation();
      input.click();
    });

    dropArea.addEventListener('click', function () { input.click(); });
    dropArea.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        input.click();
      }
    });
    ['dragenter', 'dragover'].forEach(function (type) {
      dropArea.addEventListener(type, function (event) {
        event.preventDefault();
        dropArea.classList.add('active');
      });
    });
    ['dragleave', 'dragend', 'drop'].forEach(function (type) {
      dropArea.addEventListener(type, function (event) {
        event.preventDefault();
        dropArea.classList.remove('active');
      });
    });
    dropArea.addEventListener('drop', function (event) {
      if (event.dataTransfer && event.dataTransfer.files) addFiles(event.dataTransfer.files);
    });

    document.addEventListener('paste', function (event) {
      if ($('viewHome').hidden) return;
      var items = event.clipboardData && event.clipboardData.items;
      if (!items) return;
      var files = [];
      for (var i = 0; i < items.length; i += 1) {
        if (items[i].type.indexOf('image/') === 0) {
          var file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }
      if (files.length) addFiles(files);
    });

    $('createBtn').addEventListener('click', createShare);
  }

  function bindShare() {
    $('gateForm').addEventListener('submit', function (event) {
      event.preventDefault();
      var record = state.current;
      if (!record) return;
      var attempt = $('gatePassword').value;
      api('/api/share?id=' + encodeURIComponent(record.id) + '&action=verify', {
        method: 'POST',
        body: { password: attempt }
      }).then(function (res) {
        if (res.ok) {
          $('gateError').hidden = true;
          openShare(record.id);
        } else if (res.status === 401 || res.status === 429) {
          $('gateError').textContent = res.status === 429 ? 'Too many checks. Wait a minute and try again.' : 'Incorrect password. Please try again.';
          $('gateError').hidden = false;
          $('gatePassword').select();
        } else if (res.status === 404 || res.status === 410) {
          showExpired();
        } else {
          showUnavailable();
        }
      }).catch(showUnavailable);
    });

    $('retryShare').addEventListener('click', route);
    $('copyLinkBtn').addEventListener('click', copyLink);
    $('downloadBtn').addEventListener('click', downloadCurrent);
    $('deleteBtn').addEventListener('click', deleteCurrent);

    window.addEventListener('hashchange', route);
  }

  function init() {
    bindHome();
    bindShare();
    bindShareMenu();
    bindSettings();
    pruneExpired();
    renderFiles();
    renderHistory();
    updateProfile();
    route();
    setInterval(function () {
      if ($('viewHome').hidden) return;
      renderHistory();
    }, 10000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

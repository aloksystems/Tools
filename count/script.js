(function () {
  "use strict";

  const STORAGE_KEY = "single-counter-timestamp-v1";

  const countValue   = document.getElementById("countValue");
  const plusBtn      = document.getElementById("plusBtn");
  const minusBtn     = document.getElementById("minusBtn");
  const counterCard  = document.getElementById("counterCard");
  const historyList  = document.getElementById("historyList");
  const historyEmpty = document.getElementById("historyEmpty");
  const clearBtn     = document.getElementById("clearHistory");
  const resetBtn     = document.getElementById("resetAll");
  const summaryCount = document.getElementById("summaryCount");
  const summaryChanges = document.getElementById("summaryChanges");
  const summaryLast  = document.getElementById("summaryLast");

  /* Modal elements */
  const modalOverlay = document.getElementById("modalOverlay");
  const modalTitle   = document.getElementById("modalTitle");
  const modalText    = document.getElementById("modalText");
  const modalCancel  = document.getElementById("modalCancel");
  const modalConfirm = document.getElementById("modalConfirm");

  /* ---------------- Custom Modal ---------------- */
  let onConfirm = null;

  function openModal(title, text, callback) {
    modalTitle.textContent = title;
    modalText.textContent = text;
    onConfirm = callback;
    modalOverlay.classList.add("show");
    modalOverlay.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modalOverlay.classList.remove("show");
    modalOverlay.setAttribute("aria-hidden", "true");
    onConfirm = null;
  }

  modalCancel.addEventListener("click", closeModal);

  modalConfirm.addEventListener("click", () => {
    const cb = onConfirm;
    closeModal();
    if (typeof cb === "function") cb();
  });

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOverlay.classList.contains("show")) {
      closeModal();
    }
  });

  /* ---------------- State ---------------- */
  function freshState() {
    return { count: 0, history: [] };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && typeof data.count === "number") {
          return {
            count: data.count,
            history: Array.isArray(data.history) ? data.history : []
          };
        }
      }
    } catch (e) { /* ignore */ }
    return freshState();
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  /* ---------------- Logic ---------------- */
  function change(delta) {
    const old = state.count;
    let next = old + delta;
    if (next < 0) next = 0;
    if (next === old) return;

    state.count = next;
    state.history.push({
      type: delta > 0 ? "plus" : "minus",
      after: next,
      time: new Date().toISOString()
    });

    animate(delta > 0 ? "plus" : "minus");
    render();
    saveState();
  }

  function clearHistory() {
    if (state.history.length === 0) return;
    openModal(
      "Clear history?",
      "The entire history will be removed. The count will stay the same.",
      () => {
        state.history = [];
        render();
        saveState();
      }
    );
  }

  function resetAll() {
    if (state.count === 0 && state.history.length === 0) return;
    openModal(
      "Reset everything?",
      "Both the count and the history will be reset to zero.",
      () => {
        state = freshState();
        render();
        saveState();
      }
    );
  }

  /* ---------------- Animation ---------------- */
  function animate(type) {
    countValue.classList.remove("bump");
    void countValue.offsetWidth;
    countValue.classList.add("bump");
    setTimeout(() => countValue.classList.remove("bump"), 180);

    counterCard.classList.remove("flash-plus", "flash-minus");
    void counterCard.offsetWidth;
    counterCard.classList.add(type === "plus" ? "flash-plus" : "flash-minus");
    setTimeout(() => counterCard.classList.remove("flash-plus", "flash-minus"), 350);

    const f = document.createElement("span");
    f.className = "float " + type;
    f.textContent = type === "plus" ? "+1" : "-1";
    counterCard.appendChild(f);
    setTimeout(() => f.remove(), 700);
  }

  /* ---------------- Helpers ---------------- */
  function formatTime(iso) {
    const d = new Date(iso);
    const date = d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
    const time = d.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit", second:"2-digit", hour12:true });
    return date + " - " + time;
  }

  /* ---------------- Render ---------------- */
  function render() {
    countValue.textContent = state.count;
    countValue.style.color = state.count === 0 ? "var(--muted)" : "var(--accent)";

    plusBtn.disabled = false;
    minusBtn.disabled = state.count === 0;

    historyList.innerHTML = "";
    const list = state.history.slice().reverse();

    if (list.length === 0) {
      historyEmpty.style.display = "inline";
    } else {
      historyEmpty.style.display = "none";
      list.forEach(item => {
        const li = document.createElement("li");
        li.className = "history-item";

        const tag = document.createElement("span");
        tag.className = "tag " + item.type;
        tag.textContent = item.type === "plus" ? "+" : "-";

        const info = document.createElement("div");
        info.className = "item-info";

        const action = document.createElement("span");
        action.className = "item-action";
        action.innerHTML =
          (item.type === "plus" ? "Incremented" : "Decremented") +
          " <span class='after'>→ " + item.after + "</span>";

        const time = document.createElement("span");
        time.className = "item-time";
        time.textContent = formatTime(item.time);

        info.append(action, time);
        li.append(tag, info);
        historyList.appendChild(li);
      });
    }

    clearBtn.disabled = state.history.length === 0;
    resetBtn.disabled = state.count === 0 && state.history.length === 0;

    summaryCount.textContent = state.count;
    summaryChanges.textContent = state.history.length;
    summaryLast.textContent = state.history.length
      ? formatTime(state.history[state.history.length - 1].time)
      : "—";
  }

  /* ---------------- Events ---------------- */
  plusBtn.addEventListener("click", () => change(+1));
  minusBtn.addEventListener("click", () => change(-1));
  clearBtn.addEventListener("click", clearHistory);
  resetBtn.addEventListener("click", resetAll);

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (modalOverlay.classList.contains("show")) return;

    if (e.key === "+" || e.key === "=" || e.key === "ArrowUp") {
      e.preventDefault();
      change(+1);
    } else if (e.key === "-" || e.key === "_" || e.key === "ArrowDown") {
      e.preventDefault();
      change(-1);
    }
  });

  /* ---------------- Init ---------------- */
  render();
})();
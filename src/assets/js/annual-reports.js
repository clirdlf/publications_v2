(() => {
  const root = document.querySelector("[data-annual-browser]");
  if (!root) return;
  const input = root.querySelector("[data-annual-search]");
  const controls = root.querySelector("[data-annual-controls]");
  const status = root.querySelector("[data-annual-status]");
  const empty = root.querySelector("[data-annual-empty]");
  const clear = root.querySelector("[data-annual-clear]");
  const emptyClear = root.querySelector("[data-annual-empty-clear]");
  if (!input || !controls || !status || !empty) return;
  const cards = [...root.querySelectorAll("[data-annual-card]")];
  const groups = [...root.querySelectorAll("[data-annual-group]")];
  const links = [...root.querySelectorAll("[data-annual-link]")];
  const normalize = (text) => text.trim().toLocaleLowerCase().replace(/[–—]/g, "-").replace(/\s*-\s*/g, "-");

  function render() {
    const query = normalize(input.value);
    let count = 0;
    for (const card of cards) {
      card.hidden = !normalize(card.dataset.search || "").includes(query);
      if (!card.hidden) count += 1;
    }
    for (const group of groups) {
      const visible = [...group.querySelectorAll("[data-annual-card]")].filter((card) => !card.hidden).length;
      group.hidden = visible === 0;
      const link = links.find((entry) => entry.dataset.decade === group.dataset.decade);
      if (link) {
        link.hidden = visible === 0;
        const counter = link.querySelector("[data-annual-count]");
        if (counter) counter.textContent = String(visible);
      }
    }
    status.textContent = `${count} of ${cards.length} records shown.`;
    empty.hidden = count !== 0;
  }

  function update() {
    render();
    const url = new URL(window.location.href);
    const query = input.value.trim();
    if (query) url.searchParams.set("q", query); else url.searchParams.delete("q");
    try { history.replaceState(null, "", url); } catch { /* Filtering still works if history is unavailable. */ }
  }

  function restore() {
    input.value = new URL(window.location.href).searchParams.get("q") || "";
    render();
  }

  function reset() {
    input.value = "";
    update();
    input.focus();
  }

  input.addEventListener("input", update);
  clear?.addEventListener("click", reset);
  emptyClear?.addEventListener("click", reset);
  window.addEventListener("popstate", restore);
  window.addEventListener("pageshow", restore);
  restore();
  controls.hidden = false;
})();

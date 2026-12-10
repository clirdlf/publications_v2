(() => {
  for (const root of document.querySelectorAll("[data-citation-root]")) {
    const select = root.querySelector("[data-citation-style]");
    const output = root.querySelector("[data-citation-output]");
    const status = root.querySelector("[data-citation-status]");
    const copy = root.querySelector("[data-citation-copy]");
    const controls = root.querySelector("[data-citation-controls]");
    const source = root.querySelector("[data-citation-source]");
    if (!select || !output || !status || !copy || !controls || !source) continue;
    let citations;
    try {
      citations = JSON.parse(source.textContent);
      if (!["chicago", "mla", "harvard", "vancouver"].every((key) =>
        typeof citations?.[key]?.text === "string" && citations[key].text.trim())) continue;
    } catch { continue; }

    let revision = 0;
    let timer;
    let active;
    const basicMessage = "Basic citation; check style requirements.";
    const qualification = () => active.basic ? basicMessage : "";
    const render = () => {
      const next = citations[select.value];
      if (!next) return;
      revision += 1;
      clearTimeout(timer);
      active = next;
      output.textContent = active.text;
      status.textContent = qualification();
      copy.dataset.copied = "false";
    };
    select.addEventListener("change", render);
    copy.addEventListener("click", async () => {
      const startedAt = revision;
      try {
        await navigator.clipboard.writeText(active.text);
        if (startedAt !== revision) return;
        status.textContent = ["Citation copied.", qualification()].filter(Boolean).join(" ");
        copy.dataset.copied = "true";
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (startedAt !== revision) return;
          copy.dataset.copied = "false";
          status.textContent = qualification();
        }, 1500);
      } catch {
        if (startedAt !== revision) return;
        status.textContent = ["Copy failed. Select the text and copy manually.", qualification()].filter(Boolean).join(" ");
        copy.dataset.copied = "false";
      }
    });
    render();
    controls.hidden = false;
    copy.hidden = false;
  }
})();

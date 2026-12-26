// Behaviour for the standalone lesson. Plain script, placed inside the page by build.mjs.
// It makes no network request and stores nothing.
(() => {
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  let lang = "ms";
  let slide = 0;
  let opener = null;
  const screen = () => document.querySelector(`[data-lang="${lang}"]`);

  function setLang(next) {
    const tab = document.querySelector(`[data-lang="${lang}"] [data-tab][aria-selected="true"]`)?.dataset.tab;
    lang = next === "en" ? "en" : "ms";
    document.documentElement.lang = lang;
    for (const s of all("[data-lang]")) s.hidden = s.dataset.lang !== lang;
    setPart("summary");
    if (tab) setTab(tab);
  }
  function setTab(name, focus) {
    for (const b of all("[data-tab]", screen())) {
      const on = b.dataset.tab === name;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
    for (const p of all("[data-panel]", screen())) p.hidden = p.dataset.panel !== name;
  }
  function setPart(part) {
    for (const p of all("[data-part]")) p.toggleAttribute("data-chosen", p.dataset.part === `${lang}-${part}`);
  }
  const dialog = () => screen().querySelector("[data-slides]");
  function showSlide(n) {
    const slides = all("[data-slide]", dialog());
    slide = Math.max(0, Math.min(n, slides.length - 1));
    slides.forEach((s, i) => (s.hidden = i !== slide));
    dialog().querySelector("[data-counter]").textContent = String(slide + 1);
    dialog().querySelector("[data-previous]").disabled = slide === 0;
    dialog().querySelector("[data-next]").disabled = slide === slides.length - 1;
  }
  function closeSlides() {
    dialog().hidden = true;
    opener?.focus();
  }
  function downloadPptx() {
    const holder = document.getElementById("pptx");
    const bytes = Uint8Array.from(atob(holder.textContent.trim()), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = holder.dataset.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.setLang) {
      setLang(b.dataset.setLang);
      screen().querySelector(`[data-set-lang="${lang}"]`).focus();
    } else if (b.dataset.tab) setTab(b.dataset.tab);
    else if (b.dataset.printPart) {
      setPart(b.dataset.printPart);
      window.print();
    } else if ("openSlides" in b.dataset) {
      opener = b;
      dialog().hidden = false;
      showSlide(0);
      dialog().focus();
    } else if ("closeSlides" in b.dataset) closeSlides();
    else if ("previous" in b.dataset) showSlide(slide - 1);
    else if ("next" in b.dataset) showSlide(slide + 1);
    else if ("downloadPptx" in b.dataset) downloadPptx();
    else if (b.closest('[data-panel="summary"]')) setTab("decision", true); // "see the full task"
  });
  document.addEventListener("keydown", (e) => {
    if (!dialog().hidden) {
      if (e.key === "Escape") closeSlides();
      else if (["ArrowRight", "PageDown"].includes(e.key)) {
        e.preventDefault();
        showSlide(slide + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        showSlide(slide - 1);
      } else if (e.key === "Tab") {
        const f = all("button:not([disabled])", dialog());
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    if (!e.target.dataset?.tab) return;
    const tabs = all("[data-tab]", screen());
    const i = tabs.indexOf(e.target);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setTab(tabs[(to + tabs.length) % tabs.length].dataset.tab, true);
  });

  // "#print=worksheet&lang=en" picks a part, so build.mjs can make the PDFs.
  const start = new URLSearchParams(location.hash.slice(1));
  setLang(start.get("lang") ?? "ms");
  if (start.get("print")) setPart(start.get("print"));
})();

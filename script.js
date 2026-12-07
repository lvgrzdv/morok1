(() => {
  const poster = document.getElementById("poster");
  const field = document.getElementById("code-field");
  const layers = [
    document.getElementById("digits-red"),
    document.getElementById("digits-bright"),
    document.getElementById("digits-mid"),
    document.getElementById("digits-dim")
  ];
  const glyphs = "0123456789ABCDEFアイウエオカキクケコ";
  let resizeFrame = 0;

  function seeded(index, salt) {
    const x = Math.sin((index + 1) * 127.1 + salt * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildCode() {
    const width = Math.max(document.documentElement.clientWidth, 320);
    const height = Math.max(poster.scrollHeight, window.innerHeight);
    const cellWidth = width < 500 ? 8 : width < 900 ? 10 : 13;
    const cellHeight = width < 500 ? 13 : 17;
    const cols = Math.ceil(width / cellWidth) + 2;
    const rows = Math.ceil(height / cellHeight) + 2;
    field.style.setProperty("--code-cols", cols);
    layers.forEach((layer, layerIndex) => {
      const fragment = document.createDocumentFragment();
      const total = cols * rows;
      for (let i = 0; i < total; i++) {
        const cell = document.createElement("span");
        cell.className = "code-cell";
        const density = (i % cols) / cols;
        const vertical = Math.floor(i / cols) / rows;
        const chance = [0.34, 0.30, 0.42, 0.5][layerIndex];
        let value = "";
        const count = width < 500 ? 2 : 3;
        for (let j = 0; j < count; j++) {
          const n = Math.floor(seeded(i * 7 + j, layerIndex + 1) * glyphs.length);
          value += glyphs[n];
        }
        const fade = vertical < .13 ? .55 : vertical > .72 ? 1 : .72;
        cell.textContent = value;
        cell.style.opacity = seeded(i, layerIndex + 8) > chance ? (0.25 + seeded(i, layerIndex + 15) * .75) * fade : 0;
        if (layerIndex === 0 && seeded(i, 23) > .86) cell.style.transform = "translateX(2px)";
        if (layerIndex === 1 && seeded(i, 29) > .91) cell.textContent = "█" + value.slice(1);
        fragment.appendChild(cell);
      }
      layer.replaceChildren(fragment);
    });
  }

  function scheduleBuild() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(buildCode);
  }

  buildCode();
  window.addEventListener("resize", scheduleBuild, { passive: true });
  window.addEventListener("orientationchange", scheduleBuild, { passive: true });

  const toggle = document.getElementById("glitch-toggle");
  toggle.addEventListener("click", () => {
    const off = poster.classList.toggle("glitch-off");
    toggle.setAttribute("aria-pressed", String(!off));
    toggle.querySelector(".toggle-label").textContent = off ? "GLITCH: OFF" : "GLITCH: ON";
  });

  let lastBurst = 0;
  window.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = performance.now();
    if (now - lastBurst < 900) return;
    if (Math.random() > .985) {
      poster.classList.add("glitch-burst");
      window.setTimeout(() => poster.classList.remove("glitch-burst"), 180);
      lastBurst = now;
    }
  }, { passive: true });
})();
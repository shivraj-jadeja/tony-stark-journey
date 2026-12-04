// Scroll-driven background reactor and HUD.
// Performance (Dec 4 profile): per frame, JS writes transform / opacity directly on the handful of elements that
// move (ring rotation, core size, triangle, the coils that are changing, the HUD bar), and only when a value changed.
// It used to write a CSS variable (--p) that every reactor element inherited, so ~170 SVG elements were restyled on
// every scroll frame; and near the end it wrote the colour --live on :root every frame, which restyled the whole
// document (60 ms a frame at 4x CPU in the Loom chapter). Now the colour shift is written on the reactor and HUD only,
// and the page's own accents (eyebrows, bridges) switch to Doom green once, with a class on <html>.
// Chapter labels come from an IntersectionObserver instead of measuring sections on every scroll.
const NS = "http://www.w3.org/2000/svg";
const COILS = 12;
const DOOM_FROM = 0.8, DOOM_TO = 0.9;

export function initScrollReactor() {
  const root = document.documentElement;
  const reactor = document.getElementById("reactor-bg"), hud = document.querySelector(".hud");
  const tone = [reactor, hud].filter(Boolean);
  const coils = document.getElementById("rbCoils");
  const ticks = document.getElementById("rbTicks");
  const pct = document.getElementById("hudPct");
  const year = document.getElementById("hudYear");
  const label = document.getElementById("hudLabel");

  // static geometry, built once
  const arc = d3.arc().innerRadius(138).outerRadius(170).cornerRadius(2);
  for (let i = 0; i < COILS; i++) {
    const a0 = (i / COILS) * 2 * Math.PI + 0.06, a1 = ((i + 1) / COILS) * 2 * Math.PI - 0.06;
    for (const cls of ["coil-bed", "coil"]) {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", arc({ startAngle: a0, endAngle: a1 }));
      p.setAttribute("class", cls);
      coils.appendChild(p);
    }
  }
  for (let i = 0; i < 72; i++) {
    const l = document.createElementNS(NS, "line");
    l.setAttribute("y1", -120);
    l.setAttribute("y2", i % 6 ? -127 : -134);
    l.setAttribute("transform", `rotate(${i * 5})`);
    l.setAttribute("class", "stroke");
    l.setAttribute("stroke-width", 1.4);
    ticks.appendChild(l);
  }

  // moving parts, written directly (no inherited variable)
  const ringA = reactor.querySelector(".ticks"), ringB = reactor.querySelector(".inner");
  const tri = reactor.querySelector(".tri"), core = reactor.querySelector(".core"), bar = hud?.querySelector(".bar i");
  const coilEls = [...coils.querySelectorAll(".coil")], coilOp = coilEls.map(() => -1);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const r3 = v => Math.round(v * 1000) / 1000;
  const toDoom = d3.interpolateRgb("#5fd8ff", "#3f8a4e");
  let lastP = -1, lastPct = -1, lastMix = -1, lastOp = -1, lastTri = -1, doomTone = false, queued = false;
  const frame = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (Math.abs(p - lastP) < 0.0005) return;
    lastP = p;
    const op = r3(.55 - .4 * Math.min(p * 12.5, 1));
    if (op !== lastOp) { reactor.style.opacity = op; lastOp = op; }
    ringA.style.transform = `rotate(${r3(p * 540)}deg)`;
    ringB.style.transform = `rotate(${r3(p * -900)}deg)`;
    core.style.transform = `scale(${r3(.75 + p * .45)})`;
    const t = r3(clamp((p - .3) * 8, 0, 1));
    if (t !== lastTri) { tri.style.opacity = t; lastTri = t; }
    coilEls.forEach((c, i) => {   // only the one or two coils that are lighting up change
      const o = r3(clamp((p * 12 - i) * 3, .08, .95));
      if (o !== coilOp[i]) { c.style.opacity = o; coilOp[i] = o; }
    });
    if (bar) bar.style.transform = `scaleX(${r3(p)})`;
    const n = Math.round(p * 100);
    if (n !== lastPct) { lastPct = n; pct.textContent = String(n).padStart(3, "0") + "%"; }
    const mix = Math.min(1, Math.max(0, (p - DOOM_FROM) / (DOOM_TO - DOOM_FROM)));
    if (Math.abs(mix - lastMix) > 0.02 || (mix !== lastMix && (mix === 0 || mix === 1))) {
      lastMix = mix;
      const c = toDoom(mix);
      for (const el of tone) el.style.setProperty("--live", c);   // reactor + HUD subtrees only
    }
    const dt = doomTone ? mix > 0.3 : mix > 0.6;   // page accents: one switch, with hysteresis
    if (dt !== doomTone) { doomTone = dt; root.classList.toggle("doom-tone", dt); }
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request, { passive: true });
  frame();

  // HUD chapter: the last section whose top has crossed the middle of the screen
  const chapters = [...document.querySelectorAll("main [data-year]")];
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    const cur = chapters.filter(c => visible.has(c)).pop() || chapters[0];
    year.textContent = cur.dataset.year;
    label.textContent = cur.dataset.label;
  }, { rootMargin: "0px 0px -50% 0px" });
  chapters.forEach(c => io.observe(c));
}

// Scroll scenes: the two stills that bookend the story move with the scroll.
//   Hero   the hero is pinned (css .hero-track / .hero-pin) for about one screen. Over that screen Tony's arms rise
//          10 degrees into the pose of the still, and the Jericho warheads go off along the ridge, left to right.
//   Doom   while the epilogue image scrolls in, the Doombots rise from below the frame, Doom turns to face the reader
//          and spreads his arms. Everything is in place by the time the whole image is on screen.
// Both play backwards when scrolling up, and both end exactly on the original still.
// Layers are cut from the stills (assets/img/anim/, recipe in Handoffs/2026-12-04-shivraj-story-flow.md).
// Performance (Rule.md §5): positions are measured on resize and when <main> changes height, never in the scroll
// handler. Each frame writes only transform and opacity on a dozen layers (composited, no layout or paint), and only
// for a scene that is near the screen. Reduced motion: no pin, no movement, final pose (css/base.css).
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - (1 - t) ** 3;
const f2 = v => Math.round(v * 1000) / 1000;
// The scroll position is read in the scroll event, where layout is already clean, and only used in the frame. Reading
// scrollY inside the frame, after the reactor has written its CSS variable, forced a style recalc every frame.
let y = 0;

function heroScene() {
  const el = document.getElementById("heroScene"), track = document.getElementById("heroTrack");
  if (!el || !track) return null;
  const pin = track.querySelector(".hero-pin");
  const armL = el.querySelector(".armL"), armR = el.querySelector(".armR"), wash = el.querySelector(".wash");
  const blasts = [...el.querySelectorAll("img.blast")].map(img => ({ img, flash: el.querySelector(`.flash[data-blast="${img.dataset.blast}"]`) }));
  let top = 0, len = 1, last = -1;
  return {
    el,
    measure() { top = track.getBoundingClientRect().top + scrollY; len = Math.max(1, track.offsetHeight - pin.offsetHeight); last = -1; },
    update(force) {
      const p = clamp01((y - top) / len);
      if (!force && Math.abs(p - last) < 0.0004) return;
      last = p;
      const a = 10 * (1 - smooth(seg(p, 0, 0.85)));          // arms: 10 degrees low at the top, the still's pose at 85%
      armL.style.transform = `rotate(${f2(-a)}deg)`;
      armR.style.transform = `rotate(${f2(a)}deg)`;
      let glow = 0;
      blasts.forEach((b, i) => {                              // warheads land left to right, each over 22% of the pin
        const t = seg(p, 0.08 + i * 0.15, 0.3 + i * 0.15);
        b.img.style.transform = `scale(${f2(0.25 + 0.75 * easeOut(t))})`;
        b.img.style.opacity = f2(clamp01(t * 4));
        const f = t <= 0 || t >= 1 ? 0 : t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;   // flash: fast up, slow fade
        b.flash.style.opacity = f2(0.9 * f);
        b.flash.style.transform = `scale(${f2(0.35 + 1.3 * easeOut(t))})`;
        glow = Math.max(glow, f);
      });
      wash.style.opacity = f2(0.22 * glow);
    }
  };
}

function doomScene() {
  const el = document.getElementById("doomScene");
  if (!el) return null;
  const botL = el.querySelector(".botL"), botR = el.querySelector(".botR"), fig = el.querySelector(".doom-fig");
  const armL = el.querySelector(".armL"), armR = el.querySelector(".armR");
  let top = 0, h = 1, vh = innerHeight, last = -1;
  return {
    el,
    measure() { const r = el.getBoundingClientRect(); top = r.top + scrollY; h = Math.max(1, r.height); vh = innerHeight; last = -1; },
    update(force) {
      // 0 when the image's top edge enters at the bottom of the screen, 1 when (nearly) all of it is on screen
      const p = clamp01((y + vh - top) / (Math.min(h, vh) * 0.92));
      if (!force && Math.abs(p - last) < 0.0004) return;
      last = p;
      botL.style.transform = `translateY(${f2(30 * (1 - easeOut(seg(p, 0, 0.85))))}%)`;
      botR.style.transform = `translateY(${f2(34 * (1 - easeOut(seg(p, 0.08, 0.95))))}%)`;
      const d = smooth(seg(p, 0.1, 1));
      fig.style.transform = `perspective(1400px) rotateY(${f2(14 * (1 - d))}deg) scale(${f2(0.94 + 0.06 * d)})`;
      const e = smooth(seg(p, 0.25, 1));
      armL.style.transform = `rotate(${f2(-16 * (1 - e))}deg)`;
      armR.style.transform = `rotate(${f2(22 * (1 - e))}deg)`;
    }
  };
}

export function initScrollScenes() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // css shows the final pose
  const scenes = [heroScene(), doomScene()].filter(Boolean);
  if (!scenes.length) return;
  const near = new Set();
  let queued = false;
  const frame = () => { queued = false; for (const s of near) s.update(false); };
  const request = () => { if (!queued && near.size) { queued = true; requestAnimationFrame(frame); } };
  const measure = () => { y = scrollY; for (const s of scenes) { s.measure(); s.update(true); } };
  measure();
  addEventListener("scroll", () => { y = scrollY; request(); }, { passive: true });
  addEventListener("resize", measure, { passive: true });
  let roQueued = false;   // lazy views change <main>'s height while the reader scrolls: re-measure once per frame at most
  new ResizeObserver(() => { if (!roQueued) { roQueued = true; requestAnimationFrame(() => { roQueued = false; measure(); }); } })
    .observe(document.querySelector("main"));
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const s = scenes.find(x => x.el === e.target);
      if (e.isIntersecting) near.add(s); else { near.delete(s); s.update(true); }   // settle the pose on the way out
    }
    request();
  }, { rootMargin: "60% 0px" });
  scenes.forEach(s => io.observe(s.el));
}

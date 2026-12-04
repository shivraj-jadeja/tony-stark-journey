// Scroll scenes: the opening and the epilogue play a few seconds of film, scrubbed by the scroll.
//   Hero   Iron Man (2008), the Jericho demonstration (3.3 s, 82 frames). The hero is pinned (css .hero-track /
//          .hero-pin) for about one screen; over it Tony raises his arms as the warheads land.
//   Doom   Avengers: Doomsday trailer (2.1 s, 50 frames). While the epilogue image scrolls in, Doom opens his arms
//          in front of the Doombots; the last frame is reached when the whole image is on screen.
// Both play backwards when scrolling up. Frames are WebP stills in assets/img/seq/<name>-<width>/NNN.webp, cut from
// Shivraj's clips (recipe in Handoffs/2026-12-04-shivraj-story-flow.md). A frame sequence on a canvas is used instead
// of seeking a <video>: video seeking on scroll stutters, while a decoded frame draws in well under a millisecond.
// Performance (Rule.md §5): sizes are measured on resize, never in the scroll handler; the scroll position is read
// in the scroll event and used in one rAF; a frame is drawn only when the frame index changes; canvas DPR is capped
// at 1.5. The hero frames load after the page has loaded, the Doom frames only when the epilogue gets near.
// Reduced motion: no pin and no scrubbing; the poster shows the last frame.
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
let y = 0;   // scroll position, read in the scroll event (layout is clean there), used in the frame

function sequence(fig) {
  const n = +fig.dataset.frames, base = fig.dataset.seq;
  const [px, py] = (fig.dataset.pos || "50% 50%").split(" ").map(s => parseFloat(s) / 100);
  const canvas = fig.querySelector("canvas"), poster = fig.querySelector("img");
  const ctx = canvas.getContext("2d", { alpha: false });
  // Each frame is fetched once as a Blob (encoded, ~25 KB) and decoded with createImageBitmap(blob), which decodes
  // off the main thread. Decoded bitmaps are kept only while the scene is near the screen and closed when it scrolls
  // away, so only one scene holds decoded frames at a time. (Drawing plain <img> frames made the browser discard and
  // re-decode them on the main thread during the scroll.)
  const blobs = new Array(n).fill(null), bits = new Array(n).fill(null);
  let width = 1280, started = false, active = false, shown = -1, want = 0, cw = 0, ch = 0, decoding = 0;
  const src = i => `${base}-${width}/${String(i + 1).padStart(3, "0")}.webp`;
  const nearest = i => {
    const ok = k => bits[k] && bits[k] !== "pending";
    for (let d = 0; d < n; d++) { if (ok(i - d)) return i - d; if (ok(i + d)) return i + d; }
    return -1;
  };
  function draw() {
    const i = nearest(want);
    if (i < 0 || i === shown || !cw) return;
    const b = bits[i];
    // object-fit: cover with object-position (px, py): the same crop as the poster <img> under the canvas
    const s = Math.max(cw / b.width, ch / b.height);
    const w = cw / s, h = ch / s;
    ctx.drawImage(b, (b.width - w) * px, (b.height - h) * py, w, h, 0, 0, cw, ch);
    if (shown === -1) canvas.classList.add("on");
    shown = i;
  }
  function decodeMore() {   // two decodes in flight, nearest to the wanted frame first
    while (active && decoding < 2) {
      let i = -1;
      for (let d = 0; d < n && i < 0; d++) {
        if (blobs[want - d] && !bits[want - d]) i = want - d;
        else if (blobs[want + d] && !bits[want + d]) i = want + d;
      }
      if (i < 0) return;
      decoding++;
      bits[i] = "pending";
      createImageBitmap(blobs[i]).then(b => {
        if (!active) { b.close(); bits[i] = null; return; }
        bits[i] = b;
        if (shown < 0 || Math.abs(i - want) < Math.abs(shown - want)) { if (shown >= 0) shown = -2; draw(); }
      }).catch(() => { bits[i] = null; }).finally(() => { decoding--; decodeMore(); });
    }
  }
  return {
    load() {   // 4 requests at a time; the first and the last frame come first
      if (started) return;
      started = true;
      const order = [0, n - 1, ...Array.from({ length: n - 2 }, (_, k) => k + 1)];
      let next = 0;
      const pump = () => {
        if (next >= order.length) return;
        const i = order[next++];
        fetch(src(i)).then(r => (r.ok ? r.blob() : Promise.reject(r.status)))
          .then(b => { blobs[i] = b; decodeMore(); }).catch(() => {}).finally(pump);
      };
      for (let k = 0; k < 4; k++) pump();
    },
    measure() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.round(fig.clientWidth * dpr), h = Math.round(fig.clientHeight * dpr);
      if (w !== cw || h !== ch) { cw = canvas.width = w; ch = canvas.height = h; if (shown >= 0) shown = -2; }
      if (!started) width = cw > 760 ? 1280 : 640;   // pick the frame size once, before loading
      draw();
    },
    activate(on) {
      if (on === active) return;
      active = on;
      if (on) decodeMore(); else bits.forEach((b, i) => { if (b && b !== "pending") { b.close(); bits[i] = null; } });
    },
    show(p) { want = Math.round(clamp01(p) * (n - 1)); draw(); decodeMore(); },
    poster() { if (!poster) return; poster.removeAttribute("srcset"); poster.src = src(n - 1); }
  };
}

function heroScene() {
  const fig = document.getElementById("heroScene"), track = document.getElementById("heroTrack");
  if (!fig || !track) return null;
  const pin = track.querySelector(".hero-pin"), seq = sequence(fig);
  let top = 0, len = 1;
  return {
    el: fig, seq,
    measure() { top = track.getBoundingClientRect().top + scrollY; len = Math.max(1, track.offsetHeight - pin.offsetHeight); seq.measure(); },
    update() { seq.show((y - top) / (len * 0.9)); }   // the last frame holds for the final tenth of the pin
  };
}

function doomScene() {
  const fig = document.getElementById("doomScene");
  if (!fig) return null;
  const seq = sequence(fig);
  let top = 0, h = 1, vh = innerHeight;
  return {
    el: fig, seq,
    measure() { const r = fig.getBoundingClientRect(); top = r.top + scrollY; h = Math.max(1, r.height); vh = innerHeight; seq.measure(); },
    // 0 when the image's top edge enters at the bottom of the screen, 1 when (nearly) all of it is on screen
    update() { seq.show((y + vh - top) / (Math.min(h, vh) * 0.92)); }
  };
}

export function initScrollScenes() {
  const scenes = [heroScene(), doomScene()].filter(Boolean);
  if (!scenes.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scenes.forEach(s => s.seq.poster()); return; }
  const near = new Set();
  let queued = false;
  const frame = () => { queued = false; for (const s of near) s.update(); };
  const request = () => { if (!queued && near.size) { queued = true; requestAnimationFrame(frame); } };
  const measure = () => { y = scrollY; for (const s of scenes) { s.measure(); s.update(); } };
  measure();
  addEventListener("scroll", () => { y = scrollY; request(); }, { passive: true });
  addEventListener("resize", measure, { passive: true });
  let roQueued = false;   // lazy views change <main>'s height while the reader scrolls: re-measure once per frame at most
  new ResizeObserver(() => { if (!roQueued) { roQueued = true; requestAnimationFrame(() => { roQueued = false; measure(); }); } })
    .observe(document.querySelector("main"));
  // hero frames: once the page has loaded. Doom frames: when the epilogue is within about two screens.
  const hero = scenes.find(s => s.el.id === "heroScene"), doom = scenes.find(s => s.el.id === "doomScene");
  if (hero) { if (document.readyState === "complete") hero.seq.load(); else addEventListener("load", () => hero.seq.load(), { once: true }); }
  if (doom) {
    const pre = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { pre.disconnect(); doom.seq.load(); } }, { rootMargin: "200% 0px" });
    pre.observe(doom.el);
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const s = scenes.find(x => x.el === e.target);
      if (e.isIntersecting) { near.add(s); s.seq.activate(true); }
      else { near.delete(s); s.update(); s.seq.activate(false); }   // settle the frame on the way out, free the bitmaps
    }
    request();
  }, { rootMargin: "60% 0px" });
  scenes.forEach(s => io.observe(s.el));
}

// Scroll scenes: the opening and the epilogue play a few seconds of film, scrubbed by the scroll.
//   Hero   Iron Man (2008), the Jericho demonstration (3.3 s, 82 frames). The hero is pinned (css .hero-track /
//          .hero-pin) for about one screen; over it Tony raises his arms as the warheads land.
//   Doom   Avengers: Doomsday trailer (2.1 s, 50 frames). While the epilogue image scrolls in, Doom opens his arms
//          in front of the Doombots; the last frame is reached when the whole image is on screen.
// Both play backwards when scrolling up. Frames are WebP stills in assets/img/seq/<name>-<width>/NNN.webp, cut from
// Shivraj's clips (recipe in Handoffs/2026-12-04-shivraj-story-flow.md). A frame sequence on a canvas is used instead
// of seeking a <video>: video seeking on scroll stutters, while a decoded frame draws in well under a millisecond.
// Smoothness: the scroll sets a target frame; the playhead eases toward it (time constant TAU), so one wheel notch
// plays through the frames in between instead of jumping, and the playhead sits between two frames most of the time:
// the next frame is blended over the current one by that fraction, so the motion is continuous, not 24 steps a second.
// Performance (Rule.md §5): sizes are measured on resize, never in the scroll handler; the scroll position is read
// in the scroll event; the rAF loop runs only while the playhead is moving and the scene is near the screen; canvas
// DPR is capped at 1.5 and the canvas is never bigger than the frames' own resolution. Frames are fetched once (encoded) and decoded off the main thread with createImageBitmap,
// only in a window around the playhead, so memory stays bounded. The hero frames load on the first scroll intent,
// the Doom frames only when the epilogue gets near. Reduced motion: no pin, no scrubbing; the poster is the last frame.
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const TAU = 140;             // ms: how quickly the playhead catches up with the scroll (63% in TAU)
const AHEAD = 12, KEEP = 18; // decode frames within AHEAD of the target; free decoded frames further than KEEP
let y = 0;                   // scroll position, read in the scroll event (layout is clean there), used in the frame

function sequence(fig) {
  const n = +fig.dataset.frames, base = fig.dataset.seq;
  const [px, py] = (fig.dataset.pos || "50% 50%").split(" ").map(s => parseFloat(s) / 100);
  const canvas = fig.querySelector("canvas"), poster = fig.querySelector("img");
  const aspect = +poster.getAttribute("height") / +poster.getAttribute("width");   // frame height / width
  const ctx = canvas.getContext("2d", { alpha: false });
  const blobs = new Array(n).fill(null), bits = new Array(n).fill(null);
  let width = 1920, started = false, active = false, cw = 0, ch = 0, decoding = 0;
  let pos = -1, want = 0, drawn = -1, last = 0, dirty = true;
  const src = i => `${base}-${width}/${String(i + 1).padStart(3, "0")}.webp`;
  const ready = k => k >= 0 && k < n && bits[k] && bits[k] !== "pending";

  function paint(b, alpha) {   // object-fit: cover with object-position (px, py): the poster's crop
    const s = Math.max(cw / b.width, ch / b.height), w = cw / s, h = ch / s;
    ctx.globalAlpha = alpha;
    ctx.drawImage(b, (b.width - w) * px, (b.height - h) * py, w, h, 0, 0, cw, ch);
  }
  function draw() {
    if (!cw || pos < 0) return;
    const i = Math.min(n - 1, Math.floor(pos)), f = pos - i;
    if (!dirty && Math.abs(pos - drawn) < 0.004) return;
    let a = i, b = i + 1;
    if (!ready(a)) {   // the frame is not decoded yet: show the nearest one that is, unblended
      for (let d = 1; d < n; d++) { if (ready(i - d)) { a = i - d; break; } if (ready(i + d)) { a = i + d; break; } }
      if (!ready(a)) return;
      b = -1;
    }
    paint(bits[a], 1);
    // blend in the next frame only while the playhead is slow; in a fast move the blend is invisible and doubles fill
    if (b > 0 && f > 0.03 && Math.abs(want - pos) < 1.5 && ready(b)) paint(bits[b], f);
    ctx.globalAlpha = 1;
    if (drawn < 0) canvas.classList.add("on");
    drawn = pos; dirty = false;
  }
  function decodeMore() {   // three decodes in flight, nearest to the target first; free far frames
    if (!active) return;
    const t = Math.round(want);
    for (let k = 0; k < n; k++) if (Math.abs(k - t) > KEEP && Math.abs(k - pos) > KEEP && bits[k] && bits[k] !== "pending") { bits[k].close(); bits[k] = null; }
    while (decoding < 3) {
      let i = -1;
      for (let d = 0; d <= AHEAD && i < 0; d++) {
        if (blobs[t + d] && !bits[t + d]) i = t + d;
        else if (blobs[t - d] && !bits[t - d]) i = t - d;
      }
      if (i < 0) return;
      decoding++;
      bits[i] = "pending";
      createImageBitmap(blobs[i]).then(bm => {
        if (!active) { bm.close(); bits[i] = null; return; }
        bits[i] = bm;
        if (Math.abs(i - pos) < 2) { dirty = true; draw(); }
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
          .then(bl => { blobs[i] = bl; decodeMore(); }).catch(() => {}).finally(pump);
      };
      for (let k = 0; k < 4; k++) pump();
    },
    measure() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      let w = fig.clientWidth * dpr, h = fig.clientHeight * dpr;
      if (!started) width = w > 1000 ? 1920 : 960;   // pick the frame size once, before loading
      // Never draw above the frames' own resolution: if the cover crop would upscale them, shrink the canvas instead
      // and let the browser scale it on screen. Same picture (the extra pixels would hold no detail), far less fill.
      const iw = width, ih = width * aspect, up = Math.max(w / iw, h / ih);
      if (up > 1) { w /= up; h /= up; }
      w = Math.round(w); h = Math.round(h);
      if (w !== cw || h !== ch) {
        cw = canvas.width = w; ch = canvas.height = h;
        ctx.imageSmoothingQuality = "high";
        dirty = true;
      }
      draw();
    },
    activate(on) {
      if (on === active) return;
      active = on;
      if (on) decodeMore(); else bits.forEach((bm, i) => { if (bm && bm !== "pending") { bm.close(); bits[i] = null; } });
    },
    target(p) { want = clamp01(p) * (n - 1); if (pos < 0) pos = want; decodeMore(); },
    // one animation step; returns true while the playhead is still moving
    tick(now) {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const gap = want - pos;
      if (Math.abs(gap) < 0.01) { pos = want; draw(); last = 0; return false; }
      pos += gap * (1 - Math.exp(-dt / TAU));
      draw();
      return true;
    },
    jump() { pos = want; dirty = true; draw(); },   // settle at once (off screen)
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
    update() { seq.target((y - top) / (len * 0.9)); }   // the last frame holds for the final tenth of the pin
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
    update() { seq.target((y + vh - top) / (Math.min(h, vh) * 0.92)); }
  };
}

export function initScrollScenes() {
  const scenes = [heroScene(), doomScene()].filter(Boolean);
  if (!scenes.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scenes.forEach(s => s.seq.poster()); return; }
  const near = new Set();
  let queued = false;
  const frame = now => {
    queued = false;
    let moving = false;
    for (const s of near) { s.update(); if (s.seq.tick(now)) moving = true; }
    if (moving) request();
  };
  function request() { if (!queued && near.size) { queued = true; requestAnimationFrame(frame); } }
  const measure = () => { y = scrollY; for (const s of scenes) { s.measure(); s.update(); } request(); };
  measure();
  addEventListener("scroll", () => { y = scrollY; request(); }, { passive: true });
  addEventListener("resize", measure, { passive: true });
  let roQueued = false;   // lazy views change <main>'s height while the reader scrolls: re-measure once per frame at most
  new ResizeObserver(() => { if (!roQueued) { roQueued = true; requestAnimationFrame(() => { roQueued = false; measure(); }); } })
    .observe(document.querySelector("main"));
  // hero frames: once the page has loaded. Doom frames: when the epilogue is within about two screens.
  const hero = scenes.find(s => s.el.id === "heroScene"), doom = scenes.find(s => s.el.id === "doomScene");
  // Hero frames (2-4.7 MB): fetched on the first sign the reader is about to scroll, not at page load, so a visitor who
  // only looks at the opening (and Lighthouse) never pays for them. If the page opens scrolled down, they start at once.
  if (hero) {
    const go = () => { hero.seq.load(); for (const t of INTENT) removeEventListener(t, go, opts); };
    const INTENT = ["scroll", "wheel", "touchstart", "keydown", "pointerdown"], opts = { passive: true };
    if (scrollY > 0) go(); else for (const t of INTENT) addEventListener(t, go, opts);
  }
  if (doom) {
    const pre = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { pre.disconnect(); doom.seq.load(); } }, { rootMargin: "200% 0px" });
    pre.observe(doom.el);
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const s = scenes.find(x => x.el === e.target);
      if (e.isIntersecting) { near.add(s); s.seq.activate(true); }
      else { near.delete(s); s.update(); s.seq.jump(); s.seq.activate(false); }   // settle on the way out, free memory
    }
    request();
  }, { rootMargin: "60% 0px" });
  scenes.forEach(s => io.observe(s.el));
}

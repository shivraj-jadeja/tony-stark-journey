// Build a view only when its section is about to scroll into view, so the first paint stays light.
// Three things keep a fast scroll from ever leaving a chart blank:
//   1. the trigger margin is wide (1.5 screens), so a view starts building well before it arrives;
//   2. once the page has loaded, views that have not mounted yet are built one at a time while the browser is idle,
//      nearest to the reader first, so by the time a fast scroll lands on a chart it is usually already there;
//   3. a mount that fails (a dropped request, a module that did not load) is not final: it is retried the next time
//      the section comes near, up to three times. Before, one failure left that chart empty for the whole visit.
// Each view mounts once; errors are logged without breaking the rest of the page.
const views = [];
let idleQueued = false;

export function mountWhenNear(target, mount, margin = "150% 0px") {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  const v = { el, mount, state: "wait", tries: 0, io: null, name: el.id || String(target) };
  views.push(v);
  if (!("IntersectionObserver" in window)) return run(v);
  v.io = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) run(v); }, { rootMargin: margin });
  v.io.observe(el);
  if (document.readyState === "complete") queueIdle();
}

function run(v) {
  if (v.state !== "wait") return v.promise;
  v.state = "busy";
  v.tries++;
  v.promise = Promise.resolve().then(v.mount).then(() => {
    v.state = "done";
    v.io?.disconnect();
  }, err => {
    console.error(`[view ${v.name}] mount failed (try ${v.tries})`, err);
    if (v.tries >= 3) { v.state = "failed"; v.io?.disconnect(); return; }
    // retry: re-arm the observer so the next approach (or the idle queue) tries again
    v.state = "wait";
    if (v.io) { v.io.unobserve(v.el); setTimeout(() => v.io.observe(v.el), 800); }
    queueIdle();
  });
  return v.promise;
}

// Idle pre-mount: one view per idle slot, the one closest to the current scroll position first, and only while the
// reader is not scrolling (a mount can take 50-200 ms; doing it mid-scroll, or during the hero's pinned scene, drops
// frames). Views more than PREMOUNT_SCREENS away wait until the reader gets closer.
const PREMOUNT_SCREENS = 4;
let lastScroll = 0;
addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });

function queueIdle() {
  if (idleQueued) return;
  idleQueued = true;
  const attempt = () => whenIdle(async () => {
    const still = performance.now() - lastScroll;
    if (still < 400) { setTimeout(attempt, 420 - still); return; }   // wait for the scroll to settle
    idleQueued = false;
    const mid = innerHeight / 2;
    const dist = v => { const r = v.el.getBoundingClientRect(); return r.bottom < mid ? mid - r.bottom : Math.max(0, r.top - mid); };
    const left = views.filter(v => v.state === "wait").map(v => [dist(v), v]).filter(([d]) => d < innerHeight * PREMOUNT_SCREENS);
    if (!left.length) return;
    left.sort((a, b) => a[0] - b[0]);
    await run(left[0][1]);
    queueIdle();
  });
  attempt();
}
// after load, and again whenever a scroll comes to rest (views near the new position get built)
let restTimer = 0;
addEventListener("scroll", () => { clearTimeout(restTimer); restTimer = setTimeout(queueIdle, 450); }, { passive: true });
if (document.readyState === "complete") setTimeout(queueIdle, 1200);
else addEventListener("load", () => setTimeout(queueIdle, 1200), { once: true });

// Run work when the browser is idle (falls back to a short timeout).
export const whenIdle = fn =>
  "requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200);

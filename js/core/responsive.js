// Phone layouts for views that draw a different geometry on narrow screens (text would otherwise shrink with the
// viewBox). draw(compact, previous) runs once now and again whenever the screen crosses the breakpoint; whatever it
// returns is handed back as `previous`, so a view can keep its selection across the redraw.
export const PHONE = "(max-width: 640px)";

export function responsive(draw) {
  const mq = matchMedia(PHONE);
  let state = draw(mq.matches, null);
  mq.addEventListener("change", () => { state = draw(mq.matches, state); });
}

// Keep two horizontally scrolling boxes at the same scroll position (aligned charts that scroll on phones).
export function syncScroll(a, b) {
  const follow = (src, dst) => src.addEventListener("scroll", () => {
    if (dst.scrollLeft !== src.scrollLeft) dst.scrollLeft = src.scrollLeft;
  }, { passive: true });
  follow(a, b);
  follow(b, a);
}

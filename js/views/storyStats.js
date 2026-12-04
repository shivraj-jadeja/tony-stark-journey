// Small data-driven text bits: hero numbers, spec strips and the Doomsday countdown.
import { fmtInt, fmtUsd } from "../core/format.js";

export function fillStat(name, value) {
  document.querySelectorAll(`[data-stat="${name}"]`).forEach(el => (el.textContent = value));
}

export function renderSpec(el, rows) {
  d3.select(el).selectAll("div").data(rows).join("div").html(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`);
}

export const suitSpecRows = (s, total) => [
  ["Model", s.model],
  ["Built", s.dateLabel],
  ["Est. value", fmtUsd(s.value)],
  ["Value rank", `#${s.rank} of ${total}`]
];

export function comicsSpecRows(byYear) {
  const total = d3.sum(byYear, d => d.issues);
  const peak = byYear.reduce((a, b) => (b.issues > a.issues ? b : a));
  const withDoom = d3.sum(byYear, d => d.doom_issues);
  return [
    ["First cover year", byYear[0].year],
    ["Issues with Tony", fmtInt(total)],
    ["Busiest year", `${peak.year} · ${peak.issues} issues`],
    ["Issues with Doom too", fmtInt(withDoom)]
  ];
}

// Live countdown to Avengers: Doomsday (Dec 18, 2026, local midnight): days, hours, minutes, seconds.
// It ticks once a second only while the countdown is on screen and the tab is visible; each tick writes the text of
// the units that changed (fixed-width digits, so nothing moves). Screen readers get the time in words once a minute.
export function initCountdown(box, release = new Date(2026, 11, 18)) {
  if (!box) return;
  const el = u => box.querySelector(`[data-u="${u}"]`);
  const units = { d: el("d"), h: el("h"), m: el("m"), s: el("s") }, last = {};
  const said = box.querySelector(".cd-sr");
  let timer = 0, lastMinute = -1;
  const pad = n => String(n).padStart(2, "0");
  function tick() {
    const ms = release - Date.now();
    if (ms <= 0) {
      box.classList.add("released");
      box.querySelector(".cd-note").textContent = "Avengers: Doomsday is in theaters now";
      stop();
      return;
    }
    const sec = Math.floor(ms / 1000);
    const v = { d: String(Math.floor(sec / 86400)), h: pad(Math.floor(sec / 3600) % 24), m: pad(Math.floor(sec / 60) % 60), s: pad(sec % 60) };
    for (const k in v) if (v[k] !== last[k]) { units[k].textContent = v[k]; last[k] = v[k]; }
    const minute = Math.floor(sec / 60);
    if (minute !== lastMinute) {
      lastMinute = minute;
      said.textContent = `${v.d} days, ${+v.h} hours and ${+v.m} minutes until Avengers: Doomsday`;
    }
  }
  function start() { if (!timer) { tick(); timer = setInterval(tick, 1000); } }
  function stop() { clearInterval(timer); timer = 0; }
  tick();
  let visible = false;
  new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); visible && !document.hidden ? start() : stop(); }).observe(box);
  document.addEventListener("visibilitychange", () => (visible && !document.hidden ? start() : stop()));
}

// Chapter 6 add-on, after the Mark 85 explosion.
// "The world came to say goodbye": a symbol map of Endgame's total gross per territory outside North America, used
// as a measure of how many people came to see Tony's last film. Circle area ∝ gross,
// drawn once on an Equal Earth projection. Circles sit at the centroid of each country's largest polygon (so
// France is not pulled toward French Guiana); Hong Kong and Singapore have no polygon and are placed by coordinates.
import { fmtUsd } from "../core/format.js";

const usdM = v => `$${(v / 1e6).toFixed(1)}M`;
const NO_POLYGON = { HKG: [114.17, 22.32], SGP: [103.82, 1.35] };   // [lon, lat]

function tipper(box, tipEl) {
  const tip = d3.select(tipEl);
  const at = (cx, cy, html) => {
    const r = box.getBoundingClientRect();
    tip.html(html).style("opacity", 1);
    const tw = tipEl.offsetWidth;
    let left = cx - r.left + box.scrollLeft + 14;
    if (left + tw > box.scrollLeft + r.width) left -= tw + 28;
    tip.style("left", `${left}px`).style("top", `${cy - r.top + 14}px`);
  };
  return {
    show: (e, html) => at(e.clientX, e.clientY, html),
    onEl: (el, html) => { const b = el.getBoundingClientRect(); at(b.left + b.width / 2, b.top + b.height / 2, html); },
    hide: () => tip.style("opacity", 0).style("left", "0px").style("top", "0px")
  };
}

// ---------- symbol map ----------
// Phones get a 360-wide map with the size key in a strip underneath and labels for the four biggest territories only.
const WIDE = { MW: 980, MH: 500, FIT: [[10, 10], [970, 470]], R: 58, KEY: [40, 460], LABELS: null };
const COMPACT = { MW: 360, MH: 250, FIT: [[4, 4], [356, 186]], R: 24, KEY: [8, 236], LABELS: ["CHN", "GBR", "BRA", "MEX"] };

export function mountEndgameMap({ svg: svgEl, box, tip: tipEl, world, territories, compact = false }) {
  const { MW, MH, FIT, R, KEY, LABELS } = compact ? COMPACT : WIDE;
  const svg = d3.select(svgEl).attr("viewBox", `0 0 ${MW} ${MH}`);
  svg.selectAll("*").remove();
  const tip = tipper(box, tipEl);
  const land = { type: "FeatureCollection", features: world.features.filter(f => f.id !== "ATA") };
  const proj = d3.geoEqualEarth().fitExtent(FIT, land);
  const path = d3.geoPath(proj);
  const byId = new Map(land.features.map(f => [f.id, f]));
  const mapped = new Set(territories.map(t => t.iso3));

  svg.append("path").attr("class", "sphere").attr("d", path({ type: "Sphere" }));
  svg.append("g").selectAll("path").data(land.features).join("path")
    .attr("class", f => `land${mapped.has(f.id) ? " in" : ""}${f.id === "USA" || f.id === "CAN" ? " na" : ""}`).attr("d", path);

  const anchor = t => {
    if (NO_POLYGON[t.iso3]) return NO_POLYGON[t.iso3];
    const f = byId.get(t.iso3);
    if (!f) return null;
    if (f.geometry.type !== "MultiPolygon") return d3.geoCentroid(f);
    const biggest = d3.greatest(f.geometry.coordinates, c => d3.geoArea({ type: "Polygon", coordinates: c }));
    return d3.geoCentroid({ type: "Polygon", coordinates: biggest });
  };
  const r = d3.scaleSqrt().domain([0, d3.max(territories, t => t.total)]).range([0, R]);
  const pts = territories.map(t => {
    const ll = anchor(t);
    if (!ll) return null;
    const [x, y] = proj(ll);
    return { ...t, x, y, r: r(t.total) };
  }).filter(Boolean).sort((a, b) => b.total - a.total);     // big first, so small circles stay on top
  const missing = territories.length - pts.length;
  if (missing) console.warn(`[endgame map] ${missing} territories without a position`);

  const all = d3.sum(territories, t => t.total);
  const html = d => `<b>${d.territory}</b><br>${fmtUsd(d.total)} total · ${(d.total / all * 100).toFixed(1)}% of the mapped gross`
    + `<div class="m">${d.opening ? `Opening weekend ${usdM(d.opening)} · ` : ""}released ${d3.timeFormat("%b %-d, %Y")(d.release)}${d.onMap ? "" : " · placed by coordinates"}</div>`;

  const dots = svg.append("g").selectAll("circle").data(pts).join("circle")
    .attr("class", "sym").attr("cx", d => d.x).attr("cy", d => d.y).attr("r", d => Math.max(compact ? 3 : 2.5, d.r))
    .attr("tabindex", (d, i) => (i === 0 ? 0 : -1)).attr("role", "button")
    .attr("aria-label", d => `${d.territory}: ${fmtUsd(d.total)}`)
    .on("click", function () { dots.attr("tabindex", -1); d3.select(this).attr("tabindex", 0); this.focus(); })
    .on("mouseenter", function () { d3.select(this).classed("on", true); })
    .on("mousemove", (e, d) => tip.show(e, html(d)))
    .on("mouseleave", function () { d3.select(this).classed("on", false); tip.hide(); })
    .on("focus", function (e, d) { d3.select(this).classed("on", true); tip.onEl(this, html(d)); })
    .on("blur", function () { d3.select(this).classed("on", false); tip.hide(); })
    .on("keydown", function (e, d) {
      const i = pts.indexOf(d);
      let j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = Math.min(pts.length - 1, i + 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = Math.max(0, i - 1);
      if (e.key === "Escape") { this.blur(); return; }
      if (j == null) return;
      e.preventDefault();
      dots.attr("tabindex", (_, k) => (k === j ? 0 : -1));
      dots.nodes()[j].focus();
    });

  // direct labels for the biggest territories, offset so they do not sit on top of their own circle
  const LABEL = { CHN: [0, 1], GBR: [-1, 0], KOR: [0, -1], BRA: [1, 0], MEX: [compact ? 0 : -1, compact ? 1 : 0], DEU: [1, -1], IND: [-1, 1], AUS: [1, 0], JPN: [1, 0] };
  const lab = svg.append("g").attr("class", "labels").selectAll("text").data(pts.filter(p => LABEL[p.iso3] && (!LABELS || LABELS.includes(p.iso3)))).join("text")
    .attr("x", d => d.x + LABEL[d.iso3][0] * (d.r + 6)).attr("y", d => d.y + LABEL[d.iso3][1] * (d.r + 12) + 4)
    .attr("text-anchor", d => (LABEL[d.iso3][0] > 0 ? "start" : LABEL[d.iso3][0] < 0 ? "end" : "middle"));
  lab.append("tspan").attr("class", "n").text(d => (d.iso3 === "GBR" ? "UK" : d.territory));
  lab.append("tspan").attr("class", "v").attr("dx", 5).text(d => fmtUsd(d.total));

  // size legend: nested circles bottom-left (wide), a row of circles in a strip under the map (compact)
  const lg = svg.append("g").attr("class", "size-key").attr("transform", `translate(${KEY[0]},${KEY[1]})`);
  if (compact) {
    let cx = 0;
    [50e6, 200e6, 600e6].forEach(v => {
      cx += r(v);
      lg.append("circle").attr("cx", cx).attr("cy", -r(v)).attr("r", r(v));
      lg.append("text").attr("x", cx + r(v) + 4).attr("y", -4).text(fmtUsd(v));
      cx += r(v) + 46;
    });
    lg.append("text").attr("class", "ttl").attr("x", MW - 2 * KEY[0]).attr("y", -4).attr("text-anchor", "end").text("Area = gross");
    return;
  }
  [50e6, 200e6, 600e6].forEach(v => {
    lg.append("circle").attr("cx", 60).attr("cy", -r(v)).attr("r", r(v));
    lg.append("line").attr("x1", 60).attr("x2", 140).attr("y1", -2 * r(v)).attr("y2", -2 * r(v));
    lg.append("text").attr("x", 144).attr("y", -2 * r(v) + 4).text(fmtUsd(v));
  });
  lg.append("text").attr("class", "ttl").attr("x", 0).attr("y", 26).text("Circle area = total gross");
}

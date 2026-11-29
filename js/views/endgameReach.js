// Chapter 6 add-on, after the Mark 85 explosion.
// "The week after the snap": Endgame's North American daily gross, 2019 run as a line, the 2026 Encore re-release
// in a separate small panel with its own y scale (a 7-year gap and a 14x smaller peak; no shared or dual axis).
// "The world said goodbye": a symbol map of total gross per territory outside North America, circle area ∝ gross,
// drawn once on an Equal Earth projection. Circles sit at the centroid of each country's largest polygon (so
// France is not pulled toward French Guiana); Hong Kong and Singapore have no polygon and are placed by coordinates.
import { fmtUsd } from "../core/format.js";

const usdM = v => `$${(v / 1e6).toFixed(1)}M`;
const day = d3.timeFormat("%a %b %-d, %Y");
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

// ---------- line chart ----------
const W = 980, H = 380, TOP = 46, BOT = 320;
const MAIN = [70, 690], SIDE = [770, W - 20];

export function mountEndgameRun({ svg: svgEl, box, tip: tipEl, daily }) {
  const svg = d3.select(svgEl).attr("viewBox", `0 0 ${W} ${H}`);
  const tip = tipper(box, tipEl);
  const run19 = daily.filter(d => d.run === "2019");
  const run26 = daily.filter(d => d.run !== "2019");

  function panel(rows, [x0, x1], yMax, ticks, title, fmtTick, xTicks) {
    const x = d3.scaleTime().domain(d3.extent(rows, d => d.date)).range([x0, x1]);
    const y = d3.scaleLinear().domain([0, yMax]).range([BOT, TOP]);
    const g = svg.append("g");
    ticks.forEach(v => g.append("line").attr("class", "gridl").attr("x1", x0).attr("x2", x1).attr("y1", y(v)).attr("y2", y(v)));
    g.append("g").attr("class", "axis").attr("transform", `translate(${x0},0)`)
      .call(d3.axisLeft(y).tickValues(ticks).tickFormat(fmtTick).tickSize(4));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${BOT + 8})`)
      .call(d3.axisBottom(x)[Array.isArray(xTicks) ? "tickValues" : "ticks"](xTicks).tickFormat(d3.timeFormat("%b %-d")).tickSize(4));
    g.append("text").attr("class", "ttl").attr("x", x0 - 60).attr("y", TOP - 24).text(title);
    g.append("path").datum(rows).attr("class", "run")
      .attr("d", d3.line().x(d => x(d.date)).y(d => y(d.gross)).curve(d3.curveMonotoneX));

    // hover: nearest day
    const rule = g.append("line").attr("class", "rule").attr("y1", TOP).attr("y2", BOT).style("opacity", 0);
    const dot = g.append("circle").attr("class", "pt").attr("r", 4.5).style("opacity", 0);
    const bis = d3.bisector(d => d.date).center;
    g.append("rect").attr("class", "hit").attr("x", x0).attr("width", x1 - x0).attr("y", TOP).attr("height", BOT - TOP)
      .on("mousemove", e => {
        const [mx] = d3.pointer(e, svgEl);
        const d = rows[bis(rows, x.invert(mx))];
        rule.attr("x1", x(d.date)).attr("x2", x(d.date)).style("opacity", 1);
        dot.attr("cx", x(d.date)).attr("cy", y(d.gross)).style("opacity", 1);
        tip.show(e, `<b>${usdM(d.gross)}</b> that day<br>${day(d.date)}<div class="m">Running total ${fmtUsd(d.total)} · ${d.theaters.toLocaleString("en-US")} theaters</div>`);
      })
      .on("mouseleave", () => { rule.style("opacity", 0); dot.style("opacity", 0); tip.hide(); });
    return { x, y, g };
  }

  const A = panel(run19, MAIN, 160e6, [0, 40e6, 80e6, 120e6, 160e6], "2019 run · daily gross, North America", v => (v ? `$${v / 1e6}M` : "0"), d3.timeMonth.every(1));
  const B = panel(run26, SIDE, 12e6, [0, 4e6, 8e6, 12e6], "2026 Encore · own scale", v => (v ? `$${v / 1e6}M` : "0"), [new Date(2026, 8, 27), new Date(2026, 9, 11), new Date(2026, 9, 25)]);

  // annotations on the 2019 run
  const open = run19[0];
  A.g.append("circle").attr("class", "pt on").attr("r", 5).attr("cx", A.x(open.date)).attr("cy", A.y(open.gross));
  A.g.append("text").attr("class", "ann-b").attr("x", A.x(open.date) + 12).attr("y", A.y(open.gross) + 4).text("Opening day $157.5M");
  A.g.append("text").attr("class", "ann").attr("x", A.x(open.date) + 12).attr("y", A.y(open.gross) + 20).text("includes $60M of preview shows");
  const wk = run19.filter(d => d.date >= new Date(2019, 4, 3) && d.date <= new Date(2019, 4, 5));
  const wx0 = A.x(wk[0].date), wx1 = A.x(wk[wk.length - 1].date), wy = A.y(d3.max(wk, d => d.gross)) - 12;
  A.g.append("path").attr("class", "brace").attr("d", `M${wx0},${wy + 6}V${wy}H${wx1}V${wy + 6}`);
  A.g.append("text").attr("class", "ann-b").attr("x", wx1 + 10).attr("y", wy - 12).text("Second weekend $147.4M");
  A.g.append("text").attr("class", "ann").attr("x", wx1 + 10).attr("y", wy + 4).text("May 3–5, down 59% from the first");
  const last = run19[run19.length - 1];
  A.g.append("text").attr("class", "ann").attr("x", MAIN[1]).attr("y", A.y(30e6)).attr("text-anchor", "end")
    .text(`${usdM(last.total)} by ${d3.timeFormat("%b %-d")(last.date)}, ${run19.length} days`);
  const reTotal = run26[run26.length - 1].total - run19[run19.length - 1].total;
  B.g.append("text").attr("class", "ann").attr("x", SIDE[1]).attr("y", B.y(10.4e6)).attr("text-anchor", "end").text(`+${usdM(reTotal)} in ${run26.length} days`);
}

// ---------- symbol map ----------
const MW = 980, MH = 500;

export function mountEndgameMap({ svg: svgEl, box, tip: tipEl, world, territories }) {
  const svg = d3.select(svgEl).attr("viewBox", `0 0 ${MW} ${MH}`);
  const tip = tipper(box, tipEl);
  const land = { type: "FeatureCollection", features: world.features.filter(f => f.id !== "ATA") };
  const proj = d3.geoEqualEarth().fitExtent([[10, 10], [MW - 10, MH - 30]], land);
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
  const r = d3.scaleSqrt().domain([0, d3.max(territories, t => t.total)]).range([0, 58]);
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
    .attr("class", "sym").attr("cx", d => d.x).attr("cy", d => d.y).attr("r", d => Math.max(2.5, d.r))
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
  const LABEL = { CHN: [0, 1], GBR: [-1, 0], KOR: [0, -1], BRA: [1, 0], MEX: [-1, 0], DEU: [1, -1], IND: [-1, 1], AUS: [1, 0], JPN: [1, 0] };
  const lab = svg.append("g").attr("class", "labels").selectAll("text").data(pts.filter(p => LABEL[p.iso3])).join("text")
    .attr("x", d => d.x + LABEL[d.iso3][0] * (d.r + 6)).attr("y", d => d.y + LABEL[d.iso3][1] * (d.r + 12) + 4)
    .attr("text-anchor", d => (LABEL[d.iso3][0] > 0 ? "start" : LABEL[d.iso3][0] < 0 ? "end" : "middle"));
  lab.append("tspan").attr("class", "n").text(d => (d.iso3 === "GBR" ? "UK" : d.territory));
  lab.append("tspan").attr("class", "v").attr("dx", 5).text(d => fmtUsd(d.total));

  // size legend
  const lg = svg.append("g").attr("class", "size-key").attr("transform", `translate(40,${MH - 40})`);
  [50e6, 200e6, 600e6].forEach(v => {
    lg.append("circle").attr("cx", 60).attr("cy", -r(v)).attr("r", r(v));
    lg.append("line").attr("x1", 60).attr("x2", 140).attr("y1", -2 * r(v)).attr("y2", -2 * r(v));
    lg.append("text").attr("x", 144).attr("y", -2 * r(v) + 4).text(fmtUsd(v));
  });
  lg.append("text").attr("class", "ttl").attr("x", 0).attr("y", 26).text("Circle area = total gross");
}

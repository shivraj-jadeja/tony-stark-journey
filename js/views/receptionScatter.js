// "Was Tony good for business?": 30 Marvel films, Rotten Tomatoes critics score (x) against worldwide gross (y),
// point area = budget, hue = whether Robert Downey Jr. plays Tony Stark in it (two values only). Dashed lines mark
// each group's median gross, the comparison the headline makes. Tony's nine films are labelled directly (four on
// phones, where the 90–94% cluster is too tight to label; the rest are in the tooltips).
import { fmtUsd } from "../core/format.js";

const WIDE = { W: 980, H: 540, M: { l: 72, r: 28, t: 40, b: 470 }, R: 17, xTicks: 6 };
const COMPACT = { W: 360, H: 410, M: { l: 46, r: 14, t: 36, b: 346 }, R: 10, xTicks: 4, labels: ["EG", "IW", "AoU", "IM2"] };
const LABEL = {                       // [dx, dy, anchor] per film, placed by hand so the nine labels never collide
  IM: [12, 4, "start"], IM2: [12, 4, "start"], AVG: [12, -6, "start"], IM3: [-12, 4, "end"], AoU: [-12, 4, "end"],
  CW: [-12, 10, "end"], HC: [12, 10, "start"], IW: [-14, 4, "end"], EG: [-16, 4, "end"]
};
const NAME = { IM: "Iron Man", IM2: "Iron Man 2", AVG: "The Avengers", IM3: "Iron Man 3", AoU: "Age of Ultron",
  CW: "Civil War", HC: "Homecoming", IW: "Infinity War", EG: "Endgame" };

export function mountReceptionScatter({ svg: svgEl, box, tip: tipEl, legend, films, compact = false }) {
  const { W, H, M, R, xTicks, labels } = compact ? COMPACT : WIDE;
  const svg = d3.select(svgEl).attr("viewBox", `0 0 ${W} ${H}`);
  svg.selectAll("*").remove();
  const rows = films.filter(f => f.critics != null && f.worldwide != null);
  const skipped = films.length - rows.length;

  const x = d3.scaleLinear().domain([40, 100]).range([M.l, W - M.r]);
  const y = d3.scaleLinear().domain([0, 3000]).range([M.b, M.t]);
  const r = d3.scaleSqrt().domain([0, d3.max(rows, f => f.budget)]).range([0, R]);

  [0, 500, 1000, 1500, 2000, 2500, 3000].forEach(v => svg.append("line").attr("class", "gridl")
    .attr("x1", M.l).attr("x2", W - M.r).attr("y1", y(v)).attr("y2", y(v)));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${M.l},0)`)
    .call(d3.axisLeft(y).tickValues([0, 500, 1000, 1500, 2000, 2500, 3000]).tickFormat(v => (v ? fmtUsd(v * 1e6) : "0")).tickSize(4));
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${M.b + 8})`)
    .call(d3.axisBottom(x).ticks(xTicks).tickFormat(v => `${v}%`).tickSize(4));
  svg.append("text").attr("class", "ttl").attr("x", 8).attr("y", M.t - 22).text("Worldwide gross");
  svg.append("text").attr("class", "ttl").attr("x", W - M.r).attr("y", M.b + 46).attr("text-anchor", "end").text(compact ? "Critics score →" : "Rotten Tomatoes critics score →");

  // group medians
  const groups = compact ? [[true, "Tony"], [false, "Others"]]
    : [[true, "Tony's 9 films"], [false, `Other ${rows.filter(f => !f.tony).length} films`]];
  const meds = [];
  groups.forEach(([isTony, label]) => {
    const med = d3.median(rows.filter(f => f.tony === isTony), f => f.worldwide);
    svg.append("line").attr("class", `med${isTony ? " tony" : ""}`).attr("x1", M.l).attr("x2", W - M.r).attr("y1", y(med)).attr("y2", y(med));
    meds.push([isTony, fmtUsd(med * 1e6)]);
    if (compact) return;                      // on phones the median values go in the legend, not over the points
    svg.append("text").attr("class", `med-l${isTony ? " tony" : ""}`).attr("x", M.l + 8).attr("y", y(med) - 6)
      .text(compact ? `${label} median ${fmtUsd(med * 1e6)}` : `${label}: median ${fmtUsd(med * 1e6)}`);
  });

  const tip = d3.select(tipEl);
  const tipAt = (cx, cy, html) => {
    const b = box.getBoundingClientRect();
    tip.html(html).style("opacity", 1);
    const tw = tipEl.offsetWidth;
    let left = cx - b.left + box.scrollLeft + 14;
    if (left + tw > box.scrollLeft + b.width) left -= tw + 28;
    tip.style("left", `${left}px`).style("top", `${cy - b.top + 14}px`);
  };
  const hideTip = () => tip.style("opacity", 0).style("left", "0px").style("top", "0px");
  const musd = v => (v >= 1000 ? `$${(v / 1000).toFixed(2)}B` : `$${Math.round(v)}M`);
  const html = f => `<b>${f.title}</b> (${f.year})<br>${musd(f.worldwide)} worldwide · budget ${musd(f.budget)}`
    + `<div class="m">Critics ${f.critics}% · audience ${f.audience}%${f.tony ? " · Tony Stark film" : ""}</div>`;

  const order = [...rows].sort((a, b) => b.worldwide - a.worldwide);   // keyboard order: biggest gross first
  const drawn = [...rows].sort((a, b) => b.budget - a.budget);          // big circles under small ones
  const dots = svg.append("g").selectAll("circle").data(drawn).join("circle")
    .attr("class", f => `pt${f.tony ? " tony" : ""}`)
    .attr("cx", f => x(f.critics)).attr("cy", f => y(f.worldwide)).attr("r", f => r(f.budget))
    .attr("tabindex", f => (f === order[0] ? 0 : -1)).attr("role", "button")
    .attr("aria-label", f => `${f.title}: critics ${f.critics}%, ${fmtUsd(f.worldwide * 1e6)} worldwide, budget ${fmtUsd(f.budget * 1e6)}`)
    .on("click", function () { this.focus(); })
    .on("mouseenter", function () { d3.select(this).classed("on", true); })
    .on("mousemove", (e, f) => tipAt(e.clientX, e.clientY, html(f)))
    .on("mouseleave", function () { d3.select(this).classed("on", false); hideTip(); })
    .on("focus", function (e, f) {
      dots.attr("tabindex", -1); d3.select(this).attr("tabindex", 0).classed("on", true);
      const b = this.getBoundingClientRect(); tipAt(b.left + b.width / 2, b.top + b.height / 2, html(f));
    })
    .on("blur", function () { d3.select(this).classed("on", false); hideTip(); })
    .on("keydown", function (e, f) {
      const i = order.indexOf(f);
      let j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = Math.min(order.length - 1, i + 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = Math.max(0, i - 1);
      if (e.key === "Escape") { this.blur(); return; }
      if (j == null) return;
      e.preventDefault();
      dots.filter(d => d === order[j]).node().focus();
    });

  svg.append("g").attr("class", "labels").selectAll("text").data(rows.filter(f => f.tony && LABEL[f.short] && (!labels || labels.includes(f.short)))).join("text")
    .attr("x", f => x(f.critics) + Math.sign(LABEL[f.short][0]) * r(f.budget) + LABEL[f.short][0])
    .attr("y", f => y(f.worldwide) + LABEL[f.short][1]).attr("text-anchor", f => LABEL[f.short][2])
    .text(f => NAME[f.short]);

  // legend: hue (two values) + size
  const lg = d3.select(legend);
  lg.html("");
  lg.append("span").attr("class", "key").html('<i class="k-tony"></i>Tony Stark film');
  lg.append("span").attr("class", "key").html('<i class="k-other"></i>Other Marvel film');
  if (compact) meds.forEach(([isTony, v]) => lg.append("span").attr("class", "key")
    .html(`<i class="k-med${isTony ? " tony" : ""}"></i>${isTony ? "Tony" : "Others"}: median ${v}`));
  const sz = lg.append("span").attr("class", "key size");
  [150, 250, 400].forEach(b => sz.append("i").attr("class", "k-size").style("width", `${2 * r(b)}px`).style("height", `${2 * r(b)}px`));
  sz.append("span").text("Circle area = budget ($150M, $250M, $400M)");
  if (skipped) lg.append("span").attr("class", "key").text(`${skipped} films without a score left out`);
}

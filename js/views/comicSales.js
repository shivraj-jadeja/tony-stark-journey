// Chapter 1 add-on: average paid circulation per issue of the main Iron Man series (USPS statements via Comichron),
// drawn under the issues-per-year chart on the same x scale (same viewBox width, margins and year domain as
// comicsByYear.js) so a year sits at the same x in both: an aligned small multiple instead of a second y-axis.
// Missing years (2005–07, after 2011) are gaps, never interpolated. 1983 repeats the 1982 filing: it is drawn as a
// hollow marker off the line, not as data.
const W = 980, H = 270, M = { t: 34, r: 56, b: 40, l: 56 };   // W, M.l, M.r must match comicsByYear.js
const GOLD = "#e3a83c";
const k = v => `${Math.round(v / 1000)}k`;

export function mountComicSales({ svg: svgEl, box, tip: tipEl, rows, years }) {
  const svg = d3.select(svgEl).attr("viewBox", `0 0 ${W} ${H}`);
  const x = d3.scaleLinear().domain(d3.extent(years)).range([M.l, W - M.r]);     // the comics chart's domain
  const y = d3.scaleLinear().domain([0, 220000]).range([H - M.b, M.t]);
  const byYear = new Map(rows.map(d => [d.year, d]));
  const [y0, y1] = d3.extent(rows, d => d.year);
  const series = d3.range(y0, y1 + 1).map(yr => {
    const d = byYear.get(yr);
    return { year: yr, d, ok: !!d && !d.unreliable };
  });

  svg.append("g").attr("class", "axis grid").attr("transform", `translate(${M.l},0)`)
    .call(d3.axisLeft(y).tickValues([0, 50000, 100000, 150000, 200000]).tickFormat(v => (v ? k(v) : "0")).tickSize(-(W - M.l - M.r)))
    .call(g => g.select(".domain").remove());
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - M.b})`)
    .call(d3.axisBottom(x).tickFormat(d3.format("d")).ticks(12).tickSize(4));
  svg.append("text").attr("class", "ttl").attr("x", M.l).attr("y", M.t - 16).text("Paid copies per issue, main Iron Man series");

  // 2008: the first Iron Man film
  svg.append("line").attr("class", "film").attr("x1", x(2008)).attr("x2", x(2008)).attr("y1", M.t).attr("y2", H - M.b);
  svg.append("text").attr("class", "ann").attr("x", x(2008) + 6).attr("y", M.t + 10).text("2008: Iron Man film");

  svg.append("path").datum(series).attr("class", "sales")
    .attr("d", d3.line().defined(s => s.ok).x(s => x(s.year)).y(s => y(s.d.paid)));
  svg.append("g").selectAll("circle").data(series.filter(s => s.ok)).join("circle")
    .attr("class", "yr").attr("r", 2.6).attr("cx", s => x(s.year)).attr("cy", s => y(s.d.paid));

  // 1983: repeated filing
  const bad = rows.filter(d => d.unreliable);
  svg.append("g").selectAll("circle").data(bad).join("circle")
    .attr("class", "bad").attr("r", 4).attr("cx", d => x(d.year)).attr("cy", d => y(d.paid));
  bad.forEach(d => {
    svg.append("line").attr("class", "leader").attr("x1", x(d.year)).attr("x2", x(d.year)).attr("y1", y(d.paid) + 6).attr("y2", y(150000));
    const t = svg.append("text").attr("class", "ann muted").attr("y", y(140000)).attr("text-anchor", "middle");
    t.append("tspan").attr("x", x(d.year)).text(`${d.year}: repeat`);
    t.append("tspan").attr("x", x(d.year)).attr("dy", 13).text(`of ${d.year - 1}`);
  });

  // gaps
  const gapNote = (a, b, text) => svg.append("text").attr("class", "ann muted").attr("x", (x(a) + x(b)) / 2).attr("y", y(20000))
    .attr("text-anchor", "middle").text(text);
  gapNote(2004.6, 2007.4, "no filings");
  gapNote(2012, 2019, "no filings after 2011");

  const ann = (yr, dy, lines, anchor = "start") => {
    const d = byYear.get(yr);
    const t = svg.append("text").attr("class", "ann").attr("x", x(yr) + (anchor === "start" ? 8 : -8)).attr("y", y(d.paid) + dy).attr("text-anchor", anchor);
    lines.forEach((l, i) => t.append("tspan").attr("x", x(yr) + (anchor === "start" ? 8 : -8)).attr("dy", i ? 14 : 0).attr("class", i ? null : "b").text(l));
  };
  ann(1996, 6, ["1996: 65k", "the low point"], "end");
  ann(1997, -8, ["1997: 184k", "Heroes Return relaunch"]);

  // hover and keyboard: one year at a time
  const rule = svg.append("line").attr("class", "rule").attr("y1", M.t).attr("y2", H - M.b).style("opacity", 0);
  const dot = svg.append("circle").attr("class", "focus").attr("r", 4.5).style("opacity", 0);
  const tip = d3.select(tipEl);
  let current = null;
  function show(yr, cy) {
    current = yr;
    const d = byYear.get(yr), px = x(yr);
    rule.attr("x1", px).attr("x2", px).style("opacity", 1);
    dot.style("opacity", d && !d.unreliable ? 1 : 0).attr("cx", px).attr("cy", d ? y(d.paid) : 0);
    tip.html(!d ? `<b>${yr}</b><br>No statement filed`
      : d.unreliable ? `<b>${yr}</b><br>Statement repeats ${yr - 1}<div class="m">Filed in error, per Comichron</div>`
      : `<b>${yr}</b><br>${d.paid.toLocaleString("en-US")} paid copies per issue<div class="m">${d.printed.toLocaleString("en-US")} printed · ${d.sellThrough}% sold · $${d.price.toFixed(2)} cover</div>`)
      .style("opacity", 1);
    const r = box.getBoundingClientRect(), sr = svgEl.getBoundingClientRect(), s = sr.width / W;
    const tw = tipEl.offsetWidth;
    let left = sr.left - r.left + box.scrollLeft + px * s + 14;
    if (left + tw > box.scrollLeft + r.width) left -= tw + 28;
    tip.style("left", `${left}px`).style("top", `${cy ?? sr.top - r.top + M.t * s + 20}px`);
  }
  function hide() { current = null; rule.style("opacity", 0); dot.style("opacity", 0); tip.style("opacity", 0).style("left", "0px").style("top", "0px"); }

  svg.append("rect").attr("class", "hit").attr("x", x(y0) - 6).attr("y", M.t).attr("width", x(y1) - x(y0) + 12).attr("height", H - M.t - M.b)
    .on("pointermove", e => {
      const [mx] = d3.pointer(e);
      const yr = Math.max(y0, Math.min(y1, Math.round(x.invert(mx))));
      show(yr, e.clientY - box.getBoundingClientRect().top + 14);
    })
    .on("pointerleave", hide);

  svgEl.setAttribute("tabindex", "0");
  svgEl.addEventListener("keydown", e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) { if (e.key === "Escape") hide(); return; }
    e.preventDefault();
    show(Math.max(y0, Math.min(y1, (current ?? y0 - step) + step)));
  });
  svgEl.addEventListener("blur", hide);
}

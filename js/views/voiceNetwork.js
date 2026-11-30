// "His voice" + "Who he talks to": Tony's share of every film's dialogue (bar per film, release order), linked to
// that film's who-speaks-after-whom network (force-directed node-link). Click or Enter on a bar picks the film;
// hovering or focusing a character marks every film that character speaks in. Layouts are solved once per film
// with the simulation stopped (d3's seeded random source, fixed start order), cached, and eased between films.
// `compact` (phones) swaps in a narrower geometry so text stays near its CSS size instead of shrinking with the viewBox.
import { fmtInt } from "../core/format.js";

const WIDE = { BW: 540, ROW: 27, LBL_W: 196, BAR_R: 112, NW: 600, NH: 560, PAD: 34, R: 30, LINK: [190, 110], CHARGE: -520, LABELS: 9 };
const COMPACT = { BW: 360, ROW: 30, LBL_W: 152, BAR_R: 74, NW: 360, NH: 420, PAD: 22, R: 20, LINK: [120, 70], CHARGE: -230, LABELS: 6 };
const BAR_TOP = 34;
const MIN_W = 3;                                                     // links with fewer hand-offs are scene-cut noise
const TONY = "TONY STARK";
const pct = v => `${Math.round(v * 100)}%`;

export function mountVoiceNetwork({ bars: barsEl, net: netEl, box, tip: tipEl, title: titleEl, summary: sumEl, films, network, compact = false, initial = null }) {
  const { BW, ROW, LBL_W, BAR_R, NW, NH, PAD, R, LINK, CHARGE, LABELS } = compact ? COMPACT : WIDE;
  d3.select(barsEl).selectAll("*").remove();
  d3.select(netEl).selectAll("*").remove();
  const tip = d3.select(tipEl);
  const showTipAt = (cx, cy, html) => {
    const r = box.getBoundingClientRect();
    tip.html(html).style("opacity", 1);
    const tw = tipEl.offsetWidth;
    let left = cx - r.left + box.scrollLeft + 14;
    if (left + tw > box.scrollLeft + r.width) left -= tw + 28;
    tip.style("left", `${left}px`).style("top", `${cy - r.top + 14}px`);
  };
  const showTip = (e, html) => showTipAt(e.clientX, e.clientY, html);
  const tipOnEl = (el, html) => { const b = el.getBoundingClientRect(); showTipAt(b.left + b.width / 2, b.top + b.height / 2, html); };
  const hideTip = () => tip.style("opacity", 0).style("left", "0px").style("top", "0px");

  // ---------- bar chart ----------
  const bsvg = d3.select(barsEl).attr("viewBox", `0 0 ${BW} ${BAR_TOP + films.length * ROW + 34}`);
  const x = d3.scaleLinear().domain([0, 0.4]).range([LBL_W, BW - BAR_R]);
  const y = (d, i) => BAR_TOP + i * ROW;
  const axisY = BAR_TOP + films.length * ROW + 4;

  bsvg.append("text").attr("class", "ttl").attr("x", 0).attr("y", 14).text("Tony's share of the film's lines");
  [0, 0.1, 0.2, 0.3, 0.4].forEach(v => bsvg.append("line").attr("class", "gridl")
    .attr("x1", x(v)).attr("x2", x(v)).attr("y1", BAR_TOP - 6).attr("y2", axisY));
  bsvg.append("g").attr("class", "axis").attr("transform", `translate(0,${axisY})`)
    .call(d3.axisBottom(x).tickValues([0, 0.1, 0.2, 0.3, 0.4]).tickFormat(pct).tickSize(4));

  const rows = bsvg.append("g").selectAll("g").data(films).join("g")
    .attr("class", d => `row${d.tonyLines ? " tony" : " none"}`)
    .attr("transform", (d, i) => `translate(0,${y(d, i)})`)
    .attr("tabindex", (d, i) => (i === 0 ? 0 : -1)).attr("role", "button")
    .attr("aria-label", d => `${d.movie}, ${d.year}: ${d.tonyLines ? `Tony speaks ${pct(d.share)} of the lines, rank ${d.rank}` : "Tony does not speak"}. Press Enter to show its network.`);
  rows.append("rect").attr("class", "hit").attr("x", 0).attr("width", BW).attr("y", 0).attr("height", ROW);
  rows.append("rect").attr("class", "slot").attr("x", x(0)).attr("width", x(0.4) - x(0)).attr("y", 6).attr("height", ROW - 12);
  rows.append("rect").attr("class", "bar").attr("x", x(0)).attr("width", d => x(d.share) - x(0)).attr("y", 6).attr("height", ROW - 12);
  rows.append("text").attr("class", "lbl").attr("x", LBL_W - 10).attr("y", ROW / 2 + 4).attr("text-anchor", "end")
    .text(d => (compact ? `'${String(d.year).slice(2)} ${shortTitle(d.movie).replace(/^The /, "").replace("Thor: The ", "Thor: ")}` : `${d.year} · ${shortTitle(d.movie)}`));
  rows.append("text").attr("class", "val").attr("x", d => (d.tonyLines ? x(d.share) + 6 : x(0) + 6)).attr("y", ROW / 2 + 4)
    .text(d => (d.tonyLines ? pct(d.share) : compact ? "–" : "no Tony lines"));
  rows.append("circle").attr("class", "mark").attr("cx", 6).attr("cy", ROW / 2).attr("r", 4);

  const barTip = d => `<b>${d.movie}</b> (${d.year})<br>${d.tonyLines
    ? `Tony: ${fmtInt(d.tonyLines)} of ${fmtInt(d.filmLines)} lines (${pct(d.share)}), ${ordinal(d.rank)} most lines`
    : `Tony does not speak. Most lines: ${d.topSpeaker}`}<div class="m">${fmtInt(d.filmLines)} lines in the film · click for its network</div>`;

  rows.on("click", (e, d) => pickFilm(d))
    .on("mousemove", (e, d) => showTip(e, barTip(d)))
    .on("mouseleave", hideTip)
    .on("focus", function (e, d) { tipOnEl(this, barTip(d)); })
    .on("blur", hideTip)
    .on("keydown", function (e, d) {
      const i = films.indexOf(d);
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickFilm(d); tipOnEl(this, barTip(d)); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const j = Math.max(0, Math.min(films.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
        rows.attr("tabindex", (_, k) => (k === j ? 0 : -1)).nodes()[j].focus();
      }
    });

  // annotation: the first and last Avengers-era bars the headline talks about
  const annotate = (movie, line) => {
    const i = films.findIndex(f => f.movie === movie);
    if (i < 0) return;
    bsvg.append("text").attr("class", "ann").attr("x", x(0.4) + 8).attr("y", y(null, i) + ROW / 2 + 4).text(line);
  };
  annotate("Avengers: Endgame", "still #1");
  const im = films.findIndex(f => f.movie === "Iron Man");
  if (im >= 0 && !compact) bsvg.append("text").attr("class", "ann-in").attr("x", x(0) + 7).attr("y", y(null, im) + ROW / 2 + 4).text("a third of the film");

  // ---------- network ----------
  const nsvg = d3.select(netEl).attr("viewBox", `0 0 ${NW} ${NH}`);
  const maxLines = d3.max(network.nodes, n => n.lines);
  const maxW = d3.max(network.edges, e => e.weight);
  const r = d3.scaleSqrt().domain([0, maxLines]).range([0, R]);         // area ∝ lines
  const w = d3.scaleLinear().domain([MIN_W, maxW]).range([0.8, R / 3]);      // width ∝ hand-offs
  const linkG = nsvg.append("g").attr("class", "links");
  const nodeG = nsvg.append("g").attr("class", "nodes");
  const layouts = new Map();

  function layout(movie) {
    if (layouts.has(movie)) return layouts.get(movie);
    const nodes = (network.nodesBy.get(movie) || []).map(n => ({ ...n }))
      .sort((a, b) => b.lines - a.lines);                                 // fixed start order = fixed layout
    const byId = new Map(nodes.map(n => [n.id, n]));
    const links = (network.edgesBy.get(movie) || []).filter(l => l.weight >= MIN_W && byId.has(l.source) && byId.has(l.target))
      .map(l => ({ ...l }));
    const tony = byId.get(TONY);
    if (tony) { tony.fx = NW / 2; tony.fy = NH / 2; }
    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id(n => n.id).distance(l => LINK[0] - LINK[1] * Math.sqrt(l.weight / maxW)).strength(0.25))
      .force("charge", d3.forceManyBody().strength(CHARGE))
      .force("collide", d3.forceCollide(n => r(n.lines) + (compact ? 7 : 12)).strength(0.9))
      .force("x", d3.forceX(NW / 2).strength(0.025))
      .force("y", d3.forceY(NH / 2).strength(0.035))
      .stop();
    for (let i = 0; i < 300; i++) {
      sim.tick();
      nodes.forEach(n => {
        const rr = r(n.lines) + 4;
        n.x = Math.max(PAD + rr, Math.min(NW - PAD - rr, n.x));
        n.y = Math.max(PAD + rr, Math.min(NH - PAD - rr, n.y));
      });
    }
    const tonyW = new Map(links.filter(l => l.touchesTony).map(l => [l.source.id === TONY ? l.target.id : l.source.id, l.weight]));
    const out = { nodes, links, tonyW, hasTony: !!tony };
    layouts.set(movie, out);
    return out;
  }

  let film = null, focusId = null, link = linkG.selectAll("line"), node = nodeG.selectAll("g");

  function nodeTip(d) {
    const tw = layouts.get(film.movie).tonyW.get(d.id);
    return `<b>${d.name}</b><br>${fmtInt(d.lines)} lines in ${shortTitle(film.movie)}${d.id === TONY ? "" : tw ? ` · ${fmtInt(tw)} hand-offs with Tony` : ""}`
      + `<div class="m">${fmtInt(d.degree)} hand-offs in all · in ${network.filmsOf.get(d.id).size} of ${films.length} films</div>`;
  }

  function drawNetwork(animate) {
    const L = layout(film.movie);
    const t = nsvg.transition().duration(animate ? 650 : 0).ease(d3.easeCubicInOut);
    link = linkG.selectAll("line").data(L.links, l => `${l.source.id}|${l.target.id}`)
      .join(
        enter => enter.append("line").attr("opacity", 0)
          .attr("x1", l => l.source.x).attr("y1", l => l.source.y).attr("x2", l => l.target.x).attr("y2", l => l.target.y),
        update => update,
        exit => exit.transition(t).attr("opacity", 0).remove())
      .attr("class", l => (l.touchesTony ? "tony" : null))
      .attr("stroke-width", l => w(l.weight));
    link.transition(t).attr("opacity", 1)
      .attr("x1", l => l.source.x).attr("y1", l => l.source.y).attr("x2", l => l.target.x).attr("y2", l => l.target.y);

    const ranked = [...L.nodes].sort((a, b) => b.lines - a.lines);
    const labelled = new Set(ranked.slice(0, LABELS).map(n => n.id));
    node = nodeG.selectAll("g.nd").data(L.nodes, n => n.id)
      .join(enter => {
        const g = enter.append("g").attr("class", "nd").attr("opacity", 0).attr("transform", n => `translate(${n.x},${n.y})`);
        g.append("circle");
        g.append("text").attr("class", "nm");
        return g;
      }, update => update, exit => exit.transition(t).attr("opacity", 0).remove())
      .classed("tony", n => n.id === TONY)
      .attr("tabindex", -1).attr("role", "button")
      .attr("aria-label", n => `${n.name}: ${n.lines} lines`);
    node.select("circle").transition(t).attr("r", n => Math.max(3, r(n.lines)));
    node.select("text.nm").text(n => n.name).attr("dy", n => -Math.max(3, r(n.lines)) - 5)
      .classed("off", n => !labelled.has(n.id));
    node.transition(t).attr("opacity", 1).attr("transform", n => `translate(${n.x},${n.y})`);
    const first = ranked.find(n => n.id === TONY) || ranked[0];
    node.filter(n => n === first).attr("tabindex", 0);

    node.on("mouseenter", (e, n) => setFocus(n.id))
      .on("click", (e, n) => { setFocus(n.id); showTip(e, nodeTip(n)); })
      .on("mousemove", (e, n) => showTip(e, nodeTip(n)))
      .on("mouseleave", () => { hideTip(); setFocus(null); })
      .on("focus", function (e, n) { setFocus(n.id); tipOnEl(this, nodeTip(n)); })
      .on("blur", () => { hideTip(); setFocus(null); })
      .on("keydown", function (e, n) {
        const i = ranked.indexOf(n);
        let j = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % ranked.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + ranked.length) % ranked.length;
        if (e.key === "Escape") { this.blur(); return; }
        if (j == null) return;
        e.preventDefault();
        node.attr("tabindex", m => (m === ranked[j] ? 0 : -1));
        node.filter(m => m === ranked[j]).node().focus();
      });

    // caption under the title
    const top = [...L.tonyW].sort((a, b) => b[1] - a[1])[0];
    const nameOf = id => L.nodes.find(n => n.id === id)?.name || id;
    titleEl.textContent = `${film.movie} (${film.year})`;
    sumEl.textContent = L.hasTony
      ? `${L.nodes.length} characters with 5+ lines, ${L.links.length} links. Tony's strongest link: ${nameOf(top[0])}, ${fmtInt(top[1])} hand-offs.`
      : `${L.nodes.length} characters with 5+ lines, ${L.links.length} links. Tony does not speak in this film; ${film.topSpeaker} has the most lines.`;
    paint();
  }

  function paint() {
    const L = layouts.get(film.movie);
    const centre = focusId || (L.hasTony ? TONY : null);
    const near = new Set([centre]);
    link.each(l => { if (l.source.id === centre || l.target.id === centre) { near.add(l.source.id); near.add(l.target.id); } });
    link.classed("hi", l => centre && (l.source.id === centre || l.target.id === centre))
      .classed("dim", l => centre && l.source.id !== centre && l.target.id !== centre);
    node.classed("dim", n => centre && !near.has(n.id)).classed("focus", n => n.id === focusId);
    node.select("text.nm").classed("show", n => n.id === focusId || (focusId && near.has(n.id) && r(n.lines) > 9));
    // linked highlight in the bar chart: every film the focused character speaks in
    const inFilms = focusId ? network.filmsOf.get(focusId) : null;
    rows.classed("has", d => !!inFilms && inFilms.has(d.movie)).classed("fade", d => !!inFilms && !inFilms.has(d.movie));
  }

  function setFocus(id) {
    if (id === focusId) return;
    focusId = id;
    paint();
  }

  function pickFilm(d) {
    if (film === d) return;
    const animate = film != null;
    film = d;
    focusId = null;
    rows.classed("on", f => f === d).attr("aria-pressed", f => f === d);
    drawNetwork(animate);
  }

  pickFilm(films.find(f => f.movie === (initial || "Avengers: Endgame")) || films[0]);
  return { selected: () => film && film.movie };
}

const ordinal = n => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

// Bar labels: drop the franchise prefix so every title fits the label column.
const shortTitle = m => m === "Guardians of the Galaxy Vol. 2" ? "Guardians Vol. 2"
  : m.replace(/^(Captain America|Avengers|Spider-Man): /, "");

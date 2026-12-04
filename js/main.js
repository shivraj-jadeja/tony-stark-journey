// Entry point. Starts the scroll reactor right away, then mounts each view only when its section
// is about to scroll into view (core/lazy.js). To add a view: write js/views/<name>.js exporting a
// mount function, give its section an id in index.html, and register it below.
import { loadArmors, loadComicSales, loadComicsByYear, loadDialogueByFilm, loadDialogueNetwork, loadEndgameTerritories, loadFilms, loadReception, loadSuits, loadVariants, loadWorld } from "./core/data.js";
import { mountWhenNear, whenIdle } from "./core/lazy.js";
import { responsive, syncScroll } from "./core/responsive.js";
import { initScrollReactor } from "./core/scrollReactor.js";
import { selectSuit } from "./core/selection.js";
import { comicsSpecRows, fillStat, initCountdown, renderSpec, suitSpecRows } from "./views/storyStats.js";

const $ = sel => document.querySelector(sel);

initScrollReactor();
initCountdown($("#days"), $("#daysLbl"));

// hero numbers
loadSuits().then(suits => fillStat("suits", suits.length));
loadFilms().then(films => fillStat("tonyFilms", films.filter(f => f.asTony && f.date && f.date <= new Date()).length));
loadComicsByYear().then(rows => fillStat("comicIssues", d3.sum(rows, d => d.issues).toLocaleString("en-US")));

// Chapter 1 · comics
mountWhenNear("#comics", async () => {
  const [{ mountComicsByYear }, rows] = await Promise.all([import("./views/comicsByYear.js"), loadComicsByYear()]);
  renderSpec($("#comicsSpec"), comicsSpecRows(rows));
  mountComicsByYear({ svg: $("#comicsChart"), box: $("#comicsBox"), tip: $("#comicsTip"), legend: $("#comicsLegend"), rows });
});

// Chapter 1 add-on · comic sales per issue, on the comics chart's year axis
mountWhenNear("#comicSales", async () => {
  const [{ mountComicSales }, rows, comics] = await Promise.all([import("./views/comicSales.js"), loadComicSales(), loadComicsByYear()]);
  mountComicSales({ svg: $("#comicSalesChart"), box: $("#comicSalesBox"), tip: $("#comicSalesTip"), rows, years: comics.map(d => d.year) });
  syncScroll($("#comicsBox"), $("#comicSalesBox"));   // on phones both boxes scroll sideways: keep the years lined up
});

// Chapter 2 · Mark I
mountWhenNear("#mk1Spec", async () => {
  const suits = await loadSuits();
  renderSpec($("#mk1Spec"), suitSpecRows(suits.find(s => s.mark === 1), suits.length));
});

// Chapter 3 · Hall of Armor: Armory Rings (opens on Mark 42, shared with the timeline)
mountWhenNear("#hall", async () => {
  const [{ mountArmoryRings }, armors, suits] = await Promise.all([import("./views/armoryRings.js"), loadArmors(), loadSuits()]);
  mountArmoryRings({ svg: $("#armoryChart"), panel: $("#suitPanel"), soundButton: $("#gearSound"), armors, suits });
  selectSuit(suits.find(s => s.mark === 42));
});

// Chapter 4 · suit timeline + box office
mountWhenNear("#surge", async () => {
  const [{ mountSuitTimeline }, suits, films] = await Promise.all([import("./views/suitTimeline.js"), loadSuits(), loadFilms()]);
  mountSuitTimeline({ svg: $("#timeline"), box: $("#timelineBox"), tip: $("#timelineTip"), suits, films });
});

// Chapter 6 · His voice: dialogue share per film, linked to that film's talk network
mountWhenNear("#voice", async () => {
  const [{ mountVoiceNetwork }, films, network] = await Promise.all([import("./views/voiceNetwork.js"), loadDialogueByFilm(), loadDialogueNetwork()]);
  responsive((compact, prev) => mountVoiceNetwork({ bars: $("#voiceBars"), net: $("#voiceNet"), box: $("#voiceBox"), tip: $("#voiceTip"),
    title: $("#voiceTitle"), summary: $("#voiceSummary"), films, network, compact, initial: prev?.selected() }));
});

// Side note in #voice · critics score vs worldwide gross; built the first time the panel is opened
$("#business")?.addEventListener("toggle", async function once(e) {
  if (!e.target.open) return;
  e.target.removeEventListener("toggle", once);
  try {
    const [{ mountReceptionScatter }, films] = await Promise.all([import("./views/receptionScatter.js"), loadReception()]);
    responsive(compact => mountReceptionScatter({ svg: $("#businessChart"), box: $("#businessBox"), tip: $("#businessTip"), legend: $("#businessLegend"), films, compact }));
  } catch (err) { console.error("[view business]", err); }
});

// The thread river and Chapter 7 · Temporal Loom share one model of the variants (core/loomLayout.js).
// The river starts once the first paint is done; the loom chart mounts when its section is near. The variants
// (~270 KB of CSV) are fetched and modelled at the first idle moment too, so they never compete with first paint.
const loom = new Promise(resolve => whenIdle(() => resolve(Promise.all([import("./core/loomLayout.js"), loadVariants()])
  .then(([{ buildLoomModel, tintOf }, variants]) => {
    const model = buildLoomModel(variants);
    return { model, tints: model.lanes.map(l => tintOf(l.name)), fetched: variants.fetched };
  }))));
loom.then(({ model, fetched }) => {
  fillStat("variants", model.total.toLocaleString("en-US"));
  if (fetched) fillStat("variantsFetched", d3.utcFormat("%b %-d, %Y")(new Date(fetched)));
});
const river = new Promise(resolve => whenIdle(async () => {
  try {
    const [{ initThreadRiver }, { model, tints }] = await Promise.all([import("./core/threadRiver.js"), loom]);
    const flow = initThreadRiver({ canvas: $("#thread-river"), model, tints, start: $("[data-river-start]"), stage: $("#loomStage"), end: $("[data-river-end]") });
    if (new URLSearchParams(location.search).has("debug")) window.__river = flow;   // for profiling: __river.stats()
    resolve(flow);
  } catch (err) { console.error("[thread river]", err); resolve(null); }
}));
mountWhenNear("#loom", async () => {
  const [{ mountTemporalLoom }, { model }, flow] = await Promise.all([import("./views/temporalLoom.js"), loom, river]);
  mountTemporalLoom({ stage: $("#loomStage"), panel: $("#loomPanel"), tip: $("#loomTip"), search: $("#loomSearch"), options: $("#loomOptions"),
    quick: document.querySelectorAll(".loom-quick"), legend: $("#loomLegend"), lensBox: $("#loomLens"), lensNote: $("#loomLensNote"), model, river: flow });
});

// Chapter 8 · the snap
mountWhenNear("#snap", async () => {
  const { mountSnapExplode } = await import("./views/snapExplode.js");
  await mountSnapExplode({ stage: $("#snapStage"), keys: $("#snapKeys"), src: "assets/img/endgame-snap-1920.webp" });
});
mountWhenNear("#mk85Spec", async () => {
  const suits = await loadSuits();
  renderSpec($("#mk85Spec"), suitSpecRows(suits.find(s => s.mark === 85), suits.length));
});

// Chapter 5 · Armor Intelligence Lab: explicit description evidence, not capability scores.
mountWhenNear("#evidence", async () => {
  const [{ mountEvidence }, suits] = await Promise.all([import("./views/armorEvidence.js"), loadSuits()]);
  await mountEvidence(document.querySelector("#evidenceLab"), suits);
});

// Chapter 8 add-on · Endgame gross by territory (symbol map)
mountWhenNear("#endgameMap", async () => {
  const [{ mountEndgameMap }, world, territories] = await Promise.all([import("./views/endgameReach.js"), loadWorld(), loadEndgameTerritories()]);
  responsive(compact => mountEndgameMap({ svg: $("#endgameMapChart"), box: $("#endgameMapBox"), tip: $("#endgameMapTip"), world, territories, compact }));
});

// Warm-up: a few seconds after load, fetch the code and data of the views added on 2026-11-29 while the browser is
// idle, so they draw at once when the reader scrolls to them. Loaders cache their promise, so nothing is fetched twice.
addEventListener("load", () => setTimeout(() => whenIdle(() => {
  if (navigator.connection?.saveData) return;
  [() => import("./views/voiceNetwork.js"), loadDialogueByFilm, loadDialogueNetwork, () => import("./views/comicSales.js"), loadComicSales,
    () => import("./views/endgameReach.js"), loadEndgameTerritories, loadWorld].forEach(f => f().catch(() => {}));
}), 2500), { once: true });

// Entry point. Starts the scroll reactor right away, then mounts each view only when its section
// is about to scroll into view (core/lazy.js). To add a view: write js/views/<name>.js exporting a
// mount function, give its section an id in index.html, and register it below.
import { loadArmors, loadComicSales, loadComicsByYear, loadDialogueByFilm, loadDialogueNetwork, loadEndgameTerritories, loadFilms, loadReception, loadSuits, loadVariants, loadWorld } from "./core/data.js";
import { mountWhenNear, whenIdle } from "./core/lazy.js";
import { responsive, syncScroll } from "./core/responsive.js";
import { initScrollReactor } from "./core/scrollReactor.js";
import { initScrollScenes } from "./core/scrollScenes.js";
import { selectSuit } from "./core/selection.js";
import { comicsSpecRows, fillStat, initCountdown, renderSpec, suitSpecRows } from "./views/storyStats.js";

const $ = sel => document.querySelector(sel);
// Dynamic import with one retry under a fresh URL: a module request that failed once stays failed in the module map,
// so a lazy-mount retry (core/lazy.js) would otherwise fail again forever.
const load = path => import(path).catch(() => import(`${path}?retry=${Date.now()}`));

initScrollReactor();
initScrollScenes();
initCountdown($("#days"), $("#daysLbl"));

// hero numbers
loadSuits().then(suits => fillStat("suits", suits.length));
loadFilms().then(films => fillStat("tonyFilms", films.filter(f => f.asTony && f.date && f.date <= new Date()).length));
loadComicsByYear().then(rows => fillStat("comicIssues", d3.sum(rows, d => d.issues).toLocaleString("en-US")));

// Chapter 1 · comics
mountWhenNear("#comics", async () => {
  const [{ mountComicsByYear }, rows] = await Promise.all([load("./views/comicsByYear.js"), loadComicsByYear()]);
  renderSpec($("#comicsSpec"), comicsSpecRows(rows));
  mountComicsByYear({ svg: $("#comicsChart"), box: $("#comicsBox"), tip: $("#comicsTip"), legend: $("#comicsLegend"), rows });
});

// Chapter 1 add-on · comic sales per issue, on the comics chart's year axis
mountWhenNear("#comicSales", async () => {
  const [{ mountComicSales }, rows, comics] = await Promise.all([load("./views/comicSales.js"), loadComicSales(), loadComicsByYear()]);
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
  const [{ mountArmoryRings }, armors, suits] = await Promise.all([load("./views/armoryRings.js"), loadArmors(), loadSuits()]);
  mountArmoryRings({ svg: $("#armoryChart"), panel: $("#suitPanel"), soundButton: $("#gearSound"), armors, suits });
  selectSuit(suits.find(s => s.mark === 42));
});

// Chapter 5 · suit timeline + box office
mountWhenNear("#surge", async () => {
  const [{ mountSuitTimeline }, suits, films] = await Promise.all([load("./views/suitTimeline.js"), loadSuits(), loadFilms()]);
  mountSuitTimeline({ svg: $("#timeline"), box: $("#timelineBox"), tip: $("#timelineTip"), suits, films });
});

// Chapter 7 · His voice: dialogue share per film, linked to that film's talk network
mountWhenNear("#voice", async () => {
  const [{ mountVoiceNetwork }, films, network] = await Promise.all([load("./views/voiceNetwork.js"), loadDialogueByFilm(), loadDialogueNetwork()]);
  responsive((compact, prev) => mountVoiceNetwork({ bars: $("#voiceBars"), net: $("#voiceNet"), box: $("#voiceBox"), tip: $("#voiceTip"),
    title: $("#voiceTitle"), summary: $("#voiceSummary"), films, network, compact, initial: prev?.selected() }));
});

// Chapter 6 · box office: critics score vs worldwide gross (was a closed side note in #voice until Dec 4)
mountWhenNear("#business", async () => {
  const [{ mountReceptionScatter }, films] = await Promise.all([load("./views/receptionScatter.js"), loadReception()]);
  responsive(compact => mountReceptionScatter({ svg: $("#businessChart"), box: $("#businessBox"), tip: $("#businessTip"), legend: $("#businessLegend"), films, compact }));
});

// The thread river and Chapter 9 · Temporal Loom share one model of the variants (core/loomLayout.js).
// The river starts once the first paint is done; the loom chart mounts when its section is near. The variants
// (~270 KB of CSV) are fetched and modelled at the first idle moment too, so they never compete with first paint.
// getLoom() caches the model; a failed fetch is forgotten so the next caller (the river, a loom mount retry) tries again.
let loomP = null;
const getLoom = () => loomP ||= Promise.all([import("./core/loomLayout.js"), loadVariants()])
  .then(([{ buildLoomModel, tintOf }, variants]) => {
    const model = buildLoomModel(variants);
    return { model, tints: model.lanes.map(l => tintOf(l.name)), fetched: variants.fetched };
  })
  .catch(err => { loomP = null; throw err; });
let flowP = null;   // the river: started once the model is in; if it fails, the loom still mounts without it
const getRiver = () => flowP ||= getLoom().then(async ({ model, tints }) => {
  const { initThreadRiver } = await import("./core/threadRiver.js");
  const flow = initThreadRiver({ canvas: $("#thread-river"), model, tints, start: $("[data-river-start]"), stage: $("#loomStage"), end: $("[data-river-end]") });
  if (new URLSearchParams(location.search).has("debug")) window.__river = flow;   // for profiling: __river.stats()
  return flow;
}).catch(err => { console.error("[thread river]", err); flowP = null; return null; });
whenIdle(() => {
  getLoom().then(({ model, fetched }) => {
    fillStat("variants", model.total.toLocaleString("en-US"));
    if (fetched) fillStat("variantsFetched", d3.utcFormat("%b %-d, %Y")(new Date(fetched)));
  }).catch(err => console.error("[variants]", err));
  getRiver();
});
mountWhenNear("#loom", async () => {
  const [{ mountTemporalLoom }, { model }, flow] = await Promise.all([load("./views/temporalLoom.js"), getLoom(), getRiver()]);
  mountTemporalLoom({ stage: $("#loomStage"), panel: $("#loomPanel"), tip: $("#loomTip"), search: $("#loomSearch"), options: $("#loomOptions"),
    quick: document.querySelectorAll(".loom-quick"), legend: $("#loomLegend"), lensBox: $("#loomLens"), lensNote: $("#loomLensNote"), model, river: flow });
});

// Chapter 8 · the snap
mountWhenNear("#snap", async () => {
  const { mountSnapExplode } = await load("./views/snapExplode.js");
  await mountSnapExplode({ stage: $("#snapStage"), keys: $("#snapKeys"), src: "assets/img/endgame-snap-1920.webp" });
});
mountWhenNear("#mk85Spec", async () => {
  const suits = await loadSuits();
  renderSpec($("#mk85Spec"), suitSpecRows(suits.find(s => s.mark === 85), suits.length));
});

// Chapter 4 · Armor DNA
mountWhenNear("#evidence", async () => {
  const [{ mountEvidence }, suits] = await Promise.all([load("./views/armorEvidence.js"), loadSuits()]);
  await mountEvidence(document.querySelector("#evidenceLab"), suits);
});

// Chapter 8 add-on · Endgame gross by territory (symbol map)
mountWhenNear("#endgameMap", async () => {
  const [{ mountEndgameMap }, world, territories] = await Promise.all([load("./views/endgameReach.js"), loadWorld(), loadEndgameTerritories()]);
  responsive(compact => mountEndgameMap({ svg: $("#endgameMapChart"), box: $("#endgameMapBox"), tip: $("#endgameMapTip"), world, territories, compact }));
});

// Warm-up: a few seconds after load, fetch the code and data of the views added on 2026-11-29 while the browser is
// idle, so they draw at once when the reader scrolls to them. Loaders cache their promise, so nothing is fetched twice.
addEventListener("load", () => setTimeout(() => whenIdle(() => {
  if (navigator.connection?.saveData) return;
  [() => load("./views/voiceNetwork.js"), loadDialogueByFilm, loadDialogueNetwork, () => load("./views/comicSales.js"), loadComicSales,
    () => load("./views/endgameReach.js"), loadEndgameTerritories, loadWorld].forEach(f => f().catch(() => {}));
}), 2500), { once: true });

// Loaders for data/processed/*. Each file is fetched once and shared by every view that asks for it.
// Columns are documented in data/README.md; regenerate the files with scripts/build_processed.py.
const d3 = window.d3;
const cache = new Map();
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
};
const date = s => (s ? new Date(`${s}T00:00:00`) : null);

export const ERAS = ["Foundations", "Prototypes / Specialists", "Post-Malibu"];

export const loadSuits = () => once("suits", () =>
  d3.csv("data/processed/suits.csv", r => {
    const start = date(r.date_start), end = date(r.date_end);
    return {
      mark: +r.mark,
      model: r.model,
      era: r.era,
      codename: r.codename || null,
      ability: r.ability,
      dateLabel: r.date_label,
      start, end,
      mid: new Date((+start + +end) / 2),
      interval: r.date_is_interval === "true",
      value: +r.value_usd,
      films: r.films ? r.films.split("|") : []
    };
  }).then(rows => {
    const byValue = [...rows].sort((a, b) => b.value - a.value);
    rows.forEach(s => (s.rank = byValue.indexOf(s) + 1));
    return rows;
  }));

export const loadFilms = () => once("films", () =>
  d3.csv("data/processed/films.csv", r => ({
    title: r.title,
    short: r.short,
    date: date(r.release_date),
    gross: r.worldwide_gross_usd ? +r.worldwide_gross_usd : null,
    imdbId: r.imdb_id,
    rating: r.imdb_rating ? +r.imdb_rating : null,
    rdjRole: r.rdj_role || null,
    asTony: /tony stark|iron man/i.test(r.rdj_role || "")
  })));

// Every armor Tony wore (MCU + main comics) plus the ones he built for others. Rules: build_armors() in build_processed.py.
export const loadArmors = () => once("armors", () =>
  d3.csv("data/processed/armors_all.csv", r => ({
    id: r.id,
    name: r.name,
    universe: r.universe,                 // "MCU" | "Comics"
    ring: r.ring,                         // "outer" (famous 12) | "inner" | "others" (built for someone else)
    rank: r.rank ? +r.rank : null,
    group: r.group || null,               // wearer, for ring "others"
    appearances: +r.appearances || 0,
    unit: r.unit,                         // "appearances" (MCU) | "issues" (comics)
    mark: r.mark ? +r.mark : null,
    codename: r.codename || null,
    era: r.era || null,
    ability: r.ability || null,
    built: r.built || null,
    value: r.value_usd ? +r.value_usd : null,
    films: r.films ? r.films.split("|") : [],
    first: r.first_appearance || null,
    firstYear: r.first_year ? +r.first_year : null,
    lastYear: r.last_year ? +r.last_year : null,
    designer: r.lead_designer || null,
    creators: r.creators || null,
    weight: r.weight || null,
    height: r.height || null,
    capabilities: r.capabilities ? r.capabilities.split("|") : [],
    url: r.source_url
  })));

export const loadComicsByYear = () => once("comicsByYear", () =>
  d3.csv("data/processed/comics_tony_by_year.csv", d3.autoType));

// Every Tony Stark variant in the Marvel Database, with its appearances per year. Rules: build_variants() in build_processed.py.
export const loadVariants = () => once("variants", () => Promise.all([
  d3.csv("data/processed/variants.csv", r => ({
    id: r.id,                             // Marvel Database page title
    name: r.name,
    designation: r.designation,           // "Earth-199999", "Clone, Earth-616"
    reality: r.reality || null,
    lane: r.lane,
    alias: r.alias || null,
    appearances: +r.appearances || 0,
    minor: +r.minor_appearances || 0,
    firstYear: r.first_year ? +r.first_year : null,
    lastYear: r.last_year ? +r.last_year : null,
    first: r.first_appearance || null,
    death: r.death || null,
    deathYear: r.death_year ? +r.death_year : null,
    identity: r.identity || null,
    creators: r.creators || null,
    chapters: r.chapters ? r.chapters.split("|") : [],
    teams: r.teams ? r.teams.split("|") : [],
    occupation: r.occupation ? r.occupation.split("|") : [],
    killedBy: r.killed_by ? r.killed_by.split("|") : [],
    cause: r.cause_of_death || null,
    armors: r.armors ? r.armors.split("|") : [],
    seen: { comics: +r.seen_comics || 0, tv: +r.seen_tv || 0, film: +r.seen_film || 0, other: +r.seen_other || 0 },
    url: r.source_url
  })),
  d3.csv("data/processed/variant_years.csv", r => ({ id: r.id, year: +r.year, n: +r.appearances + +r.minor_appearances })),
  d3.csv("data/processed/variants_meta.csv")
]).then(([variants, years, meta]) => {
  const byId = d3.group(years, y => y.id);
  variants.forEach(v => { v.years = byId.get(v.id) || []; });
  variants.fetched = meta.find(m => m.key === "fetched")?.value || null;   // the day the wiki was read
  return variants;
}));

// Tony's share of the dialogue in each of the 18 films of the Kaggle MCU dialogue set. Rules: build_dialogue().
export const loadDialogueByFilm = () => once("dialogueByFilm", () =>
  d3.csv("data/processed/dialogue_tony_by_film.csv", r => ({
    movie: r.movie,
    short: r.short || null,
    year: +r.year,
    filmLines: +r.film_lines,
    tonyLines: +r.tony_lines,
    share: +r.tony_share,
    rank: r.tony_rank ? +r.tony_rank : null,
    topSpeaker: r.top_speaker
  })));

// Who-speaks-after-whom network per film (nodes: characters with 5+ lines). Counts only; no script text.
export const loadDialogueNetwork = () => once("dialogueNetwork", () => Promise.all([
  d3.csv("data/processed/dialogue_network_nodes.csv", r => ({
    movie: r.movie, id: r.character, name: r.name, lines: +r.lines, degree: +r.weighted_degree, isTony: r.is_tony === "True"
  })),
  d3.csv("data/processed/dialogue_network_edges.csv", r => ({
    movie: r.movie, source: r.source, target: r.target, weight: +r.weight, touchesTony: r.touches_tony === "True"
  }))
]).then(([nodes, edges]) => ({
  nodes, edges,
  nodesBy: d3.group(nodes, n => n.movie),
  edgesBy: d3.group(edges, e => e.movie),
  filmsOf: d3.rollup(nodes, v => new Set(v.map(n => n.movie)), n => n.id)
})));

// Avengers: Endgame North American daily box office, 2019 run and 2026 re-release. Preview rows are dropped: The
// Numbers folds preview grosses into the next day. Rules: build_endgame().
export const loadEndgameDaily = () => once("endgameDaily", () =>
  d3.csv("data/processed/endgame_daily.csv", r => (r.preview === "True" ? null : {
    date: date(r.date),
    run: r.run,                           // "2019" | "2026 re-release"
    gross: +r.gross_usd,
    total: +r.total_gross_usd,
    theaters: +r.theaters,
    day: r.day ? +r.day : null
  })));

// Endgame total gross in 45 territories outside North America, plus the world map it is drawn on.
export const loadEndgameTerritories = () => once("endgameTerritories", () =>
  d3.csv("data/processed/endgame_territories.csv", r => ({
    territory: r.territory,
    iso3: r.iso3,
    onMap: r.on_world_map === "True",
    release: date(r.release_date),
    opening: r.opening_weekend_usd ? +r.opening_weekend_usd : null,
    total: +r.total_usd
  })));

// Course demo world geometry (Code demos/06 - Maps and Layouts); feature ids are ISO-3 codes.
export const loadWorld = () => once("world", () => d3.json("data/geo/world.geojson"));

// 30 Marvel films with budget, grosses and Rotten Tomatoes scores (Kaggle). Money in US$ millions. Rules: build_reception().
export const loadReception = () => once("reception", () =>
  d3.csv("data/processed/film_reception.csv", r => ({
    title: r.title,
    short: r.short || null,
    year: +r.year,
    tony: r.tony === "True",
    budget: r.budget_musd ? +r.budget_musd : null,
    worldwide: r.worldwide_musd ? +r.worldwide_musd : null,
    critics: r.critics_pct ? +r.critics_pct : null,
    audience: r.audience_pct ? +r.audience_pct : null
  })));

// Main Iron Man series, yearly average per issue from USPS statements (Comichron). Rules: build_comic_sales().
export const loadComicSales = () => once("comicSales", () =>
  d3.csv("data/processed/comic_sales_by_year.csv", r => ({
    year: +r.year,
    paid: +r.paid_avg,
    printed: +r.printed_avg,
    sellThrough: +r.sell_through_pct,
    price: +r.cover_price_usd,
    unreliable: /repeats/i.test(r.note || "")      // 1983 repeats the 1982 statement
  })));

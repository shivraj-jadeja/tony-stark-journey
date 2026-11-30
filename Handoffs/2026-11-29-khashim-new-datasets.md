# 2026-11-29 · Khashim · New datasets, cleaned and ready for charts

Brief for whoever builds the next views (Claude Code or a teammate). The data work is done; this note says what
is new, what each file can show, and which course slides each new chart should follow. Read `README.md`
("Adding a view", "Performance rules") and `data/README.md` first.

## What changed

| File | Change |
|---|---|
| `scripts/fetch_raw.py` | New source `openintro` (`python scripts/fetch_raw.py openintro`) |
| `scripts/build_processed.py` | Five new steps at the end: `build_dialogue`, `build_reception`, `build_endgame`, `build_comic_sales`, `build_pageviews`. Every rule is in their docstrings/constants. |
| `data/raw/kaggle/mcu_dialogue/` | MCU dialogue (Kaggle, pdunton): 15,724 lines, 18 films, downloaded by hand |
| `data/raw/kaggle/marvel_movies.csv` | Kaggle "What Is The Best Performing Marvel Movie" (30 films, RT scores, budgets) |
| `data/raw/the_numbers/` | Avengers: Endgame daily, weekend and per-territory box office, copied from the-numbers.com on 2026-11-29 |
| `data/raw/comichron/` | Iron Man postal-statement sales, 1980–2011, copied from comichron.com on 2026-11-29 |
| `data/raw/wikimedia/` | Pageviews CSV (2026-10-30 to 2026-11-28) |
| `data/raw/openintro/mcu_films.csv` | 22 Infinity Saga films (opening weekend, US/world gross). Not used by a build step yet; a cross-check for `film_reception.csv` |
| `data/processed/` | 10 new files (below) |
| `data/README.md` | Sources table + a section per new processed file |

## Rebuild warning

`data/raw/imdb/` is git-ignored and is **not** on Khashim's machine. Running the full `build_processed.py` without
it blanks the IMDb ratings in `films.csv`. Either run `python scripts/fetch_raw.py imdb` first, or rebuild only the
new files (command in `data/README.md`). I checked: `films.csv` and all other existing processed files are unchanged.

## New processed files and what they say

| File | Rows | First things the data shows |
|---|---|---|
| `dialogue_tony_by_film.csv` | 18 | Tony speaks 37% of all lines in Iron Man and Iron Man 3, 16–18% in the first three Avengers films, 13% in Infinity War and Endgame, 6% in Homecoming (4th there). He is the top speaker in every Avengers film. 1,788 lines in total. |
| `dialogue_by_character.csv` | 896 | Every speaking character per film, with share and rank |
| `dialogue_network_nodes.csv` / `_edges.csv` | 366 / 1,310 | Tony's strongest link changes: Pepper in Iron Man (153 hand-offs), Steve Rogers in The Avengers (106) and Endgame (66). Howard Stark is his #3 link in Endgame (39). |
| `film_reception.csv` | 30 | Budget, grosses, Rotten Tomatoes critics/audience, `tony` flag (9 of Tony's films) |
| `endgame_daily.csv` / `endgame_weekend.csv` | 177 / 25 | $157.5M opening day, $357.1M opening weekend, $858.4M by Sep 2019; the 2026 "Encore" re-release added ~$40M (now $898.5M) |
| `endgame_territories.csv` | 45 | China $632.1M is more than the next five territories combined; ISO-3 codes match the course `world.geojson` |
| `comic_sales_by_year.csv` | 29 | Paid circulation ~200k/issue in the 1980s, collapse to 65k in 1996, Heroes Return bounce to 184k in 1997, ~40–55k in the 2000s |
| `pageviews_daily.csv` | 90 | Doctor Doom views jump from ~4k/day to 21k/day around Nov 23–27, 2026 |

Data rules worth repeating in the write-up:
- **Dialogue network** = who speaks right after whom (the source has no scene breaks). Weights of 1–2 can be scene-cut noise; filter to `weight >= 3` when drawing. Only characters with ≥ 5 lines in a film are nodes.
- **Dialogue text is script text**: show counts only. Never put lines from `mcu.csv` on the page.
- **Comichron 1983** repeats 1982 (filed in error): skip or mark it. No values for 2005–07 or after 2011: leave gaps, do not interpolate.
- **Endgame territories**: Hong Kong and Singapore have no polygon in `world.geojson`; place them by coordinates (Hong Kong 22.32 N, 114.17 E; Singapore 1.35 N, 103.82 E).
- **Pageviews** only cover 30 days so far. Khashim will add an all-time file to `data/raw/wikimedia/`; `build_pageviews()` merges every CSV in that folder, so just rerun it.

## Proposed views (in story order)

The course needs ≥ 5 technique types, one innovative (`Course Project/Instruction.txt`, "Technical Requirements").
Today the page has: area/line (comics by year), radial rings (Armory Rings), beeswarm (suit timeline), the Temporal
Loom (innovative) and the Mark 85 explosion. The views below add **bar chart, node-link network, scatter plot and
symbol map**, and give the Snap and Doom chapters real data (WIP feedback: charts "showed nearly the same thing").

### 1. "His voice" — Tony's share of every film (bar chart), linked to "Who he talks to" (network)
Place: new section after `#surge` (2012 → Civil War is where the share drops).
- **Bar chart** from `dialogue_tony_by_film.csv`: one bar per film, ordered by release, length = `tony_share`.
  Films where Tony does not speak stay as empty slots so the gaps are visible. Tony's bar colour = the page's MCU red;
  others grey. Course: bar chart = one categorical key + one quantitative attribute, line marks, length on an aligned
  scale (`05 - Tables.pptx`, slide 7); most important attribute on the most effective channel, position/length
  (`04 - Marks & Channels.pptx`, slides 15–16).
- **Click a bar → network for that film** (`dialogue_network_*.csv`, filter `movie`). Force-directed node-link
  (`d3.forceSimulation`), node area = `lines`, link width = `weight`, Tony outlined, his links highlighted, others
  de-emphasised. Course: node-link diagrams suit small/sparse networks and path/neighbour tasks; force-directed
  layouts show clusters but are nondeterministic and edge length is not meaningful
  (`13 - Networks Trees.pdf`, "Node-link diagrams", "Force-directed layouts", "Adjacency matrix vs node-link diagram").
  Fix the random seed or pre-run the simulation so the layout does not jump between visits.
- Interaction: bar click = select, tooltip = details on demand, linked highlight between the two views
  (`08 - Interactive Visualization.pdf`, "Select", "Tooltips", "Highlighting": change outline/size and de-emphasise
  other items rather than recolouring).
- Story text: "In 2008 Tony carried a third of the film. By Endgame he shared the screen with a whole team — and his
  closest partner was Steve Rogers."

### 2. "Was Tony good for business?" (scatter plot)
Place: inside `#surge` or right after view 1.
- `film_reception.csv`: x = `critics_pct`, y = `worldwide_musd`, point marks; colour hue = `tony` (categorical,
  two values only); optional size = `budget_musd`. Label Tony's nine films.
- Course: scatter plot = two quantitative attributes, point marks, x/y position, plus colour/size
  (`04 - Marks & Channels.pptx`, slides 11–13); tasks = trends, outliers, correlation (`05 - Tables.pptx`, slide 5).
  Colour hue is for identity, not magnitude (`04`, slide 17). Few colour bins (`04`, slides 29–31).

### 3. Sacrifice — "The week after the snap" (line chart) + "The world said goodbye" (symbol map)
Place: `#snap`, after the Mark 85 explosion.
- **Line chart** from `endgame_daily.csv` (2019 run): x = date, y = daily gross. Annotate opening day and the
  May 3–5 second weekend. Show the 2026 re-release as a separate small panel, not on the same axis (a 7-year gap).
  Course: line chart for an ordered key (`05 - Tables.pptx`, slides 8 and 11). Avoid a dual-axis chart
  (`05`, slide 12).
- **Symbol map** from `endgame_territories.csv` on the course `world.geojson`: one circle per territory at its
  centroid (`d3.geoCentroid`), circle area = `total_usd` (`d3.scaleSqrt`). Use a symbol map, not a choropleth:
  choropleth area depends on geography, not value, and raw totals mimic population (`12 - Maps.pdf`, "Choropleth
  maps", "Choropleth best practices", "Symbol maps"). Use `d3.geoNaturalEarth1` or Equal Earth; every projection
  distorts something (`12`, "Cartographic projections"). Copy the geometry from the course folder:
  `Documents\CSE 478\Code demos\06 - Maps and Layouts\world.geojson` → `data/geo/world.geojson`, and credit it.
  Join on `feature.id === row.iso3`.
- Story text: "Endgame earned $2.04 billion outside North America. China alone gave $632 million."

### 4. Comics chapter add-on — sales line under the issues-per-year chart
Place: `#comics`, below the existing area chart, same x scale (aligned small multiple, not a second y-axis).
- `comic_sales_by_year.csv`: `paid_avg` as a line; gaps for missing years; mark 1983 as unreliable.
  Mark the 2008 Iron Man film year. Course: aligned views with a common scale beat a dual axis
  (`04 - Marks & Channels.pptx`, slide 25 "common frame/scale and alignment"; `05`, slide 12);
  "Eyes beat memory" (`14 - Rules of Thumb.pdf`, rule 3).

### 5. Doom epilogue — "The internet noticed" (multi-line chart)
Place: `.doom-hero`, before the countdown.
- `pageviews_daily.csv`: one line per article, direct labels at the line ends instead of a legend.
  Wait for the all-time file before final styling; until then the 30-day view works as a placeholder.

## Storytelling checklist for all new views (from `06 - Storytelling.pptx`)
- Each view has a one-sentence headline that states the finding (messaging, slide 13).
- Highlight + annotation on the one data point the text talks about (visual structuring, slide 12).
- Shared encodings across views: Tony = MCU red everywhere, comics = gold (object continuity, slide 12).
- Name the rhetorical devices in the write-up: comparison (Tony vs others), anchoring (opening-day number),
  provenance (source line under every chart) (slide 28).
- Overview first, details on demand (`14 - Rules of Thumb.pdf`, rule 5).

## Where to add code (from `README.md`)
1. `js/views/<name>.js` exporting `mount<Name>({...})`.
2. A loader per new file in `js/core/data.js` (follow `loadFilms`).
3. Markup in the section in `index.html`; a CSS block per view in `css/charts.css`.
4. Register with `mountWhenNear("#section", ...)` in `js/main.js`.
5. Add each new chart's container class to `shieldOn` in `js/core/threadRiver.js` so the thread river dims under it.
6. Update the "Views" and "Datasets" lists in the Sources section of `index.html`.

## Next steps, in order
1. View 1 (bar + network): new technique types, strongest story beat.
2. View 3 (line + symbol map): gives the Sacrifice chapter data.
3. View 2 (scatter).
4. View 4 (comic sales line).
5. View 5 (pageviews) once the all-time file is in.

## Open questions for the team
- Should the dialogue chapter sit after `#surge` (2012–16) or replace part of it?
- Keep the 2026 Endgame re-release in the story, or leave it to a footnote?
- Does the scatter plot belong in the main story or as an optional panel?

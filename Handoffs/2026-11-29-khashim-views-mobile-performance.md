# 2026-11-29 · Khashim · New views, story trim, phones and load time

One handoff for the whole session. It builds on `2026-11-29-khashim-new-datasets.md` (the data brief, kept as its own
file) and replaces the per-view handoffs and the prompts file written earlier the same day.

The session did four things, in this order:
1. Built four views from the new datasets.
2. Trimmed the finance-heavy parts so they serve Tony's story instead of reading as a studio report.
3. Made those views work on phones.
4. Made the page lighter to load, without changing how teammates' charts look or behave.

Commit `a1d55ae` holds the first build and the datasets. Everything after it (trim, phones, load time and this file)
is uncommitted at the time of writing.

## What changed

### The views (as they are now)

| View | Where | File | Technique |
|---|---|---|---|
| 1 · His voice | New section `#voice`, after Chapter 4 (`#surge`) | `js/views/voiceNetwork.js` | Bar chart linked to a force-directed node-link network |
| 2 · Was Tony good for business? | Closed side panel at the end of `#voice` | `js/views/receptionScatter.js` | Scatter plot |
| 3 · The world came to say goodbye | Inside `#snap`, after the Mark 85 explosion and spec strip | `js/views/endgameReach.js` | Symbol map |
| 4 · Comic sales | Inside `#comics`, under the issues-per-year chart | `js/views/comicSales.js` | Line chart aligned with the existing area chart |

**View 1 · "In 2008 Tony spoke a third of the lines. By Endgame, one in eight."**
- **Bars** (`dialogue_tony_by_film.csv`): one row per film (18) in release order, length = `tony_share` on a shared
  0–40% scale, Tony's bars MCU red. Films where Tony doesn't speak keep an empty dashed slot (Khashim's decision: no
  grey top-speaker bar; the top speaker is in the tooltip). Annotations: "a third of the film" (Iron Man), "still #1"
  (Endgame).
- **Network** (`dialogue_network_*.csv`): clicking a bar shows that film's who-speaks-after-whom network.
  - Node area = `lines`, with one `scaleSqrt` domain for all films so sizes compare across films.
  - Link width = `weight`. Links with weight < 3 are not drawn.
  - Tony is pinned at the centre, red with a white outline, and his links are red. Nodes not linked to the focused
    character fade.
- **Stable layout:** each film's layout is solved once with the simulation stopped (300 ticks, d3's seeded random
  source, fixed node order), cached, and eased between films with keyed joins. No simulation runs live.
- **Linked highlight:** hovering, focusing or tapping a character puts a cyan dot on every film they have 5+ lines in.
- **Keyboard:** each chart is one Tab stop. ↑/↓ and Enter in the bars, the arrow keys and Esc in the network.
- Opens on Endgame. The eyebrow is "Interlude · His voice", so the Loom and Snap chapter numbers stay as they are.

**View 2 · "Tony's nine films made a median $1.2 billion. The other 21 Marvel films: $714 million."**
- **Why it's a side note:** it was first its own section, `#business`. It's about the franchise rather than the
  character, and Chapter 4's box-office strip already shows that Tony's films made money. It now lives in a closed
  `<details class="panel side-panel" id="business">`, built the first time it's opened.
- **Chart** (`film_reception.csv`): x = `critics_pct`, y = `worldwide_musd`, area = `budget_musd`. Hue = `tony`,
  two values only. Dashed median line per group. Tony's films are labelled directly. Arrow keys go from highest gross down.
- **The text names the confound:** four of Tony's nine are Avengers films, with the three biggest budgets in the set.
  Reviews predict gross weakly (Black Panther 96% / $1.34B vs Endgame 94% / $2.80B; r = 0.40 over all 30).
- `data/README.md` has no URL for this Kaggle dataset, so Sources names it without a link.

**View 3 · "The world came to say goodbye. China alone paid $632 million to see him go."**
- **Symbol map** (`endgame_territories.csv`) on an Equal Earth projection (Antarctica dropped). One circle per
  territory, area = `total_usd`, drawn largest first.
- **Circle position:** the centroid of each country's largest polygon, so France stays in Europe. Hong Kong and
  Singapore have no polygon and are placed by coordinates.
- Direct labels for the biggest territories, a size key, tooltips, and arrow keys from largest down.
- **The text treats ticket sales as a count of who showed up,** with the opening-day anchor ($157.5M in North America
  on April 26, 2019, including $60M of previews).
- **The source line explains the headline gap:** the 45 mapped territories add up to $1.82B, and $225.8M is "Rest of
  world" with no location.
- **Removed in the trim:** the Endgame daily box-office line chart and its 2026 re-release panel. Right after
  "I am Iron Man" it read like an earnings report. `data/processed/endgame_daily.csv` is untouched if the team wants
  it back.

**View 4 · "Each issue sold about 190,000 copies in the 1980s. By 2003, 41,000. The 2008 film lifted it only to
about 50,000."**
- **Line** (`comic_sales_by_year.csv`): gold line of `paid_avg`, 1980–2011.
- **Aligned with Shivraj's chart:** same viewBox width (980), margins (56/56) and year domain as `comicsByYear.js`.
  The domain is read from the comics data at mount. The settings are copied, not imported; a comment says to keep
  them in step.
- **Gaps for missing years,** never interpolated (2005–07, after 2011). 1983 repeats 1982, so it's a hollow marker
  with a note.
- **Annotations:** 1996 low (65k), 1997 Heroes Return (184k), and a red dashed rule at the 2008 film.

### Phones

Below 640px:
- **Views 1–3** draw a narrower geometry (360-wide viewBox), so text stays near its CSS size. Before, text shrank to
  57–78%, and the scatter and map needed sideways scrolling.
- **Breakpoint redraws:** `js/core/responsive.js` (new) redraws a view whenever the screen crosses `(max-width: 640px)`.

| View | Phone layout |
|---|---|
| 1 · bars | Labels like `'13 Iron Man 3`. "–" instead of "no Tony lines". The in-bar note is dropped. |
| 1 · network | 360×420. Smaller nodes and forces, 6 labels instead of 9. Redrawing keeps the selected film. |
| 2 · scatter | 360×410. Labels for Endgame, Infinity War, Age of Ultron and Iron Man 2. Median values move into the legend. |
| 3 · map | 360×250. Labels for China, UK, Brazil and Mexico. The size key is a strip under the map. Minimum circle radius 3 for tapping. |
| 4 · comic sales | Keeps the 760px minimum so it stays aligned with `#comicsChart`. `syncScroll` keeps both boxes at the same sideways scroll. Only a listener is added; Shivraj's code and markup are unchanged. |

### Load time (shared, behaviour unchanged)

- **`index.html` head:**
  - The Google Fonts stylesheet no longer blocks first paint (`preload` + `media="print"` swap, with a `<noscript>`
    fallback).
  - `modulepreload` is added for the first-level modules, so they download in parallel instead of in a chain.
- **`js/main.js`:**
  - The variants fetch (~270 KB CSV) and the loom model build start at the first idle moment instead of at module
    start. The river already waited for idle, and the Loom still awaits the same promise.
  - 2.5 s after `load`, at idle, my views' code and data are fetched in the background (skipped with Save-Data).
    Scrolling to them no longer waits on the network.
- **`data/geo/world.geojson`:** coordinates rounded to 2 decimals (~1 km). 252 KB → 173 KB, with no visible change.

### Files

- **New:** `js/views/voiceNetwork.js`, `receptionScatter.js`, `endgameReach.js`, `comicSales.js`,
  `js/core/responsive.js`, `data/geo/world.geojson`, and this handoff.
- **Changed:**
  - `js/core/data.js`: loaders `loadDialogueByFilm`, `loadDialogueNetwork`, `loadEndgameTerritories`, `loadWorld`,
    `loadReception`, `loadComicSales`.
  - `js/main.js`: mounts, the side-panel `toggle` listener, responsive redraws, the deferred variants fetch, the warm-up.
  - `index.html`: view markup, the head loading fixes, Sources entries.
  - `css/charts.css`: one block per view plus a phone block.
  - `.gitignore`: adds `data/raw/kaggle/mcu_dialogue/`.
- **Removed:** the per-view handoffs (`-view1-…` to `-view4-…`), the interim `-views-1-4.md`, and
  `-view-prompts.md` (the only prompt still needed, View 5, is at the end of this file).
- **Not touched:** teammates' views (`comicsByYear.js`, `snapExplode.js`, `armoryRings.js`, `suitTimeline.js`,
  `temporalLoom.js`) and their markup, other than adding blocks after it. `threadRiver.js` is also unchanged, because
  every new chart sits in `.chart-box` and every legend in `.legend`, which are already in `shieldOn`. No processed
  data was rebuilt.
- **Local only:** `.claude/launch.json` (preview server config) and `SESSION.md` (git-ignored).

## State

Checked in the preview browser at `http://localhost:8478` (Python `http.server`), at 1400×950 and 375×812:
- No console errors with every view mounted and in use, on desktop and phone.
- **View 1:** all 18 films draw a network, and node/link counts match the CSVs (e.g. Iron Man 14 / 23, Endgame
  31 / 76). Revisiting a film puts every node back in the same place. Real key presses work, and focusing Steve
  Rogers marks his 8 films.
- **View 2:** the panel builds 30 points on first open and doesn't rebuild on reopen. Arrow keys go Endgame →
  Infinity War → No Way Home.
- **View 3:** 45 circles including Hong Kong and Singapore. China ($632.1M) > the next five combined ($455.1M).
- **View 4:** decade ticks sit at the same screen x in both comics charts. On a phone, scrolling either box scrolls both.
- **Phones:** Views 1–3 render at 0.86–0.95 scale, with no sideways scrolling and no page-level overflow. Crossing the
  breakpoint redraws both ways and keeps the selected film.
- **Load** (desktop CPU, localhost):
  - First contentful paint ≈ 0.17 s, DOMContentLoaded ≈ 0.11 s.
  - No long tasks (> 50 ms) while scrolling the whole page.
  - The warm-up starts at ≈ 2.6 s, and the map then draws 70 ms after scrolling to it.
- **Not checked:**
  - Throttled CPU or network (no throttling in this browser), so the gains on slow phones aren't measured.
  - Screen readers.
  - Safari and Firefox.
  - A real phone.

## How to check it

1. Live Server → scroll the whole page.
2. Chapter 1: hover the same year in both comics charts.
3. After Chapter 4: click films in the bar chart, hover characters, then open the side note.
4. Chapter 6: hover and Tab through the map.
5. DevTools device mode at 375px wide: repeat steps 2–4. Scroll the comics chart sideways and watch the sales chart follow.

## Data

- **No processed files were added or rebuilt for the views.** They read `dialogue_tony_by_film.csv`,
  `dialogue_network_nodes.csv`, `dialogue_network_edges.csv`, `film_reception.csv`, `endgame_territories.csv`,
  `comic_sales_by_year.csv`, and the existing `comics_tony_by_year.csv` (View 4's year domain).
- **`data/geo/world.geojson`:** the course demo geometry (`Code demos/06 - Maps and Layouts`), coordinates rounded to
  2 decimals. Feature ids are ISO-3 codes.
- **`data/raw/kaggle/mcu_dialogue/` is git-ignored** (full script text). To rebuild the dialogue files, download it
  from Kaggle by hand and run only the new build steps (command in `data/README.md`). Do not run the full
  `build_processed.py` without `data/raw/imdb/`, or the IMDb ratings in `films.csv` are blanked.

## Course concepts (for the write-up)

- **Bar chart:** one categorical key and one quantitative value on an aligned length scale (`05 - Tables.pptx`,
  slide 7). Most important attribute on the most effective channel (`04 - Marks & Channels.pptx`, slides 15–16).
- **Node-link:** suits a small, sparse network and a neighbour task. Force layouts are nondeterministic and edge
  length means nothing, hence the fixed layout and the caveat (`13 - Networks Trees.pdf`).
- **Interaction:** select, tooltips, highlighting by outline and fade rather than recolouring
  (`08 - Interactive Visualization.pdf`).
- **Scatter:** two quantitative attributes on position plus size. Hue for identity with two bins
  (`04`, slides 11–13, 17, 29–31; `05`, slide 5).
- **Symbol map vs choropleth,** and an equal-area projection (`12 - Maps.pdf`).
- **Aligned views on a common scale** instead of a dual axis. "Eyes beat memory" (`04`, slide 25; `05`, slide 12;
  `14 - Rules of Thumb.pdf`, rule 3).
- **Storytelling:** a headline that states each finding, annotations on the named points, Tony = MCU red,
  comics = gold, and a source line under every chart (`06 - Storytelling.pptx`, slides 12, 13, 28). The trim is
  itself a storytelling choice: charts that didn't advance Tony's arc were cut or moved aside.

## Next steps

1. Commit the uncommitted work (trim, phones, load time, this handoff).
2. View 5 (pageviews multi-line) once the all-time pageviews file is in `data/raw/wikimedia/`. The prompt is below.
3. Shivraj: the phone problems in his views (next section).

## Phone problems in teammates' views (not changed)

- `#comicsChart` and `#timeline` have `min-width: 760px`, so they scroll sideways on phones.
- The Armory Rings render at 48% (11px labels show at about 5px).
- The Mark 85 scan stage renders at 32%, so its readout text is about 4px.
- The ghost pose images (`loading="lazy"`) were fetched within the first 300 ms in a 375px viewport. Worth checking
  whether they need to load that early.
- The fixed HUD covers the bottom of the screen on phones.

## Open questions

- Will Shivraj take on the phone problems in his views?
- Should "Interlude · His voice" stay an interlude, or should the chapters be renumbered?
- Does the dialogue section stay after `#surge`, or replace part of it? (Open question from the datasets brief.)

## Prompt for View 5

Paste into a fresh Claude Code session once the all-time pageviews file is in.

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief; this task is View 5)
2. Handoffs/2026-11-29-khashim-views-mobile-performance.md (how the other new views were built, the phone layouts and the load-time rules)
3. README.md, especially "Adding a view" and "Performance rules"
4. data/README.md, the section on pageviews_daily.csv
5. The .doom-hero section in index.html and whatever JS drives its countdown (read only)
6. Check data/raw/wikimedia/ for an all-time pageviews file. If it's there, tell me, because pageviews_daily.csv may need build_pageviews() rerun. Ask me before running anything.

Task: build View 5 from the handoff, "The internet noticed", in .doom-hero before the countdown.
- Multi-line chart from data/processed/pageviews_daily.csv: x = date, y = daily views, one line per article. Doctor Doom in a distinct accent, Tony in MCU red, others grey.
- Direct labels at the line ends instead of a legend. Annotate the Nov 23-27, 2026 jump (~4k/day to ~21k/day).
- Tooltip on hover with a vertical rule showing every article's value for that day. Keyboard: arrow keys step through days.
- Headline that states the finding, and a source line (Wikimedia Pageviews API, date range).
- Write the code so a longer date range drops in without changes (scales from the data extent, no hard-coded dates except the annotation).
- Phones: give it a compact layout through js/core/responsive.js, like the other new views, so text stays readable at 375px without sideways scrolling.
- Follow the README steps: a loader in js/core/data.js, mounting with mountWhenNear in js/main.js, a CSS block in css/charts.css, and the Sources section in index.html updated. Put the chart in a .chart-box so the thread river dims under it; only touch shieldOn in js/core/threadRiver.js if you use a new container class.

Rules (do not break these):
- D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv.
- Follow the README's performance rules: nothing heavy runs on scroll, and the view mounts lazily.
- Don't edit the countdown or other teammates' views or data files. Only add your markup before the countdown.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://), at desktop width and at 375px. Check that there are no console errors, that the end labels don't overlap, that the countdown still works, and that keyboard stepping works.
2. Add a short section for View 5 to the session handoff, or write Handoffs/<today's date>-khashim-view5-pageviews.md in the same format: what changed, state, how to check it, next steps, open questions. Note that styling is a placeholder until the all-time file is in.
3. Give me a short summary, plus 1-2 sentences I can use in the write-up explaining which course concepts this view uses (line chart for an ordered key, direct labelling over a legend). Name the slides the handoff cites, and say if the handoff cites none for this view.

If something in the handoff is unclear or conflicts with the existing code, ask me before guessing.
```

# 2026-11-29 · Khashim · View 2: "Was Tony good for business?"

View 2 from `2026-11-29-khashim-new-datasets.md`: a scatter plot of 30 Marvel films, critics score against
worldwide gross. Placed in the main story as a new section `#business`, right after `#voice` (Khashim's decision,
2026-11-29).

## What changed

| File | Change |
|---|---|
| `js/views/receptionScatter.js` (new) | `mountReceptionScatter()`. x = `critics_pct` (40–100%), y = `worldwide_musd` (linear, $0–3B), point area = `budget_musd` (`scaleSqrt`), hue = `tony` with two values only (MCU red / grey). Dashed lines mark each group's median gross (Tony $1.2B, others $714M), which is the comparison the headline makes. Tony's nine films are labelled directly, with offsets placed by hand so the labels don't collide. Circles are drawn largest budget first, so small ones stay clickable. Tooltips show title, year, gross, budget, and critics and audience scores. HTML legend for hue and three size circles. |
| `js/core/data.js` | `loadReception()` |
| `js/main.js` | `mountWhenNear("#business", ...)` |
| `index.html` | New `#business` section between `#voice` and `#loom` (eyebrow "Interlude · Box office", headline, two paragraphs, chart, legend, source line). Sources: View and Dataset entries. |
| `css/charts.css` | `receptionScatter.js` block |

`threadRiver.js` is untouched: the chart is in `.chart-box` and the legend in `.legend`.

## What the data says (and the headline claims)

- Median worldwide gross: Tony's 9 films $1,215M, the other 21 $714M. Six of his nine passed $1B, against four of the other 21.
- The confound is stated in the text: four of Tony's nine are Avengers films, and those include the three biggest
  budgets in the set (Endgame $400M, Age of Ultron $365M, Infinity War $300M).
- Critics score and gross correlate only weakly (r = 0.40 over all 30). The text uses Black Panther (96%, $1.34B)
  against Endgame (94%, $2.80B) instead of quoting r.
- No rows are missing x or y, so 0 are skipped. The code still filters and would list skipped films in the legend.
- The source has no URL in `data/README.md`, so the Sources entry names the Kaggle dataset without a link. Add
  the link if you have it.

## State

- Checked in the preview browser over `http://localhost:8478` at 1400×950:
  - No console errors with all four new views mounted.
  - 30 points, 9 red, 9 labels, both median lines.
  - With real keyboard input, clicking Endgame focuses it, → goes to Infinity War with its tooltip, then → to No Way
    Home (order = highest gross first).
  - Views 1 and 3 still mount: 31 Endgame network nodes, 45 map circles, 2 line panels.
- **Not checked:** phone width (the chart box scrolls sideways under 760px like the others), screen readers,
  Safari/Firefox. The Civil War label sits over the edge of a grey circle (Doctor Strange). It's readable, but
  could be nudged.

## How to check

Live Server → scroll past the dialogue section. Hover the circles. Click one and use the arrow keys.

## Course concepts (for the write-up)

- Scatter plot: two quantitative attributes on x/y position, point marks, plus colour and size
  (`04 - Marks & Channels.pptx`, slides 11–13). Tasks: trends, outliers, correlation (`05 - Tables.pptx`, slide 5).
- Colour hue for identity (Tony or not), not magnitude (`04`, slide 17). Two bins only (`04`, slides 29–31).
- Storytelling: comparison (Tony vs the rest, two median lines), and a source line under the chart
  (`06 - Storytelling.pptx`, slides 12, 13, 28).

## Next steps

1. View 4 (comic sales line under the comics chart), prompt in `2026-11-29-khashim-view-prompts.md`.

## Open questions

- Two interludes now sit between Chapter 4 and the Loom. Keep both as interludes, or renumber the chapters?

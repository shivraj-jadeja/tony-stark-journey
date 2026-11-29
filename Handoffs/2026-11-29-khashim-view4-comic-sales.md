# 2026-11-29 · Khashim · View 4: comic sales line under the issues-per-year chart

View 4 from `2026-11-29-khashim-new-datasets.md`: average paid copies per issue of the main Iron Man series,
1980–2011. It's a separate chart directly under Shivraj's comics area chart in `#comics`, on the same year axis.

## What changed

| File | Change |
|---|---|
| `js/views/comicSales.js` (new) | `mountComicSales()`. Gold line of `paid_avg` with a dot per year. **Alignment:** same viewBox width (980), same left/right margins (56/56) and the same year domain as `comicsByYear.js`. The domain is computed from `comics_tony_by_year.csv` at mount, not hard-coded, so it follows that chart if its data grows. Gaps (`line.defined`) for 2005–07 and after 2011, labelled "no filings". 1983 is a hollow dashed marker with a note ("1983: repeat of 1982"), not on the line. Annotations: 1996 low (65k), 1997 Heroes Return (184k), and a dashed red rule at 2008 for the Iron Man film. Hover or ← → after focusing gives a year rule and tooltip (paid, printed, sell-through, cover price). It reports "No statement filed" for gap years. |
| `js/core/data.js` | `loadComicSales()` (flags the repeated 1983 row from its `note`) |
| `js/main.js` | `mountWhenNear("#comicSales", ...)`, which also loads the comics rows for the shared year domain |
| `index.html` | New `.sales-block` inside `#comics`, after `#comicsLegend`: h3 headline, chart, source line. Sources: View and Dataset entries. |
| `css/charts.css` | `comicSales.js` block (placed before the `suitTimeline.js` block) |

**`comicsByYear.js` is not touched.** The scale settings are copied, and a comment at the top of `comicSales.js`
says `W`, `M.l` and `M.r` must stay in step with that file.

## State

- Checked in the preview browser over `http://localhost:8478` at 1400×950:
  - Alignment: the 1970, 1980, 1990, 2000, 2010 and 2020 ticks sit at the same screen x in both charts (302.0,
    452.5, 603.1, 753.7, 904.3, 1054.8 px). Both SVGs are 1088 px wide from the same left edge.
  - 28 plotted years, 1 hollow 1983 marker, and the line in 3 pieces (1980–82, 1984–2004, 2008–11).
  - With real keyboard input, after focusing the chart, → steps through years (four presses land on 1983 and show
    the "repeats 1982" tooltip).
  - No console errors.
- **Limitation:** under 760 px wide each `.chart-box` scrolls sideways on its own, so on a phone the two charts
  stop lining up once one is scrolled. Fixing that means wrapping both charts in one scroll container, which
  changes Shivraj's markup. I left it for him or the team to decide.
- **Not checked:** screen readers, Safari/Firefox.

## Headline (checked against the CSV)

"Each issue sold about 190,000 copies in the 1980s. By 2003, 41,000. The 2008 film lifted it only to about 50,000."
The 1980s mean without 1983 is 188.7k, 2003 is 41,040, and 2008–11 is 47.9k–54.5k.

## How to check

Live Server → Chapter 1. Hover a year in the top chart, then the same year in the sales chart: the rules line up.
Click the sales chart and use ← →.

## Course concepts (for the write-up)

- Aligned views with a common scale and frame instead of a second y-axis on the comics chart
  (`04 - Marks & Channels.pptx`, slide 25; `05 - Tables.pptx`, slide 12).
- "Eyes beat memory": both series are visible at once, at the same x (`14 - Rules of Thumb.pdf`, rule 3).
- Line chart for an ordered key with honest gaps, not interpolation (`05`, slides 8 and 11).

## Next steps

1. View 5 (pageviews) once Khashim adds the all-time pageviews file to `data/raw/wikimedia/`.

## Open questions

- Should the two comics charts share one scroll container on phones (needs a small change in Shivraj's markup)?

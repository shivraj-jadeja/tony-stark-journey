# 2026-11-29 · Khashim · View 3: "The week after the snap" + "The world said goodbye"

View 3 from `2026-11-29-khashim-new-datasets.md`: Endgame's daily box office as a line chart and its gross by
territory as a symbol map. Both sit in `#snap`, after the Mark 85 explosion and its spec strip.

## What changed

| File | Change |
|---|---|
| `js/views/endgameReach.js` (new) | Two mount functions. **`mountEndgameRun`:** 2019 daily gross (Apr 26 – Sep 12, 140 days) as a red line, on a 0–$160M scale. The 2026 Encore re-release (Sep 25 – Oct 29, 35 days) sits in a separate small panel with its own 0–$12M scale, so there is no shared or dual axis. Annotations: opening day $157.5M (includes $60M of previews), a brace over the May 3–5 second weekend ($147.4M, −59%), $858.4M by Sep 12, and +$40.1M for the re-release. Hover shows the nearest day (gross, running total, theaters). **`mountEndgameMap`:** Equal Earth projection fitted to the land (Antarctica dropped). One circle per territory, area = `total_usd` (`scaleSqrt`, max radius 58), drawn largest first so small circles stay on top. Countries are a grey base: ones with data are a step lighter, and the US/Canada are darker (outside the data). Direct labels for the top 9, a size key (50M / 200M / 600M), and tooltips with total, share of mapped gross, opening weekend and release date. Drawn once, nothing re-renders on scroll. |
| `js/core/data.js` | `loadEndgameDaily()` (drops preview rows), `loadEndgameTerritories()`, `loadWorld()` |
| `js/main.js` | Two `mountWhenNear` calls (`#endgameRun`, `#endgameMap`). They share one dynamic import. |
| `index.html` | Two `.endgame-block`s appended inside `#snap` after `#mk85Spec`, each with an h3 headline, a short paragraph, the chart and a source line. Sources: two View entries, The Numbers and the world map credit. Also added `viewBox` to the four new SVGs (View 1 and View 3) so their boxes have the final height before they mount. |
| `css/charts.css` | `endgameReach.js` block |
| `data/geo/world.geojson` (new) | Copied unchanged from `Documents\CSE 478\Code demos\06 - Maps and Layouts\world.geojson` (177 features, ids are ISO-3) |

Not touched: `snapExplode.js` and the existing `#snap` markup, other than appending after `#mk85Spec`.
`threadRiver.js` is unchanged as well, because both charts sit in `.chart-box`, which is already in `shieldOn`.

## Decisions worth knowing

- **Circle position:** each circle sits at the centroid of the country's largest polygon, not of the whole feature,
  so France stays in Europe instead of being pulled toward French Guiana. Hong Kong (22.32 N, 114.17 E) and
  Singapore (1.35 N, 103.82 E) are placed by coordinates, as the brief says.
- **What the map shows:** the 45 territories add up to $1.82B. The headline's $2.04B includes the $225.8M
  "Rest of world" row, which has no location and is not drawn. The source line says so.
- **Previews:** the Apr 25 preview row ($60M) is left out of the line, because The Numbers already counts it in
  Apr 26's $157.5M.
- **Re-release:** kept as a small panel (the brief's open question). It reads as a short epilogue, not clutter,
  but that's a judgement call for the team.

## State

- Checked in the preview browser over `http://localhost:8478` at 1400×950:
  - No console errors on load or during interaction.
  - 45 circles, matching the 45 rows in `endgame_territories.csv`, with no NaN positions. Hong Kong and Singapore are drawn.
  - China ($632.1M) > the next five combined ($455.1M), as the paragraph claims.
  - The Mark 85 explosion still mounts (stage has its 6 layers).
  - With real keyboard input, clicking Australia focuses it, → moves to Japan (next by size) with its tooltip, and Esc leaves.
  - Line tooltip shows the day, gross, running total and theaters.
- **Not checked:** screen readers, Safari/Firefox, and phone width for this view (the chart boxes scroll
  sideways under 760px, like the other charts).

## How to check

Live Server → scroll to Chapter 6, past the explosion. Hover along both line panels. Hover the map circles, then
click one and use the arrow keys.

## Course concepts (for the write-up)

- Line chart for an ordered key (date) (`05 - Tables.pptx`, slides 8 and 11). The re-release gets its own small
  panel rather than a dual axis (`05`, slide 12).
- Symbol map, not a choropleth: choropleth area depends on geography, not value, and raw totals mimic population
  (`12 - Maps.pdf`, "Choropleth maps", "Choropleth best practices", "Symbol maps").
- Projection choice: Equal Earth keeps areas true and distorts shape at the edges (`12`, "Cartographic projections").
- Storytelling: anchoring on the opening-day number, annotations on the points the text names, Endgame in MCU red,
  and a source line under each chart (`06 - Storytelling.pptx`, slides 12, 13, 28).

## Next steps

1. View 2 (reception scatter), prompt in `2026-11-29-khashim-view-prompts.md`. Its placement (main story or
   optional panel) needs a team answer first.

## Open questions

- Keep the 2026 re-release panel, or move it to a footnote?
- The Sources list still tags the Mark 85 scan "REBUILD". That's Shivraj's call, so I left it.

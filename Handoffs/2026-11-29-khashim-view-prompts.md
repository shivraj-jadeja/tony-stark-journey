# 2026-11-29 · Khashim · Prompts for Views 1-5

One prompt per proposed view in `2026-11-29-khashim-new-datasets.md`. Paste each into a fresh Claude Code session
in this repo. Run them in the handoff's order: View 1, View 3, View 2, View 4, View 5.

Views 3 and 4 sit next to Shivraj's code (`snapExplode.js`, `comicsByYear.js`). Their prompts say to build a
separate view file and only add markup next to his.

## View 1: dialogue share bar chart + network

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief: the new data, the proposed views, and the course slide each view should follow)
2. README.md, especially "Adding a view" and "Performance rules"
3. data/README.md, the sections on the new processed files
4. One existing view as a style reference: js/views/suitTimeline.js and its block in css/charts.css

Task: build View 1 from the handoff, "His voice" + "Who he talks to".
- A bar chart from data/processed/dialogue_tony_by_film.csv: one bar per film, in release order, bar length = tony_share. Films where Tony doesn't speak stay as empty slots. Tony's bars use the page's MCU red; all other bars are grey.
- Clicking a bar shows that film's network from dialogue_network_nodes.csv and dialogue_network_edges.csv, as a force-directed node-link diagram. Node area = lines, link width = weight. Draw only links with weight >= 3. Tony gets an outline, his links are highlighted, and everything else is de-emphasised. Make the layout stable: pre-run the simulation, or use a fixed seed, so it doesn't jump between visits.
- Tooltips on bars and nodes. The bar chart and the network are linked: selecting one highlights the matching item in the other. Support keyboard focus as well.
- Add a new <section> after #surge, with a headline that states the finding (use the numbers in the handoff) and a source line under the charts.
- Follow the README steps: a loader in js/core/data.js, mounting with mountWhenNear in js/main.js, a CSS block in css/charts.css, the chart container added to shieldOn in js/core/threadRiver.js, and the Sources section in index.html updated.

Rules (do not break these):
- Implement the charts in D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Never show script lines from data/raw/kaggle/mcu_dialogue/mcu.csv on the page. Counts only.
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv. You shouldn't need to rebuild any data for this task.
- Follow the README's performance rules: nothing heavy runs on scroll, the view mounts lazily, and the force simulation runs only while it is settling.
- Don't edit other teammates' views or data files.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://). Check that there are no console errors, that clicking every film shows a network, and that keyboard navigation works.
2. Write a handoff at Handoffs/<today's date>-khashim-view1-voice-network.md in the same format as the other handoffs: what changed, state, how to check it, next steps, open questions.
3. Give me a short summary, plus 1–2 sentences I can use in the write-up explaining which course concepts this view uses. Name the slides the handoff cites.

If something in the handoff is unclear or conflicts with the existing code, ask me before guessing.
```

## View 2: reception scatter plot

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief; this task is View 2)
2. README.md, especially "Adding a view" and "Performance rules"
3. data/README.md, the section on film_reception.csv
4. One existing view as a style reference: js/views/suitTimeline.js and its block in css/charts.css
5. Any newer handoffs in Handoffs/ (View 1 may already sit after #surge; place this view so the two don't collide)

Task: build View 2 from the handoff, "Was Tony good for business?".
- Scatter plot from data/processed/film_reception.csv: x = critics_pct, y = worldwide_musd, point marks. Colour hue = tony flag, two values only: Tony's films in the page's MCU red, the rest grey. Size = budget_musd via d3.scaleSqrt, with a small size legend. Label Tony's nine films directly. Skip rows with missing x or y and say how many were skipped in the source line.
- Tooltips with film, year, critics %, audience %, budget and worldwide gross. Keyboard focus moves between points.
- A headline that states what the data actually shows. Look at the numbers before writing it, and don't assume Tony's films win.
- Source line under the chart.
- Follow the README steps: a loader in js/core/data.js, mounting with mountWhenNear in js/main.js, a CSS block in css/charts.css, the chart container added to shieldOn in js/core/threadRiver.js, and the Sources section in index.html updated.

Rules (do not break these):
- D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv. You shouldn't need to rebuild any data for this task.
- Follow the README's performance rules: nothing heavy runs on scroll, and the view mounts lazily.
- Don't edit other teammates' views or data files.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://). Check that there are no console errors, that the point count matches the CSV minus skipped rows, that all nine Tony films are labelled without overlap, and that keyboard navigation works.
2. Write a handoff at Handoffs/<today's date>-khashim-view2-reception-scatter.md in the same format as the other handoffs: what changed, state, how to check it, next steps, open questions.
3. Give me a short summary, plus 1-2 sentences I can use in the write-up explaining which course concepts this view uses (two quantitative attributes on position, hue for identity not magnitude, few colour bins). Name the slides the handoff cites.

The handoff leaves open whether this belongs in the main story or as an optional panel. Ask me which before you place it. If something else in the handoff is unclear or conflicts with the existing code, ask me before guessing.
```

## View 3: Endgame line chart + symbol map

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief; this task is View 3)
2. README.md, especially "Adding a view" and "Performance rules"
3. data/README.md, the sections on endgame_daily.csv and endgame_territories.csv
4. One existing view as a style reference: js/views/suitTimeline.js and its block in css/charts.css
5. The #snap section in index.html and js/views/snapExplode.js (read only, to see where the Mark 85 explosion ends)

Task: build View 3 from the handoff, "The week after the snap" + "The world said goodbye", placed in #snap after the Mark 85 explosion.
- Line chart from data/processed/endgame_daily.csv, 2019 run only: x = date, y = daily gross. Annotate opening day ($157.5M) and the May 3-5 second weekend. Show the 2026 Encore re-release as a separate small panel with its own axis, not on the same axis as 2019. No dual-axis chart.
- Symbol map from data/processed/endgame_territories.csv on world.geojson. Copy the geometry from "C:\Users\sk9tt\Documents\CSE 478\Code demos\06 - Maps and Layouts\world.geojson" to data/geo/world.geojson and credit it in Sources. One circle per territory at d3.geoCentroid of its feature, circle area = total_usd via d3.scaleSqrt. Join on feature.id === row.iso3. Hong Kong and Singapore have no polygon: place them at Hong Kong 22.32 N, 114.17 E and Singapore 1.35 N, 103.82 E. Use d3.geoNaturalEarth1 or d3.geoEqualEarth. Draw countries as a quiet grey base; no choropleth fill. Label China and the top few territories directly.
- Tooltips on line points and circles, keyboard focus on circles, and a source line under each chart.
- Headline states the finding with the handoff's numbers (e.g. $2.04B outside North America, China $632.1M).
- Follow the README steps: loaders in js/core/data.js, mount with mountWhenNear in js/main.js, a CSS block in css/charts.css, the chart containers added to shieldOn in js/core/threadRiver.js, and the Sources section in index.html updated (Views, Datasets, and the geojson credit).

Rules (do not break these):
- D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv. You shouldn't need to rebuild any data for this task.
- Follow the README's performance rules: nothing heavy runs on scroll, the view mounts lazily, the map is projected once and not re-rendered on scroll.
- snapExplode.js and the rest of #snap belong to a teammate. Do not edit snapExplode.js. Only add your new markup after the explosion block. If the placement can't work without changing their code, stop and ask me.
- Don't edit other teammates' views or data files.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://). Check that there are no console errors, that every territory row has a circle (count them against the CSV), that Hong Kong and Singapore show up, and that the explosion still works.
2. Write a handoff at Handoffs/<today's date>-khashim-view3-endgame-line-map.md in the same format as the other handoffs: what changed, state, how to check it, next steps, open questions.
3. Give me a short summary, plus 1-2 sentences I can use in the write-up explaining which course concepts this view uses (line chart for an ordered key, symbol map vs choropleth, projection choice). Name the slides the handoff cites.

If something in the handoff is unclear or conflicts with the existing code, ask me before guessing. The handoff leaves open whether the 2026 re-release stays in the story; build the small panel, and tell me if it reads as clutter.
```

## View 4: comic sales line

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief; this task is View 4)
2. README.md, especially "Adding a view" and "Performance rules"
3. data/README.md, the section on comic_sales_by_year.csv
4. js/views/comicsByYear.js and its CSS block (read only: you need its x scale, margins and viewBox width to align with it)

Task: build View 4 from the handoff, the comic sales line under the issues-per-year chart in #comics.
- A new view file (e.g. js/views/comicSales.js) drawing data/processed/comic_sales_by_year.csv: paid_avg as a line, in comics gold.
- Same x scale as the existing area chart: same year domain, same left/right margins and same viewBox width, so the years line up vertically. An aligned small multiple, not a second y-axis on the existing chart.
- Gaps, not interpolation, for missing years (2005-07 and after 2011): use line.defined. Mark 1983 as unreliable (it repeats 1982): a hollow point or dashed segment plus a note, not a normal data point.
- Annotate the 1996 collapse to ~65k, the 1997 Heroes Return bounce to ~184k, and the 2008 Iron Man film year.
- Tooltip per year, a headline that states the finding, and a source line (Comichron).
- Follow the README steps: a loader in js/core/data.js, mounting with mountWhenNear in js/main.js, a CSS block in css/charts.css, the chart container added to shieldOn in js/core/threadRiver.js, and the Sources section in index.html updated.

Rules (do not break these):
- D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv. You shouldn't need to rebuild any data for this task.
- Follow the README's performance rules: nothing heavy runs on scroll, and the view mounts lazily.
- comicsByYear.js belongs to a teammate. Do not edit it. Copy its scale settings into your file. If aligning truly needs a change to their file (e.g. exporting the scale), stop and ask me.
- Don't edit other teammates' views or data files.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://). Check that there are no console errors, that a given year sits at the same x in both charts at desktop and narrow widths, that the gaps show, and that 1983 is marked.
2. Write a handoff at Handoffs/<today's date>-khashim-view4-comic-sales.md in the same format as the other handoffs: what changed, state, how to check it, next steps, open questions.
3. Give me a short summary, plus 1-2 sentences I can use in the write-up explaining which course concepts this view uses (common scale and alignment instead of a dual axis, "eyes beat memory"). Name the slides the handoff cites.

If something in the handoff is unclear or conflicts with the existing code, ask me before guessing.
```

## View 5: pageviews multi-line

```text
You're helping my team build "Tony Stark's Journey", a D3.js scrollytelling data story for CSE 478 (Data Visualization) at ASU.

Before writing any code, read these files:
1. Handoffs/2026-11-29-khashim-new-datasets.md (your brief; this task is View 5)
2. README.md, especially "Adding a view" and "Performance rules"
3. data/README.md, the section on pageviews_daily.csv
4. The .doom-hero section in index.html and whatever JS drives its countdown (read only)
5. Check data/raw/wikimedia/ for an all-time pageviews file. If it's there, tell me, because pageviews_daily.csv may need build_pageviews() rerun. Ask me before running anything.

Task: build View 5 from the handoff, "The internet noticed", in .doom-hero before the countdown.
- Multi-line chart from data/processed/pageviews_daily.csv: x = date, y = daily views, one line per article. Doctor Doom in a distinct accent, Tony in MCU red, others grey.
- Direct labels at the line ends instead of a legend. Annotate the Nov 23-27, 2026 jump (~4k/day to ~21k/day).
- Tooltip on hover with a vertical rule showing every article's value for that day. Keyboard: arrow keys step through days.
- Headline that states the finding, and a source line (Wikimedia Pageviews API, date range).
- Write the code so a longer date range drops in without changes (scales from the data extent, no hard-coded dates except the annotation).
- Follow the README steps: a loader in js/core/data.js, mounting with mountWhenNear in js/main.js, a CSS block in css/charts.css, the chart container added to shieldOn in js/core/threadRiver.js, and the Sources section in index.html updated.

Rules (do not break these):
- D3 v7 only (js/vendor). No chart libraries that simplify D3 (no Vega-Lite, NVD3, Highcharts, Chart.js).
- Do NOT run the full scripts/build_processed.py. data/raw/imdb/ is missing, and a full rebuild would erase the IMDb ratings in films.csv.
- Follow the README's performance rules: nothing heavy runs on scroll, and the view mounts lazily.
- Don't edit the countdown or other teammates' views or data files. Only add your markup before the countdown.
- Don't commit or push. I'll review the changes first.

When you're done:
1. Test it in a browser through a local server (the page needs HTTP, not file://). Check that there are no console errors, that the end labels don't overlap, that the countdown still works, and that keyboard stepping works.
2. Write a handoff at Handoffs/<today's date>-khashim-view5-pageviews.md in the same format as the other handoffs: what changed, state, how to check it, next steps, open questions. Note that styling is a placeholder until the all-time file is in.
3. Give me a short summary, plus 1-2 sentences I can use in the write-up explaining which course concepts this view uses (line chart for an ordered key, direct labelling over a legend). Name the slides the handoff cites, and say if the handoff cites none for this view.

If something in the handoff is unclear or conflicts with the existing code, ask me before guessing.
```

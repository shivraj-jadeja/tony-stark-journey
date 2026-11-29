# 2026-11-29 · Khashim · View 1: "His voice" + "Who he talks to"

View 1 from `2026-11-29-khashim-new-datasets.md`: Tony's share of each film's dialogue as a bar chart, linked to
that film's who-speaks-after-whom network. New section `#voice` between `#surge` and `#loom`.

## What changed

| File | Change |
|---|---|
| `js/views/voiceNetwork.js` (new) | `mountVoiceNetwork()`. **Bars:** one row per film (18) in release order, length = `tony_share` on a shared 0–40% scale, Tony's bars MCU red. Films where Tony does not speak keep an empty dashed slot labelled "no Tony lines". Annotations: "a third of the film" (Iron Man), "still #1" (Endgame). **Network:** force-directed node-link for the picked film, node area = `lines` (`scaleSqrt`, one domain for all films so sizes compare across films), link width = `weight`, links with `weight < 3` not drawn. Tony is pinned at the centre, red with a white outline, and his links are red. Everything not linked to the focused character fades. **Layout:** solved once per film with the simulation stopped (300 ticks, d3's seeded random source, nodes in a fixed order), cached, and eased between films with keyed joins, so a character that is in both films glides to its new place. No simulation runs live. |
| `js/core/data.js` | `loadDialogueByFilm()`, `loadDialogueNetwork()` (nodes, edges, grouped by film, and the set of films per character) |
| `js/main.js` | `mountWhenNear("#voice", ...)` with a dynamic import |
| `index.html` | New `#voice` section (eyebrow "Interlude · His voice", headline, two paragraphs, chart, legend, source line). Sources: View and Dataset entries added. |
| `css/charts.css` | `voiceNetwork.js` block; `.voice-grid` joins the one-column rule under 860px |
| `.claude/launch.json` (new) | `python -m http.server 8478` config for the preview browser. Local tooling, do not commit unless the team wants it. |

`js/core/threadRiver.js` is **not** changed. The chart sits in a `.chart-box` and the legend uses `.legend`. Both are
already in `shieldOn`, so the river dims under the new view without an edit.

## Interaction

- Bar: hover = tooltip (lines, share, rank, top speaker). Click, or Enter/Space = show that film's network.
- Character: hover or focus = tooltip (lines, hand-offs with Tony, films they appear in). Their links light up, and
  the bar chart marks (cyan dot) every film they have 5+ lines in and fades the rest. That is the linked highlight.
- Keyboard: Tab into the bars, ↑/↓ between films, Enter to pick. Tab into the network (it starts on Tony),
  arrow keys step through characters by line count, Esc leaves. Roving tabindex, so each chart is one Tab stop.
- Opens on Endgame, the film the headline ends on.
- Films without Tony keep an empty slot, with no grey bar for the top speaker (Khashim's decision, 2026-11-29). The
  top speaker is in the tooltip.

## State

- Checked in the preview browser over `http://localhost:8478` (Python `http.server`), 1400×950 and 375×812:
  - No console errors on load, while picking films, or after a reload.
  - Clicked all 18 films. Each one draws a network, and node/link counts match the CSVs (e.g. Iron Man 14 nodes /
    23 links ≥ 3, Endgame 31 / 76, Infinity War 35 / 68). No NaN positions. Tony is outlined in the 9 films he speaks in.
  - Iron Man → Endgame → Iron Man: every node returns to the same coordinates.
  - Real keyboard input: ↓ moves between bars, Enter picks, → moves between characters, and focusing Steve Rogers
    marks his 8 films in the bar chart.
- **Not checked:** screen-reader output, Safari/Firefox, and how the 650 ms film-to-film transition feels to a person.
- Endgame's caption reads "Tony's strongest link: Steve Rogers, 66 hand-offs", matching the data brief.
- No data files were rebuilt or edited.

## How to check

Live Server (or `python -m http.server`) → scroll past Chapter 4. Click a few films, including one without Tony
(Thor). Hover Pepper Potts in Iron Man: the bar chart marks the films she speaks in. Click a bar and use ↑/↓ and
Enter, then Tab into the network and use the arrow keys.

## Course concepts (for the write-up)

- Bar chart: one categorical key (film) and one quantitative value (share), line marks with length on an aligned
  scale (`05 - Tables.pptx`, slide 7). The most important attribute sits on the most effective channel
  (`04 - Marks & Channels.pptx`, slides 15–16).
- Node-link diagram for a small, sparse network and a neighbour task. The force layout shows clusters, but it is
  nondeterministic and edge length means nothing, hence the fixed layout and the caveat in the source line
  (`13 - Networks Trees.pdf`, "Node-link diagrams", "Force-directed layouts", "Adjacency matrix vs node-link diagram").
- Select, tooltips, and highlighting by outline/size and de-emphasis rather than recolouring
  (`08 - Interactive Visualization.pdf`, "Select", "Tooltips", "Highlighting").
- Storytelling: the headline states the finding, an annotation sits on the bars the text names, Tony = MCU red,
  and a source line under the chart (`06 - Storytelling.pptx`, slides 12, 13, 28).

## Next steps

1. View 3 (Endgame line chart + symbol map), prompt in `2026-11-29-khashim-view-prompts.md`.
2. Optional: a short annotation in the network for the handoff's "Howard Stark is his #3 link in Endgame".

## Open questions

- Chapter numbering: the section uses "Interlude · His voice" so the Loom and Snap eyebrows (Chapters 5, 6) stay
  as they are. Renumber to make it Chapter 5?
- The handoff's open question still stands: does this sit after `#surge` or replace part of it?

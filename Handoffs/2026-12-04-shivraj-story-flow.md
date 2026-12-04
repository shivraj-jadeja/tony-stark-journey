# 2026-12-04 · Shivraj · Story flow, moving hero and epilogue, chart loading fix

Professor's feedback: the charts did not connect. This session reorders the chapters into one chain of questions,
adds a bridge between every two chapters, makes the opening and closing stills move with the scroll, and fixes charts
that stayed blank after a fast scroll.

## 1. What changed

| File | Change |
|---|---|
| `index.html` | New chapter order (below). A `.bridge` block between chapters ("So far" + the question the next chart answers). Business scatter promoted from a closed side note to Chapter 6. Lead-in lines before the sales chart and the Endgame map. Hero pinned with a scrubbed frame sequence; Doom image is a scrubbed frame sequence sized to the clip's 2.39:1 frame, with the epilogue text moved below it. Chapter text adjusted where a chapter now refers back or forward. Sources list in story order. |
| `css/base.css` | Hero pin (`.hero-track`, `.hero-pin`), sequence canvas (`.seq`), Doom figure height and fade, `.bridge`, `.lead-in`, `.river-mark`. Section padding 16vh to 11vh (bridges now fill the gap). Phone and reduced-motion rules. |
| `css/charts.css` | `.ev-fold` (Armor DNA matrix toggle); comment for the business chart. |
| `js/core/scrollScenes.js` | New. Scroll-scrubbed frame sequences on a canvas: the hero pin plays 3.3 s of the Jericho scene (arms rise, warheads land); the epilogue plays 2.1 s of the Doomsday trailer (Doom, facing the camera, opens his arms) while the image scrolls in. The playhead eases toward the scroll target and blends neighbouring frames, so wheel steps play smoothly. Frames are decoded off the main thread (createImageBitmap) in a window around the playhead; the canvas is never larger than the frames' resolution. |
| `js/core/lazy.js` | Wider trigger (1.5 screens), retry on a failed mount (up to 3 times), and idle pre-mount of nearby views, nearest first, only while the reader is not scrolling. |
| `js/core/data.js` | A failed CSV load is dropped from the cache so a retry fetches it again. |
| `js/main.js` | Scenes started; view modules loaded through `load()` (retries a failed import under a fresh URL); business chart mounted like the others; loom model and river behind retryable getters. |
| `js/views/armorEvidence.js` | Opens on Mark 1 vs Mark 85; the matrix sits in a "Show the full evidence matrix" toggle; clears its root first (safe to re-run). |
| `js/core/threadRiver.js` | `.bridge` added to the text the river dims behind. |
| `assets/img/seq/` | Frame sequences from Shivraj's clips: Tony 1:03.0–1:06.3 (82 frames), Doom 2:18.3–2:20.4, front-facing shot (50 frames); 1920 px and 960 px sets (WebP q78-80; Tony denoised + sharpened), desktop 6.6 MB, phone 2.7 MB, loaded progressively. |
| `assets/img/CREDITS.md`, `README.md` | Layer credits and recipe note; story table in the new order. |

### Performance pass (same day)

| File | Change |
|---|---|
| `js/core/scrollReactor.js` | Writes transform/opacity directly on the moving reactor parts and the HUD bar instead of an inherited `--p` (that restyled ~170 SVG elements every frame). The Doom-green colour goes on the reactor and HUD only; page accents switch once via `html.doom-tone` (it used to rewrite `--live` on `:root` every frame near the end, restyling the whole page: 60 ms a frame at 4× CPU in the Loom chapter). |
| `css/base.css` | Reactor/HUD rules no longer read `--p`; `html.doom-tone` sets the accent green. |
| `js/core/threadRiver.js` | Frame cap: 60 fps while scrolling or stirring, 30 fps when idle (it redrew on every frame of a 144 Hz screen). Resolution stepping judged on busy frames only. |
| `js/views/temporalLoom.js` | Glint loop capped at 60 fps. |
| `js/core/scrollScenes.js` | Playhead ease 140 ms, 3 decodes in flight, larger decode window. |

Numbers (4× CPU throttle, avg frame gap, committed build → now): Loom 70 → 28 ms, Doom 46 → 25 ms, other chapters
21-25 → 15-20 ms, hero pin 24 → 27 ms (now scrubs 1920 px frames). Style recalc in the Loom chapter: 5,006 → 249 ms
per 80 frames. Idle (page still, 3 s): main thread busy 2,950 → 1,244 ms (Comics) and 2,964 → 1,742 ms (Loom).

### Live countdown (same day)

`js/views/storyStats.js` `initCountdown(box)`: days : hours : minutes : seconds to Avengers: Doomsday (Dec 18, 2026,
local midnight, same target as before). Ticks once a second only while on screen and the tab is visible; writes only
changed digits (tabular figures, no layout shift); screen readers get it in words once a minute; after release it
reads "in theaters now". Markup `#countdown` in `index.html`, styles `.countdown` / `.cd-*` in `css/base.css`.

### Final audit (same day)

Lighthouse 12.2.1 on the local server: desktop 96-97 performance, 100 accessibility, 100 best practices, 100 SEO
(was 75 / 100 / 96 / 100); mobile 78-79 / 100 / 100 / 100 (was 68). Fixes: hero frames load on the first scroll intent
instead of at page load (desktop payload 5.7 MB → 1.2 MB), inline favicon (the only console error was its 404),
`charts.css` no longer blocks first paint. Remaining Lighthouse flags are server-side (no gzip, no cache headers, no
minification) and stay: the course forbids a build step and Live Server behaves the same. Kaggle reception dataset
now linked (https://www.kaggle.com/datasets/joebeachcapital/marvel-movies, matched by its "What is the best performing
Marvel movie?" question). Full scroll: 183 resources, none failed, console clean; all 13 chart containers mount; every
image has alt text, every chart region an aria-label.

## 2. Story order

Opening (Jericho) → 1 Comics per year + sales → 2 Cave / Mark I → 3 Hall of Armor → 4 Armor DNA → 5 Suit timeline +
box office → 6 Box office scatter → 7 His voice → 8 Sacrifice (snap, Mark 85, Endgame map) → 9 Temporal Loom →
Epilogue Doom → Sources. Each bridge hands over with a question; the full chain is in the README.

## 3. State

- Works in headless Chrome at 1440×900 and 390×844, and with reduced motion (no pin, final pose).
- All 13 chart containers mount after a fast scroll down and up, and after jump scrolls under 4× CPU throttle.
- Frame numbers (4× CPU throttle, glide scroll, steady state; committed build → this build):
  hero pin rAF cost 4.5 → 3.9 ms; Doom region frame gap 28.6 → 20.5 ms avg; whole page frame gap 35.2 → 25.9 ms avg,
  p95 83 → 41 ms. Unthrottled whole page: 1.8 ms rAF cost, 11.6 ms avg frame gap.
- Scenes, wheel-step test (9 × 100 px): hero 7 ms per frame steady, Doom 9.8 ms avg frame gap at DPR 1, 13 ms at DPR 1.5.
- Not checked: a real 60 Hz screen, Firefox, Safari, a real phone. The motion was judged from frame strips, not live.
- Doom shot choice: the front-facing shot (2:18.3–2:20.4). The back shot (2:16.8–2:18.2) is separated from it by a hard
  cut, and a crossfade across a cut reads as a glitch when scrubbed slowly.

## 4. How to check it

1. Live Server, open `index.html` at the top. Scroll slowly through the first screen: arms rise, fire runs left to right.
2. Scroll down chapter by chapter: each gap has a bridge ("So far" line + question).
3. At the end, scroll the Doom image in slowly: Doom opens his arms; scroll up to reverse.
4. Reload and drag the scrollbar to the bottom fast, then back up: no chart stays empty.

## 5. Data

No data files changed.

## 6. Next steps

1. Shivraj reads the bridge and chapter text (written by Claude) and corrects wording.
2. Check the scenes on a real browser at 60 Hz and on a phone.
3. Writeup: describe the story structure (question chain + bridges) under "narrative design".

## 7. Open questions

- The snap section's HUD year reads 2023 (in-universe) while the film is 2019: keep?

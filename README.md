# Tony Stark's Journey

**A scrolling data story about one character, told through real data.**
Tony Stark (Iron Man) was born in a 1963 comic book. He became the face of the Marvel movies, built dozens of
armored suits, died saving the universe in *Avengers: Endgame* (2019), and in 2026 the same actor, Robert Downey Jr.,
returned as a villain: Doctor Doom. You don't need to know Marvel. You scroll, and the page explains each chart as it
goes.

CSE 478 Foundations of Data Visualization, Fall 2026, Arizona State University (Dr. Chris Bryan).
Team: Shivraj Jadeja, Akshith Kumar Dharavath, Khashim Abdirakhman.
Follows the PacificVis 2027 Visual Data Storytelling Contest rules.

![Opening screen](docs/img/hero.jpg)

## Run it

No install, no build step.

1. Open this folder in VS Code and install the **Live Server** extension.
2. Right-click `index.html` and choose **Open with Live Server**.

Opening `index.html` by double-click (`file://`) does not work: the browser blocks the data files.

## The story

Each chart answers one question and raises the next. Between chapters, a short bridge says what the last chart
showed and what the next one asks.

| Chapter | The question it answers | Chart |
|---|---|---|
| Opening | Who is this? Tony at the Jericho demonstration (2008); scrolling plays the moment his arms rise as the missiles land | Scroll-scrubbed film frames |
| 1 · The comic book | How long has Tony existed, and was anyone reading? (sales fell to 41,000 an issue by 2003) | Area chart, line chart |
| 2 · The cave | What did the 2008 film change? The first suit, built from scrap | Spec strip |
| 3 · Hall of Armor | How many armors did he wear? 140, in the films and the comics, in one arc reactor | **Armory Rings** (radial partition) |
| 4 · Armor DNA | Did the suits really differ? The first MCU suit against the last | Radial fingerprints, bars, matrix |
| 5 · After New York | When were they built, and what did the films earn? 35 suits in eight months | Beeswarm timeline + bar strip |
| 6 · Box office | Was that Tony or just Marvel? His nine films against the other 21 | Scatter plot |
| 7 · His voice | Inside those team-up films, how much of the talking was his? | Bar chart, network |
| 8 · Sacrifice | How does it end? The final suit, and where in the world *Endgame* earned its money | Animated scan, symbol map |
| 9 · The multiverse | Is that the end of Tony? 786 versions of him, across comics, TV, films and other media | **Temporal Loom** (our new chart) |
| Epilogue · A new mask | What comes next? The actor returns as Doctor Doom, opening his arms as you scroll | Scroll-scrubbed trailer frames, countdown |

![Armory Rings: hover a segment to pull a suit out](docs/img/armory.jpg)
*Armory Rings. Right half: film suits. Left half: comic suits. Sweep the mouse to pull one out and read its details.*

## The innovative view: Temporal Loom

![Temporal Loom](docs/img/loom.jpg)

Each thread is one version of Tony Stark from the Marvel Database (786 in total). Threads start on the left grouped by
where that Tony comes from (main comics, other comics, TV, films, the MCU), then pass through a golden gate for each
decade. A gate's size is how many Tonys appear in that era, and a thread gets brighter in the years that Tony appears
more. You can search a reality, filter by groups (Avengers members, secret identity, death listed…) or follow the MCU thread.
The same threads flow behind the whole page, from the first photo to the last.

Why it is new: timelines usually show one line per item or one total per year. The loom shows both at once: the
crowd (gate sizes) and every individual (threads), on one time axis, so you can see the multiverse boom of the 2010s
(283 Tonys) and still pick out a single one.

![Mark 85 scan: hover to blow the armor apart](docs/img/snap.jpg)
*Chapter 8. Hover the final armor to blow it apart and scan the Infinity Stones and the arc reactor underneath.*

![Dialogue share and talk network](docs/img/voice.jpg)
*Chapter 7. Tony spoke 37% of the lines in Iron Man (2008), 13% in Endgame (still the most of anyone).*

## Course requirements

| Requirement | How we meet it |
|---|---|
| At least 5 visualization techniques | Area, line, bar, scatter/beeswarm, radial partition, network, symbol map, matrix, plus the Loom |
| One innovative view, justified | Temporal Loom (above) |
| Interactive or animated | Hover, tap, keyboard, search, filters, scroll-driven transitions |
| D3.js only (no chart libraries that hide D3) | D3 v7.9.0, kept locally in `js/vendor/` |
| Real, public, linked data; nothing invented | Every source below; full details in [`data/README.md`](data/README.md) |
| Runs without installing anything | Plain HTML, CSS and JavaScript with Live Server |
| Guides the reader (a story, not a dashboard) | Chapters ordered as a chain of questions; a bridge between every two chapters says why the next chart comes next |

## Data

| Source | Used for |
|---|---|
| [MCU Iron Man Suits](https://www.kaggle.com/datasets/butleriii/mcu-iron-man-suits-dataset) (Kaggle) | Suit build dates, descriptions, films, estimated values (fan estimates, labelled "est.") |
| [Marvel Database](https://marvel.fandom.com/wiki/Category:Anthony_Stark_(Earth-616)/Appearances) (CC BY-SA) | Comic issues per year, every armor, all 786 Tony variants, armor descriptions |
| [FiveThirtyEight comic characters](https://github.com/fivethirtyeight/data/tree/master/comic-characters) | Tony and Doom among all Marvel characters |
| [Wikidata](https://www.wikidata.org/wiki/Q165524) | Films, release dates, box office |
| [IMDb datasets](https://developer.imdb.com/non-commercial-datasets/) | Film ratings |
| [MCU Dialogue](https://www.kaggle.com/datasets/pdunton/marvel-cinematic-universe-dialogue) (Kaggle) | Line counts per character and film (counts only, no script text) |
| [Marvel Movies](https://www.kaggle.com/datasets/joebeachcapital/marvel-movies) (Kaggle, joebeachcapital) | Budgets, grosses, Rotten Tomatoes scores |
| [Comichron](https://comichron.com/titlespotlights/ironman.html) | Iron Man comic sales |
| [The Numbers](https://www.the-numbers.com/movie/Avengers-Endgame-(2019)#tab=box-office) | Endgame box office by country |

Raw downloads are in `data/raw/`, cleaned files in `data/processed/`. Rebuild them with Python 3.9+ (standard
library only):

```
python scripts/fetch_raw.py
python scripts/build_processed.py
python scripts/build_armor_evidence.py
```

Film stills © Marvel Studios, used for a non-commercial class project. See [`assets/img/CREDITS.md`](assets/img/CREDITS.md).

## For developers

```
index.html          the story, one <section> per chapter
css/                base.css (layout, theme), charts.css (one block per view)
js/main.js          loads each view when its section gets near the screen
js/views/           one file per chart
js/core/            shared code: data loading, scroll effects, thread river, selection
data/               raw and processed data, documented in data/README.md
scripts/            Python data pipeline
```

To add a chart: write `js/views/myView.js`, put its markup in a `<section>` of `index.html`, its styles in
`css/charts.css`, and register it in `js/main.js` with `mountWhenNear("#sectionId", ...)`.

Performance: views load lazily, charts with many marks draw on canvas once and redraw only what changes, and nothing
heavy runs on scroll. If your chart uses a new CSS class, add it to `shieldOn` in `js/core/threadRiver.js` so the
background threads dim behind it.

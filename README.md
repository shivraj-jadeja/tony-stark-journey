# Tony Stark's Journey

```
                     _.=~~^^""""^^~~=._
                 _,#"                  "~,_
              _,#"                        ">,_
             _^                              ^,
           _#`       _#^^""""`~""""^^#_        \_
          _(       _,"       ~~       "<_       ^,
         )"       _#         ~~         ",        <
        _`        /          ~~          ]         _
        /        _`         ____          [        )
       ]         /  __,>~#^"`   "^^~<,__  ]         (
       [        _`                         [        "_
      ]         ]                          ]         [
      ]         #                          #_        [
      ]   ^<_  _ __                      __ [  _.^`  ]
      [      `^{ /#####{____    ____]#####\ ]<"      ]
      [        ]  ##########    ]#########  }        ]
      [        ]  {`"""#####    #####"""`]  [        ]
      |        ~  ^_                    _[  [        ]
      ]         _  {                    ]  _~        [
      ~         [  "_                  _#  ]         [
       _        ]_  {                  ]   [        _`
       [         [  /_                _#  ]         ~
       ^_        ]_  ]_              _(   [         (
        (         (   )_            _/   )         )
         _         [   \_           /   _"        _"
         )         ^_   \          )`  _(         /
          \_        \_  ]""""""""""(   /        _/
           ^_        \__[          "/ )        _/
            "(        \_             )        ,"
              \_     ^~\,__      __,#~^     _>`
               ">_      "^~(_^^_)>^"      _#"
                  ^,_        ""         ,^`
                    "~~.,_        _,.=="
                           "^~~^"`

               T O N Y   S T A R K ' S   J O U R N E Y
               a scrollytelling data story  //  1963 -> 2026
```

**One character. Sixty years. Every chart answers a question and hands you the next one.**

Tony Stark was born in a 1963 comic book. He became the face of the Marvel films, built dozens of armored suits,
died saving the universe in *Avengers: Endgame* (2019), and in 2026 the same actor, Robert Downey Jr., returns as a
villain: Doctor Doom. You don't need to know Marvel. You scroll, and the page explains each chart as it goes.

```
J.A.R.V.I.S.  story telemetry  //  build v1.0-final
> chapters loaded ............. 9 + epilogue
> comic issues indexed ........ 3,726
> armors wired into reactor ... 140
> Tony variants threaded ...... 786
> reactor charge .............. 000%   (scroll to charge)
```

CSE 478 Foundations of Data Visualization, Fall 2026, Arizona State University (Dr. Chris Bryan).
Team: Shivraj Jadeja, Akshith Kumar Dharavath, Khashim Abdirakhman.
Follows the PacificVis 2027 Visual Data Storytelling Contest rules.

![Opening: scrolling plays the Jericho demonstration](docs/img/hero.jpg)
*The opening. The hero holds still for one screen while scrolling plays the scene: Tony raises his arms as the
Jericho warheads land. Scroll back up and it plays in reverse.*

---

## Run it

No install. No npm. No build step.

1. Clone the repo and open the folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

Opening `index.html` by double-click (`file://`) does not work: the browser blocks the data files. Any static server
works too, for example `python -m http.server` in the repo folder.

## Submission

| Item | Where |
|---|---|
| Release | Git tag **`v1.0-final`** on `main` |
| Codebase | This repository |
| Dataset | In the repo: `data/processed/` (25 files the site loads, 2.1 MB) and `data/raw/` (the downloads they are built from). Two raw sets are not committed, see [Data](#data) |
| Special requirements | None: Live Server (or any static server) and a current browser |

---

## The story

The page is one chain of questions. Each chart answers one, and a short bridge between chapters says what you just
saw and what the next chart asks, so no chart arrives out of nowhere.

![A bridge between two chapters](docs/img/bridge.jpg)
*A bridge: "So far" is the takeaway of the last chart; the question below it is what the next chart answers.*

| Chapter | The question it answers | Chart |
|---|---|---|
| Opening | Who is this? Tony at the Jericho demonstration (2008) | Scroll-scrubbed film frames |
| 1 · The comic book | How long has Tony existed, and was anyone reading? (sales fell to 41,000 an issue by 2003) | Area chart, line chart |
| 2 · The cave | What did the 2008 film change? The first suit, built from scrap | Spec strip |
| 3 · Hall of Armor | How many armors did he wear? 140, in the films and the comics, in one arc reactor | **Armory Rings** (radial partition) |
| 4 · Armor DNA | Did the suits really differ? The first MCU suit against the last | Radial fingerprints, bars, matrix |
| 5 · After New York | When were they built, and what did the films earn? 35 suits in eight months | Beeswarm timeline + bar strip |
| 6 · Box office | Was that Tony or just Marvel? His nine films against the other 21 | Scatter plot |
| 7 · His voice | Inside those team-up films, how much of the talking was his? | Bar chart, network |
| 8 · Sacrifice | How does it end? The final suit, and where in the world *Endgame* earned its money | Animated scan, symbol map |
| 9 · The multiverse | Is that the end of Tony? 786 versions of him, across comics, TV, films and other media | **Temporal Loom** (our new chart) |
| Epilogue · A new mask | What comes next? The actor returns as Doctor Doom, with a live countdown to the film | Scroll-scrubbed trailer frames, countdown |

![Armory Rings: hover a segment to pull a suit out](docs/img/armory.jpg)
*Chapter 3, Armory Rings. Right half: film suits. Left half: comic suits. Sweep the mouse to pull one out.*

## The innovative view: Temporal Loom

![Temporal Loom](docs/img/loom.jpg)

Each thread is one version of Tony Stark from the Marvel Database (786 in total). Threads start on the left grouped by
where that Tony comes from (main comics, other comics, TV, films, the MCU), then pass through a golden gate for each
decade. A gate's size is how many Tonys appear in that era, and a thread gets brighter in the years that Tony appears
more. Search a reality, light up a group (Avengers members, secret identity, death listed...) or follow the MCU thread.
The same threads flow behind the whole page, from the first chapter into the loom, and leave it Doom green.

Why it is new: timelines usually show one line per item or one total per year. The loom shows both at once: the
crowd (gate sizes) and every individual (threads), on one time axis, so you can see the multiverse boom of the 2010s
(283 Tonys) and still pick out a single one.

![Mark 85 scan: hover to blow the armor apart](docs/img/snap.jpg)
*Chapter 8. Hover the final armor to blow it apart and scan the Infinity Stones and the arc reactor underneath.*

![Dialogue share and talk network](docs/img/voice.jpg)
*Chapter 7. Tony spoke 37% of the lines in Iron Man (2008), 13% in Endgame (still the most of anyone).*

![Epilogue: Doctor Doom](docs/img/doom.jpg)
*The epilogue mirrors the opening: the story starts with Downey's arms spread in front of Tony's missiles and ends
with them spread in front of Doom's robots.*

---

## Under the hood

```
render path      scroll -> one rAF -> transform / opacity only (no layout in scroll handlers)
charts           D3 v7, SVG for axes and labels, canvas for heavy marks (geometry still from D3)
views            mounted lazily near the viewport, pre-built while scrolling rests, retried if a load fails
film scenes      WebP frame sequences on a canvas, decoded off the main thread, eased playhead + frame blending
thread river     786 threads on one canvas, 60 fps while scrolling, 30 fps idle, adaptive resolution
accessibility    keyboard on every chart, aria-labels, tap for hover, prefers-reduced-motion respected
lighthouse       desktop 96 performance / 100 accessibility / 100 best practices / 100 SEO
```

## Course requirements

| Requirement | How we meet it |
|---|---|
| At least 5 visualization techniques | Area, line, bar, scatter/beeswarm, radial partition, network, symbol map, matrix, plus the Loom |
| One innovative view, justified | Temporal Loom (above) |
| Interactive or animated | Hover, tap, keyboard, search, filters, scroll-scrubbed film scenes, scroll-driven reactor |
| D3.js only (no chart libraries that hide D3) | D3 v7.9.0, kept locally in `js/vendor/` |
| Real, public, linked data; nothing invented | Every source below and on the page; full details in [`data/README.md`](data/README.md) |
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

Everything the site loads is committed in `data/processed/`, built from the raw files in `data/raw/`. Two raw sets
are not committed: the IMDb dumps (8 MB, re-downloaded by `python scripts/fetch_raw.py imdb`) and the full MCU script
text from Kaggle (only its line counts are shared; download it from the MCU Dialogue link above). Rebuild everything
with Python 3.9+ (standard library only):

```
python scripts/fetch_raw.py
python scripts/build_processed.py
python scripts/build_armor_evidence.py
```

Film stills and clips © Marvel Studios, used for a non-commercial class project.
See [`assets/img/CREDITS.md`](assets/img/CREDITS.md).

## For developers

```
index.html          the story, one <section> per chapter, bridges between them
css/                base.css (layout, theme, scenes), charts.css (one block per view)
js/main.js          loads each view when its section gets near the screen
js/views/           one file per chart
js/core/            shared code: data loading, lazy mounting, scroll scenes, reactor, thread river, selection
data/               raw and processed data, documented in data/README.md
scripts/            Python data pipeline
assets/img/seq/     film frame sequences for the opening and the epilogue
poster/             the class poster (HTML source plus PNG, PDF and PPTX exports)
```

To add a chart: write `js/views/myView.js`, put its markup in a `<section>` of `index.html`, its styles in
`css/charts.css`, and register it in `js/main.js` with `mountWhenNear("#sectionId", ...)`. If it uses a new CSS
class for text or a chart box, add it to `shieldOn` in `js/core/threadRiver.js` so the background threads dim behind it.

```
> story complete. reactor charge 100%.
> "Part of the journey is the end."
```

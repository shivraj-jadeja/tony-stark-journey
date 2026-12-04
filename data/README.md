# Data

`raw/` holds files exactly as downloaded. `processed/` holds the cleaned files the site loads, built by
`scripts/build_processed.py`. Never edit either by hand: change the script and rebuild.

```
python scripts/fetch_raw.py          # download anything missing (add --force to refresh)
python scripts/build_processed.py    # rebuild processed/
```

Wikidata's query service sometimes limits clients to one request per minute. `fetch_raw.py` waits out
the limit, so the Wikidata step can take a while.

## Sources

| Folder | Source | What it gives the story | License |
|---|---|---|---|
| `raw/kaggle/` | [MCU Iron Man Suits](https://www.kaggle.com/datasets/butleriii/mcu-iron-man-suits-dataset) (49 suits) | MCU armor: era, codename, ability, build date, estimated value, films | Kaggle dataset page; committed by hand (Kaggle needs a login) |
| `raw/marvel_fandom/` | [Marvel Database](https://marvel.fandom.com/wiki/Category:Anthony_Stark_(Earth-616)/Appearances), every issue in the Tony Stark (Earth-616) and Victor von Doom (Earth-616) appearance categories, with each issue's categories; plus every page in [Category:Iron Man Armor](https://marvel.fandom.com/wiki/Category:Iron_Man_Armor) (wikitext + appearance count); plus every [Tony Stark variant page](https://marvel.fandom.com/wiki/Special:PrefixIndex?prefix=Anthony+Stark+() with its appearance lists | Comic issues per year, writers, armor models, co-appearing characters, Doom overlap, the Armory Rings, the Temporal Loom, Armor DNA excerpts | CC BY-SA 3.0 |
| `raw/fivethirtyeight/` | [FiveThirtyEight comic-characters](https://github.com/fivethirtyeight/data/tree/master/comic-characters) | All ~16,000 Marvel characters with appearance counts and first year; Tony and Doom in context | CC BY 4.0 |
| `raw/wikidata/` | [Wikidata](https://query.wikidata.org/) SPARQL exports (queries are in `fetch_raw.py`) | MCU films (release, box office, IMDb id), Robert Downey Jr.'s filmography and roles, Iron Man across media | CC0 |
| `raw/imdb/` | [IMDb non-commercial datasets](https://developer.imdb.com/non-commercial-datasets/), `title.ratings` | Film ratings and vote counts | Non-commercial use; git-ignored (9 MB), re-fetch with `fetch_raw.py imdb` |
| `raw/openintro/` | [OpenIntro `mcu_films`](https://github.com/OpenIntroStat/openintro/tree/main/data-raw/mcu_films) (`fetch_raw.py openintro`) | 22 Infinity Saga films: runtime, rating, opening weekend, US and worldwide gross (OpenIntro cites IMDb) | OpenIntro dataset |
| `raw/kaggle/mcu_dialogue/` | [MCU Dialogue](https://www.kaggle.com/datasets/pdunton/marvel-cinematic-universe-dialogue) (18 films, 15,724 lines) | Who speaks each line, words per line, lines per character per film; Tony's voice across films and a who-talks-after-whom network | Kaggle dataset page; downloaded by hand (login). Contains script text: summarise, do not republish lines |
| `raw/kaggle/marvel_movies.csv` | Kaggle "What Is The Best Performing Marvel Movie" (joebeachcapital), figures from The Numbers and Rotten Tomatoes | 29 Marvel films: budget, domestic/international gross, critics and audience scores, weekend drop-off | Kaggle dataset page; downloaded by hand |
| `raw/the_numbers/` | [The Numbers, Avengers: Endgame](https://www.the-numbers.com/movie/Avengers-Endgame-(2019)#tab=box-office), copied from the page tables on 2026-11-29 | Daily and weekend domestic box office (2019 run + 2026 re-release) and box office by territory (45 countries) | Copied from the public page; cite The Numbers |
| `raw/comichron/` | [Comichron, Iron Man sales figures](https://comichron.com/titlespotlights/ironman.html), copied on 2026-11-29 | Yearly average print run and paid circulation from USPS Statements of Ownership, 1980–2011 (no filings 2005–07, none after 2011) | Copied from the public page; cite Comichron. The 1983 statement repeats 1982's numbers, and the 1999 total distribution (9,268) is as printed; some rows do not add up in the source |
| `raw/wikimedia/` | [Wikimedia Pageviews](https://pageviews.wmcloud.org/), downloaded by hand | Daily views of "Tony Stark (Marvel Cinematic Universe)", "Robert Downey Jr." and "Doctor Doom", 2026-10-30 to 2026-11-28 | CC0 |

All sources are public. Nothing in this folder is invented or model-generated.

## Processed files

### `suits.csv`: one row per MCU armor (49)
| Column | Meaning | Abstract type |
|---|---|---|
| `mark` | Mark number | ordinal |
| `model` | "Mark 42" | categorical identifier |
| `era` | Foundations · Prototypes / Specialists · Post-Malibu | nominal |
| `codename` | e.g. "Prodigal Son"; blank if none | nominal |
| `ability` | primary ability (free text) | text |
| `date_label` | build date as written in the source | text |
| `date_start`, `date_end` | parsed build date or interval | temporal |
| `date_is_interval` | true when the source gives a range ("May-Dec 2012") | boolean |
| `value_usd` | estimated fictional value | quantitative (ratio), fan estimate |
| `films` | films the suit appears in, `|`-separated | multivalued nominal |

Parsing rules: "Feb 2008" becomes the 15th of the month; "Early/Mid/Late 2016" becomes Feb 1 / Jul 1 / Nov 1;
"May-Dec 2012" becomes an interval from May 1 to Dec 28. "$1.8 Billion" becomes 1800000000.

### `films.csv`: released MCU films, plus Avengers: Doomsday
`title, short, release_date, worldwide_gross_usd, imdb_id, imdb_rating, imdb_votes, rdj_role, wikidata_id`

- `release_date` is the earliest date Wikidata lists (often the premiere).
- `worldwide_gross_usd`: the box-office value qualified as worldwide; otherwise the largest listed value.
- `rdj_role`: "Tony Stark" when Wikidata lists MCU Tony Stark as a character, or when any suit in `suits.csv`
  appears in the film (Wikidata misses Iron Man 3, Age of Ultron, Civil War and Homecoming). Otherwise Downey's
  role as Wikidata states it. Wikidata lists him in Spider-Man: No Way Home as "Peter Parker"; treat that as a
  Wikidata error.
- `short` is a label code for charts (IM, IM2, AVG...) for Tony's films only.

### `rdj_filmography.csv`: every Wikidata work with Robert Downey Jr. in the cast
`title, release_date, role, mcu, imdb_id, imdb_rating, imdb_votes, wikidata_id`

### `iron_man_media.csv`: works Wikidata links to Iron Man or MCU Tony Stark
`title, type, medium (comics | film | tv | video game | other), date, wikidata_id`. Sparse: Wikidata only lists
some comic issues. Use it for "Iron Man across media", not for issue counts.

### `comics_tony_issues.csv`: one row per comic issue Tony appears in
`title, series, volume, issue, cover_year, cover_month, writers, pencilers, armor_models, doom, n_characters`

- Pages without a cover date (magazines, non-comics) are dropped.
- `writers`, `pencilers`, `armor_models` are `|`-separated. `armor_models` uses the wiki's armor names ("Iron Man Armor Model 1").
- `doom` is true when Victor von Doom (Earth-616) also appears.

### `comics_tony_by_year.csv`
`year, issues, doom_issues, armor_models` (distinct armor models seen that year). Years with no issues are included as 0.

### `comics_armor_models.csv`
`armor_model, issues, first_year, last_year`

### `comics_tony_costars.csv`: top 150 Earth-616 characters by issues shared with Tony
`character, shared_issues, first_year, last_year`. Teams appear too ("Avengers (Earth-616)").

### `comics_doom_by_year.csv`
`year, doom_issues, with_tony`

### `armors_all.csv`: every armor Tony wore (MCU + main comics), plus the ones he built for others
Built by `build_armors()` from `raw/marvel_fandom/iron_man_armor_pages.json` (every page in Category:Iron Man Armor,
with each page's appearance count) joined to `suits.csv`, `comics_armor_models.csv` and `films.csv`.

| Column | Meaning | Abstract type |
|---|---|---|
| `id` | Marvel Database page title | categorical identifier |
| `name` | "Mark 42", "Model 37", "War Machine Armor MK III" | categorical |
| `universe` | MCU (Earth-199999) · Comics (Earth-616) | nominal |
| `ring` | outer (12 most-seen per universe) · inner (the rest) · others (built for someone else) | nominal, derived |
| `rank` | rank by appearances within its universe | ordinal, derived |
| `group` | wearer, for `others` (War Machine, Rescue, S.H.I.E.L.D. Alpha Team, Mister Fantastic) | nominal |
| `appearances`, `unit` | MCU: size of the page's "/Appearances" category; comics: issues with Tony (`comics_armor_models.csv`) | quantitative (count) |
| `mark`, `codename`, `era`, `ability`, `built`, `value_usd`, `films` | from `suits.csv` (MCU only; value is a fan estimate) | mixed |
| `first_appearance`, `first_year`, `last_year` | first issue/film; years from `comics_armor_models.csv` or `films.csv` | text, temporal |
| `lead_designer`, `creators` | infobox: in-story designer, real-world creators | text |
| `weight`, `height` | infobox, only where the page gives one (7 and 5 of 272 pages) | text |
| `capabilities` | `{{Power|…}}` tags in the page text, `|`-separated (25 of 272 pages) | multivalued nominal |
| `source_url` | Marvel Database page | URL |

Rules: Earth-616 and Earth-199999 only. "Tony wore it" = Anthony Stark in CurrentOwner/PreviousOwners, or the owner is
written as "Iron Man", or no owner is listed and Tony is lead designer (Models 8, 61, YT1). Ties in the top-12 rank go to
the higher estimated value. Nothing is filled in: blank fields stay blank.

### `armor_evidence.csv`: wiki sentences that mention a suit feature (Armor DNA view)
Built by `scripts/build_armor_evidence.py` (run after `build_processed.py`, it reads `armors_all.csv`) from the
"Capabilities" / "Powers and Abilities" section of each MCU Mark page in `raw/marvel_fandom/iron_man_armor_pages.json`.
For each of six features (flight/propulsion, AI interface, nanotechnology, stealth, rescue, remote/modular) it keeps the
first sentence that matches the feature's keywords. The same keywords run in the browser over the `ability` text of
`suits.csv`, so each cell shows dataset mention, wiki mention, both, or unknown.

| Column | Meaning | Abstract type |
|---|---|---|
| `mark` | MCU Mark number (joins `suits.csv`) | categorical identifier |
| `feature` | one of the six features above | nominal |
| `excerpt` | the matching sentence, wiki markup removed, max 600 characters | text |
| `url`, `fetched` | Marvel Database page and the raw file's fetch date | URL, date |

Rules: a sentence with a negation (lack, lacking, without, cannot, unable) is skipped, so "lacking ... flight
capability" (Mark 5) is not a flight mention. Matches checked by hand and rejected are listed in `REJECTED` in the
script with the reason (Mark 44 flight: the thruster belongs to the Veronica drop pod). Keyword hits are not verified
canon: no match means unknown, not absent. 19 rows, 15 suits (2026-11-30).

### `variants.csv`: every Tony Stark variant in the Marvel Database (786)
Built by `build_variants()` from `raw/marvel_fandom/tony_variants.json` (fetch with `python scripts/fetch_raw.py variants`:
every page titled "Anthony Stark (…)", its wikitext, the members of its "/Appearances" and "/Minor Appearances"
categories, and each appearance page's date categories). Used by the Temporal Loom and the thread river behind the page.

| Column | Meaning | Abstract type |
|---|---|---|
| `id` | Marvel Database page title | categorical identifier |
| `name` | infobox name ("Anthony Edward "Tony" Stark") | text |
| `designation` | the part of the title in brackets ("Earth-199999", "Clone, Earth-616") | categorical |
| `reality` | infobox Reality, as written | categorical (~700 values) |
| `lane` | Earth-616 comics · MCU · Other comics · TV series · Films · Other media · Undated | nominal, derived |
| `alias` | infobox CurrentAlias ("Iron Man"); blank if none | nominal |
| `appearances`, `minor_appearances` | sizes of the two appearance categories | quantitative (count) |
| `first_year`, `last_year` | earliest and latest dated appearance page | temporal |
| `first_appearance` | infobox First (issue, episode or film title) | text |
| `death`, `death_year` | infobox Death (title), and that page's year when it is dated | text, temporal |
| `identity`, `creators` | infobox Identity; real-world creators | nominal, text |
| `chapters` | level-3 history headings of the page, in page order, `|`-separated. Ordered, **not dated** | ordered text list |
| `teams` | `{{m|Team}}` links in the infobox Affiliation field, current and former, `|`-separated | multivalued nominal |
| `occupation` | lines of the infobox Occupation field, `|`-separated | multivalued nominal |
| `killed_by`, `cause_of_death` | infobox KilledBy names (`|`-separated) and CauseOfDeath text | nominal, text |
| `armors` | "Iron Man Armor ..." pages linked in the infobox Equipment field, model names only, `|`-separated | multivalued nominal |
| `seen_comics`, `seen_tv`, `seen_film`, `seen_other` | appearance pages per medium | quantitative (count) |
| `source_url` | Marvel Database page | URL |

Rules:
- A variant is a character page titled "Anthony Stark (…)". A redirect of that form counts when it lands on an
  "Antonio Stark (…)" or "Tony Stark (…)" page (Earth-1610's Tony is filed as Antonio). Redirects that land on someone
  else (Arno Stark, Iron Moth, a Skrull impostor) are dropped, and so are disambiguation pages.
- Year of an appearance page: cover year for comics, release year otherwise. Undated pages count in the totals only.
- `lane`: Earth-616 and Earth-199999 (the MCU) are their own lanes. Every other variant goes by the medium most of its
  appearance pages belong to (ties: comics, then TV, film, other), using the wiki's own page-type categories
  (Comics, Episodes, Feature Films, Web Films, Short Films). "Other media" is everything else (novels, stage shows,
  games). A variant with no dated page is "Undated" (73 of them).
- Nothing is filled in: 587 variants have no death listed, 748 have no story chapters, and those stay blank.

### `variant_years.csv`: one row per variant and year with an appearance (1,157)
`id, year, appearances, minor_appearances`. The loom adds the two counts for a thread's brightness in that year.

### `variants_meta.csv`
`key, value`: the fetch date and the source URL of the variant data, so the page can say when the wiki was read.

### `marvel_characters.csv`: FiveThirtyEight table, trimmed
`name, alignment, sex, alive, appearances, first_year, is_tony, is_doom`. Its counts stop in 2014; the Marvel
Database files above are current.

## Known caveats

- Suit values are fan estimates of fictional prices; label them as estimates in every chart.
- Marvel Database categories are community-edited, so counts can shift slightly on a re-fetch. The fetch date is
  stored inside each raw JSON file.
- Wikidata box-office figures come from several sources and are not always labelled worldwide; check headline
  numbers against Box Office Mojo before quoting them.
- The narrative frames a self-preservation-to-sacrifice arc as an interpretation of the films, not a measured
  property of these files. Appearance counts, dialogue sequences, text matches and box-office gross describe
  their respective records; none establish motivation, audience sentiment or causation.

### New in 2026-11-29 (built by the five steps at the end of `build_processed.py`)

> Do not run the full `build_processed.py` unless `data/raw/imdb/` exists (`python scripts/fetch_raw.py imdb`):
> without it `build_films()` writes `films.csv` with blank IMDb ratings. To rebuild only the new files:
> `python -c "import sys; sys.path.insert(0,'scripts'); import build_processed as b; [f() for f in (b.build_dialogue, b.build_reception, b.build_endgame, b.build_comic_sales, b.build_pageviews)]"`

#### `dialogue_tony_by_film.csv`: one row per film in the dialogue set (18, Iron Man 2008 to Endgame 2019)
`movie, short, year, runtime_min, film_lines, tony_lines, tony_words, tony_share, tony_rank, top_speaker, source_is_transcript`
- Tony = speaker "TONY STARK" only. "YOUNG TONY STARK", "A1 TONY" and suits ("IRON LEGION") are other speakers.
- `tony_share` = Tony's lines / all lines in the film. `tony_rank` is blank when he does not speak.
- Counts are computed from `mcu.csv` line by line, so per-film values can differ by a few lines from the Kaggle `characters.csv` summary.
- `source_is_transcript`: the Kaggle source used a fan transcript (True) or a published script (False); line counting differs a little between the two.

#### `dialogue_by_character.csv`: every speaking character per film (896 rows)
`movie, short, year, character, name, lines, words, share, rank, is_tony`. `name` is a title-cased display label.

#### `dialogue_network_nodes.csv`, `dialogue_network_edges.csv`: who-speaks-after-whom network per film
- The source has no scene breaks, so an edge A–B means B's line directly follows A's (or the reverse) in that film; `weight` counts those hand-offs. Scene cuts can create a few false links; weights of 1–2 are noise.
- Nodes are characters with at least 5 lines in that film (`NET_MIN_LINES`). `weighted_degree` = sum of a node's edge weights.
- Abstract type: network (nodes: categorical id + quantitative `lines`; links: quantitative `weight`), one network per film (temporal key `year`).

#### `film_reception.csv`: 30 Marvel films (Kaggle "What Is The Best Performing Marvel Movie")
`title, short, year, release_date, category, tony, budget_musd, worldwide_musd, domestic_musd, international_musd, opening_weekend_musd, second_weekend_musd, pct_budget_recovered, critics_pct, audience_pct, imdb_rating`
- Kaggle titles are mapped to `films.csv` titles (`KAGGLE_TITLES`). `tony` and `imdb_rating` come from `films.csv`.
- Money is US$ millions, not inflation-adjusted. `critics_pct` / `audience_pct` are Rotten Tomatoes scores as the Kaggle author recorded them.

#### `endgame_daily.csv`, `endgame_weekend.csv`: Avengers: Endgame, North American box office
`date, run, preview, rank, gross_usd, theaters, total_gross_usd, day` and `weekend_start, run, rank, gross_usd, change_pct, theaters, total_gross_usd, week`
- `run` = "2019" or "2026 re-release" (Avengers: Endgame Encore, Sep 2026). Preview-night grosses (`preview` true) are folded into the next day's total by The Numbers, so `total_gross_usd` is the source's running total, not a sum of rows.

#### `endgame_territories.csv`: total gross in 45 territories outside North America
`territory, iso3, on_world_map, release_date, opening_weekend_usd, total_usd, report_date`
- `iso3` matches the `id` of features in the course demo `world.geojson` (Code demos/06). Russia (CIS) → RUS, Serbia and Montenegro → SRB, United Kingdom → GBR (named "England" in that file).
- Hong Kong and Singapore have no polygon in that file (`on_world_map` false). Blank `opening_weekend_usd` = not reported (0 in the source).
- The 45 territories plus "Rest of World" ($225.8M) add up exactly to the international total ($2,044.2M).

#### `comic_sales_by_year.csv`: main Iron Man series, yearly average per issue (1980–2011, no filings 2005–07)
`year, printed_avg, paid_avg, dealer_sales_avg, subscription_avg, sell_through_pct, cover_price_usd, issues, statement_in, note`
- From USPS Statements of Ownership as transcribed by Comichron. Values are as printed; in five years dealer + subscription ≠ paid in the source.
- 1983 repeats 1982 (`note`): leave it out of charts or mark it.

#### `pageviews_daily.csv`: daily English Wikipedia views (long format)
`date, article, views`. Articles: "Tony Stark (Marvel Cinematic Universe)", "Robert Downey Jr.", "Doctor Doom". Every CSV in `raw/wikimedia/` is merged; currently 2026-10-30 to 2026-11-28 only (an all-time download is pending).

# 2026-11-30 · Shivraj · Review of PR #1 merge, suit values restored, Armor DNA fixes, new README

## 1. What changed

Review of Akshith's PR #1 (armor evidence) after it was merged into main. The merge itself lost nothing from
Shivraj's or Khashim's work. It did remove every suit value estimate on purpose; the team decided to keep them.

- `js/views/armoryRings.js`, `js/views/storyStats.js`, `js/views/suitTimeline.js`, `poster/index.html`: back to the
  version before PR #1 (Est. value row in the Armory panel, Est. value + value rank in the Mk1/Mk85 spec strips, log
  value axis and $ annotations in the Ch4 timeline, poster Voice tag "Still #1."). The poster exports already matched.
- `index.html`: Ch3 "$0" note, timeline aria-label, Ch6 "most expensive armor", "fan estimates" caveat restored.
  Kept from PR #1: hero "the MCU films" (films.csv lists 9 Tony films, not eleven) and the timeline note about
  displaced dots. Armor DNA section HUD label is now `2008–23` (was "Armor"). Sources: new link to the Marvel Database
  armor pages, an Armor DNA row in Views, a caveat on keyword matching.
- `scripts/build_armor_evidence.py`: skips sentences that negate the feature (lack, without, cannot, unable); a
  `REJECTED` list of hand-checked false matches with reasons (Mark 44 flight: the Veronica pod's thruster); strips wiki
  markup from excerpts; reads and writes UTF-8.
- `js/views/armorEvidence.js`: nanotech keywords match the script (adds nanites, nanobots).
- `data/README.md`: documents `armor_evidence.csv`.
- `README.md`: rewritten for non-technical readers: story, chapters, Loom, course requirements, data, run steps.
  Screenshots in `docs/img/` (credited in `assets/img/CREDITS.md`).

## 2. State

All views render, console clean (checked in headless Chrome at 1440 and 390 px).

## 3. How to check it

Live Server, then: Ch3 hover an MCU suit (Est. value row), Ch4 timeline ($ axis), Armor DNA matrix (Mark 5 has no
flight mention; Mark 44 shows only remote/modular), Mk85 spec strip in Ch6.

## 4. Data

`data/processed/armor_evidence.csv` rebuilt: 21 to 19 rows (Mark 5 and Mark 44 flight removed), excerpts without wiki
markup. Rebuild: `python scripts/build_armor_evidence.py` (after `build_processed.py`).

## 5. Next steps

1. Add the Kaggle link for the joebeachcapital Marvel movies dataset on the page, in `data/README.md` and in
   `README.md`. Probably `https://www.kaggle.com/datasets/joebeachcapital/marvel-movies` (seen only on a mirror; confirm).
2. Armor DNA styling still differs from the rest of the site (rounded cards, plain table); ring labels are small on
   phones.

## 6. Open questions

- Who confirms the Kaggle link (Khashim added the dataset).

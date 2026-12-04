# 2026-12-04 · Akshith · Narrative integration

## Goal

Reframe Tony Stark's Journey as an interactive data documentary around **“From Self-Preservation to Self-Sacrifice”** without changing the existing visualizations, datasets, or interaction models.

## Professor feedback addressed

Professor Christopher Bryan's feedback was that the visualizations worked individually, but the website needed to tell one connected story from beginning to end. This revision gives the site a central question and three narrative acts, then explains why each existing view appears where it does and how it leads into the next. The ending returns to the opening question, while the Doctor Doom material is separated as an actor epilogue.

## Story structure

| Act / section | Narrative role | Existing view |
|---|---|---|
| I · The Man Behind the Armor | Establish the comic record, the MCU's cave origin, and the scale of the armor archive | Comics appearances and sales; Mark I spec strip; Armory Rings |
| II · The Evolution | Move from armor volume to dated builds, documented features, dialogue and alternate versions | Suit timeline; Armor Intelligence Lab; voice/network; optional business context; Temporal Loom and thread river |
| III · Sacrifice and Legacy | Return from the multiverse to the MCU ending, then distinguish story interpretation from measured records | Mark 85 scan; Endgame territory map; conclusion |
| Separate epilogue | Mark Robert Downey Jr.'s Doctor Doom casting as a different role and character | Existing Doom image and countdown |

The hero establishes the question that the conclusion repeats. Chapter introductions now explain the question and why each view arrives at that point. Short transitions connect each chapter to the next; brief readings after major views distinguish what each dataset records from what the story invites the reader to interpret.

## Narrative and evidence choices

- Replaced the comic-sales claim that the 2008 film “lifted” sales with neutral framing: the records show sales alongside time, not a causal explanation.
- The armor timeline calls out the shared May–December 2012 interval and distinguishes in-universe build dates from film-release dates. It does not infer a cause for the cluster.
- The Armor Intelligence Lab is introduced as a follow-on to suit timing: it compares explicit source-description mentions. Its unknown cells are not treated as missing capabilities or failed tests.
- Dialogue share and speaker hand-offs are described as transcript measures, not emotional closeness. The franchise-reception scatter stays in its closed side panel as business context, not character evidence.
- The Loom is framed as an archive of separate variants, rather than one combined biography.
- Endgame gross is framed as ticket revenue by territory, not unique attendance or audience sentiment. The conclusion explicitly says that datasets cannot measure Tony's motive or transformation.
- The franchise aside names its confounds and describes reviews and grosses as observations in this sample, not causal effects.
- Doctor Doom remains a separate epilogue: the actor returns in a different character role; Tony Stark does not return as Doom.

The same caveats are recorded in `data/README.md`. No data, visual encodings, chart modules, shared selection logic, or interaction behavior were rewritten.

## HUD and motion

Story sections declare their act and ordered story step in `index.html`. `js/core/scrollReactor.js` uses those markers to update J.A.R.V.I.S. with the current act, year/scene, step count, and existing overall scroll percentage. If the reader reaches the unnumbered sources section or jumps over steps, the HUD retains/resolves to the nearest preceding story step instead of resetting to Act I. Existing reactor charge behavior remains in place.

Narrative copy reveals subtly when it enters view. The reveal observer runs only when reduced motion is not requested; CSS also disables the effect for `prefers-reduced-motion: reduce`. It does not animate chart marks or alter chart mounting. While the hero is active, the HUD sits over the image rather than obscuring the opening question or scroll cue; it returns to the bottom of the viewport for the chapters.

## Responsive and interaction preservation

The mobile HUD keeps the act, scene and story-step visible while retaining its compact layout. Existing responsive chart rules are unchanged. The visualizations remain mounted through the existing lazy loader and retain their existing interactions, including the shared Armory Rings/timeline suit selection, keyboard and touch affordances, Loom search/lenses, snap scan, territory map and optional business panel.

## Files changed

- `index.html` — central question, three acts, chapter framing, transitions, interpretations and separate conclusion/epilogue.
- `js/core/scrollReactor.js` — act/story-step telemetry and reduced-motion-aware reveal observer.
- `js/main.js` — developer comments aligned with the new chapter sequence; view registrations unchanged.
- `css/base.css` — narrative typography, reading/transition styling, HUD act line/hero placement and reveal motion.
- `README.md` — three-act story map and handoff link.
- `data/README.md` — interpretation-versus-evidence caveat.

## Verification

- Scrolled through all 11 story steps at 1440 × 900; J.A.R.V.I.S. advanced from `STORY 01 / 11` through `STORY 11 / 11` in order. All 11 chart/data targets mounted with marks or populated content, and the thread river was active.
- Confirmed the hero and conclusion questions match exactly and the epilogue names Robert Downey Jr. as Victor von Doom, not Tony Stark.
- Checked hero/HUD geometry at 390, 768, 861, 1024 and 1440 px wide. The HUD did not overlap the question, framing copy, metadata or scroll cue; horizontal scroll position remained zero. At 390 and 768 px, document width matched the viewport. Wider document bounds are from the existing clipped decorative artwork; they did not create user-scrollable horizontal overflow.
- Passed 16 interaction checks: comic and comic-sales keyboard navigation, comic legend toggle, Armory Rings keyboard selection, timeline-to-rings shared suit selection, gear-sound toggle, Armor Intelligence Lab evidence selection, dialogue bar/network navigation, business scatter and keyboard navigation, Loom quick-follow/search/lens, snap-stage keyboard focus, and territory-map keyboard navigation.
- During the full browser pass, observed zero page/console errors, failed requests or HTTP responses with status 400 or above.
- Emulated reduced motion: the reveal-ready class stayed off and the hero question remained visible (`opacity: 1`, no transform).

## Review state

Branch: `akshith/narrative-integration`, based on fetched `origin/main`. No commit, push or merge was made.

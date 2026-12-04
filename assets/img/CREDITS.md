# Image credits

All stills are © Marvel Studios. They were downloaded from the MCU Wiki (Fandom) and are used only in this
non-commercial CSE 478 class project. Do not reuse them outside the course.

| File | Shows | Source page |
|---|---|---|
| `hero-jericho-960.webp`, `hero-jericho-1920.webp` | Tony at the Jericho demonstration, Iron Man (2008) | https://marvelcinematicuniverse.fandom.com/wiki/File:Jericho_Test.png |
| `endgame-i-am-iron-man-800.webp`, `endgame-i-am-iron-man-1600.webp` | "I am Iron Man", Avengers: Endgame (2019) | https://marvelcinematicuniverse.fandom.com/wiki/File:Avengers-Endgame-I-Am-Iron-Man-Snap-Hires.png |
| `endgame-snap-1920.webp` | The snap, Avengers: Endgame (2019) | https://marvelcinematicuniverse.fandom.com/wiki/File:Tony_Finger_Snap_Endgame.jpg |
| `doomsday-doom-520.webp`, `doomsday-doom-868.webp` | Doctor Doom character art, Avengers: Doomsday | https://marvelcinematicuniverse.fandom.com/wiki/File:Doctor_Doom_Infobox.png |

| `doomsday-armsspread-940.webp`, `doomsday-armsspread-1880.webp` | Doctor Doom spreading his arms among Doombots, Avengers: Doomsday | Trailer still supplied by Shivraj |
| `ghosts/pose1-ironman.webp` | Iron Man, arms spread at the Stark Expo, Iron Man 2 (2010) | Frame from a fan comparison edit supplied by Shivraj |
| `ghosts/pose1-doom.webp` | Doom, arms spread (close), Avengers: Doomsday | Trailer still supplied by Shivraj |
| `ghosts/pose2-ironman.webp` | Iron Man on the Stark Expo stage before the crowd, Iron Man 2 (2010) | Frame from a fan comparison edit supplied by Shivraj |
| `ghosts/pose2-doom.webp` | Doom before the Doombots (wide), Avengers: Doomsday | Trailer still supplied by Shivraj |
| `ghosts/pose3-ironman.webp` | Iron Man superhero landing, Iron Man (2008) | Frame from a fan comparison edit supplied by Shivraj |
| `ghosts/pose3-doom.webp` | Doom crouched, backlit, Avengers: Doomsday | Frame from a fan comparison edit supplied by Shivraj |
| `anim/hero-*.webp` | Layers cut from `hero-jericho-1920.webp`: background plate (arms and fire taken out and filled), both arms, five fire clusters | Derived from the Jericho still above (Dec 4) |
| `anim/doom-*.webp` | Layers cut from `doomsday-armsspread-1880.webp`: background plate, two Doombots, Doom's body, both arms | Derived from the Doom trailer still above (Dec 4) |
| `docs/img/*.jpg` (repo root) | Screenshots of this site for the README; the hero and snap shots contain the stills above | Captured from the site by the team |

All files were resized and converted to WebP (quality 78). The `ghosts/` files are pose backdrops: grayscale, tinted
(Iron Man cyan, Doom green), with a feathered alpha edge baked in, so the page shows them with plain opacity and no
CSS blending. `doomsday-doom-520/868.webp` (character art) are no longer used by the page. `endgame-snap-1920.webp` is kept at full
1920×808 because `js/views/snapExplode.js` uses its pixel coordinates.

`anim/` (Dec 4): the scroll scenes at the top and bottom of the page are the two stills above cut into layers, with no
frames added. Masks come from OpenCV GrabCut seeded by hand-drawn polygons (the right hand is drawn by hand, as it has
the colour of the rock under it); the holes in each plate are filled by copying the scene sideways (Jericho) or by a
soft low-resolution fill (Doom's fog). The recipe is `design/mockups/bake_anim.py` (git-ignored, Shivraj's copy; it
needs numpy and opencv-python, so it is not one of the repo's stdlib-only data scripts). The page no longer loads
`hero-jericho-*.webp` or `doomsday-armsspread-*.webp` directly; they are kept as the layers' source.

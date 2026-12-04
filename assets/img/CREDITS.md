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
| `seq/tony-1920/`, `seq/tony-960/` (82 frames each) | Iron Man (2008), the Jericho demonstration, 1:03.0 to 1:06.3 of the clip: Tony raises his arms as the warheads land | Film clip supplied by Shivraj ("Tony Jeriko Demonstration Clip.mp4") |
| `seq/doom-1920/`, `seq/doom-960/` (50 frames each) | Avengers: Doomsday trailer, 2:18.3 to 2:20.4 of the clip: Doom, facing the camera, opens his arms before the Doombots | Trailer clip supplied by Shivraj ("Dr Doom Summoning Stone Golems Clip.mp4") |
| `docs/img/*.jpg` (repo root) | Screenshots of this site for the README; the hero and snap shots contain the stills above | Captured from the site by the team |

All files were resized and converted to WebP (quality 78). The `ghosts/` files are pose backdrops: grayscale, tinted
(Iron Man cyan, Doom green), with a feathered alpha edge baked in, so the page shows them with plain opacity and no
CSS blending. `doomsday-doom-520/868.webp` (character art) are no longer used by the page. `endgame-snap-1920.webp` is kept at full
1920×808 because `js/views/snapExplode.js` uses its pixel coordinates.

`seq/` (Dec 4): the opening and the epilogue are short frame sequences scrubbed by the scroll. Each shot is one
continuous take (the Doom clip's cuts at 2:18.22 and 2:20.39 are outside the range). Frames are WebP, quality 78-80, 1920 and 960 px wide;
the Tony frames are cropped to the picture (the clip is letterboxed), lightly denoised and sharpened (the source is soft). Recipe: `design/mockups/extract_seq.py`
(git-ignored, Shivraj's copy; runs ffmpeg). `hero-jericho-*.webp` and `doomsday-armsspread-*.webp` are no longer
loaded by the page.

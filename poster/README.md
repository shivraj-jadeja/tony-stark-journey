# Poster: Tony Stark's Journey

The class poster for the poster session (25 x 30 in, portrait). It is built as one HTML page, so it uses the same
fonts, colors and chart captures as the website.

## Files

| Path | What it is |
|---|---|
| `index.html` | The poster. All text and layout live here. |
| `poster.css` | Shared styles: colors, fonts, hologram screens, tags, story strip, print size. |
| `threads.js` | Draws the glowing thread ribbons (reactor to loom, loom to Doom) on a canvas. |
| `img/` | Chart screenshots taken from the live site (`chart-*.png`), the Iron Man still, the Doom still, and `qr-site.svg` (QR to https://shivraj-jadeja.github.io/tony-stark-journey/). |
| `export/` | Ready files: `tony-stark-journey-poster.png` (3750 x 4500, 150 dpi), `.pdf` (25 x 30 in), `.pptx` (editable). |

## Edit the HTML version

1. Open the repo in VS Code and start Live Server.
2. Open `poster/index.html`. The page is 2500 x 3000 px: **100 px = 1 inch** on the printed poster.
3. Everything is absolutely positioned. To move a block, change its `left` / `top` in `index.html`.
   Image positions (Iron Man, loom, Doom) and the thread paths are set in the `<script>` at the bottom.

## Edit the PowerPoint version

`export/tony-stark-journey-poster.pptx` is one 25 x 30 in slide:

- The artwork (photos, charts, threads, hologram screens, story-strip line) is **one locked background image**.
- All text, the hologram tag panels and the two action tags are **native, editable PowerPoint objects** on top.
- Install the three free Google fonts first, or PowerPoint will substitute others and text will shift:
  [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch), [Barlow](https://fonts.google.com/specimen/Barlow),
  [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono).
- The PPTX is a snapshot. Changes made in PowerPoint do not flow back into the HTML, so agree as a team which version is
  the master before editing both.

## Export PNG and PDF from the HTML

Serve the repo root (Live Server, or `python -m http.server 5517` in the repo root), then run in Git Bash:

```bash
C="/c/Program Files/Google/Chrome/Application/chrome.exe"
U=http://127.0.0.1:5517/poster/index.html
"$C" --headless=new --hide-scrollbars --force-device-scale-factor=1.5 --window-size=2500,3000 --virtual-time-budget=10000 --screenshot="$(cygpath -w "$PWD/poster/export/tony-stark-journey-poster.png")" $U
"$C" --headless=new --no-pdf-header-footer --virtual-time-budget=10000 --print-to-pdf="$(cygpath -w "$PWD/poster/export/tony-stark-journey-poster.pdf")" $U
```

Adjust the Live Server port in `U` if you use Live Server (it is usually 5500). The PDF comes out at exactly
25 x 30 in (`poster.css` has the print rules). The PNG is 150 dpi.

Current headless Chrome counts its window frame inside `--window-size`, so the PNG command above can come out with
the bottom ~100 px cut off and filled black. Check the bottom edge. If it is cut, take the PNG with Puppeteer instead
(viewport 2500 x 3000, `deviceScaleFactor: 1.5`, screenshot clipped to 2500 x 3000), which is how the Nov 30 export was made.

## Before printing

- The Iron Man image (`img/ironman-expo.jpg`) is only 640 x 358 px, a frame from a fan comparison edit. It will look
  soft at 25 in. Replace it with a high-resolution still of the same Stark Expo arms-spread shot and keep the file name.
- The chart screenshots show the site as of Nov 30, 2026 (comics with the sales line, and voice with Endgame selected, were retaken then). If a view changes, retake its screenshot on a black page
  background and replace the file in `img/`.
- Stills are © Marvel Studios, used only for this non-commercial class project (see `assets/img/CREDITS.md`).

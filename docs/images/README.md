# Demo images (for the README)

This folder holds the demo images shown in the README.

## Files

| File | Contents |
| --- | --- |
| `showcase-classic-16.png` | A showcase screen (theme `classic-16`, 1280px wide) |
| `showcase-midnight-16.png` | A showcase screen (theme `midnight-16`, 1280px wide) |
| `theme-switch.gif` | The same screen switching themes (`classic-16` → `mono-4` → `midnight-16` → `azure-16`, about 0.9 seconds each) |
| `sprite-icon.gif` | The standard `SpriteIcon` glyphs animating with a bob and a blink |
| `sprite-lineup.png` | For the top of the README. A transparent PNG (1780×160) with ten standard glyphs in a single row (cap-boy, hero-boy, mage, knight, slime, dragon, ghost, cat, dog, robot) |

## Relationship to the npm package

The images are not included in the npm package (`files` in `package.json` stays `["dist"]`). When the README references an image, it uses an absolute URL to the raw file in the public repository so that it displays on the package page at npmjs.com (relative paths do not display on the npm side).

## How to recreate them

Capture the showcase with a headless browser (Playwright's Chromium), and build the GIFs from the frame images with ffmpeg.

1. Prepare the showcase. After `npm install`, run `npm run build` to generate `dist/styles.css` and `demo/dist/showcase.js`, which makes `demo/showcase.html` viewable. Serve the repository root with a static file server (for example, `python3 -m http.server`) and open `demo/showcase.html` in your browser.
2. Still images: capture the top of the page at a viewport width of 1280px. For other themes, switch with the theme buttons at the top of the page and then capture.
3. Theme-switch GIF: switch with the theme buttons through `classic-16` → `mono-4` → `midnight-16` → `azure-16`, capture the top of the page in each state, shrink to 1000px wide, and join them at about 0.9-second intervals.
4. Sprite GIF: scroll to the `SpriteIcon` cell and capture the top 330px of the cell, 14 frames at 150ms intervals, then join them. The control bar at the top of the page is sticky, so scroll until the cell sits below the bar before capturing (so the bar does not appear in the shots).
5. Assembling the GIFs (ffmpeg's palette generation keeps the file size down):

```sh
# Sprite (from the frame images sprite-%02d.png)
ffmpeg -framerate 6.67 -i sprite-%02d.png -vf "split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" sprite-icon.gif

# Theme switch (from the frame images theme-%d.png)
ffmpeg -framerate 1.111 -i theme-%d.png -vf "scale=1000:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" theme-switch.gif
```

6. Single-row sprite PNG: regenerate with `node docs/images/generate-sprite-lineup.mjs` (requires `npm install`). It draws directly from the glyph data (`src/components/sprite-glyphs.ts`), uses the resolved colors of the default theme `classic-16`, and has a transparent background. The ten glyphs, the scale, and the spacing are adjusted with constants in the script.

As a guideline, keep each GIF to a few MB or less. When capturing, capture only the page content, without the browser chrome, so that no internal information (internal URLs, host names, etc.) appears in the images.

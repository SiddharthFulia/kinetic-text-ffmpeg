# Browser preview

A Vite-served `<canvas>` page that plays back a KineticSpec live, using the
same easing functions as the ffmpeg pipeline.

```bash
npm run preview
```

Then open the URL Vite prints (default: http://localhost:5173).

## What it does

- Renders each overlay frame-by-frame at ~60 fps using the JS curves in
  `src/easings.ts`.
- Resolves `'50%'` positions identically to ffmpeg (text-centred).
- Honours `from.x`, `from.y`, `from.opacity`, `stroke`, `shadow`, `box`.
- Has a textarea on the right; edit JSON live and the canvas updates.
- Has a play/pause/scrub timeline so you can step to any moment.

## What it doesn't do (yet)

- Font rendering uses the browser's font stack rather than the bundled
  `.ttf`. If you embed a custom font in CSS with `@font-face` the canvas
  will pick it up, but spacing won't be byte-identical to drawtext.
- No `beat` flash visualisation yet — pulses are computed by ffmpeg only.
- Doesn't decode an actual input video; the canvas background is a
  diagnostic grid.

## How motion stays in sync with ffmpeg

`drawOverlay()` in `src/preview/main.ts` mirrors the same math used by
`buildDrawtext()` in `src/drawtext.ts`:

```
progress  = clamp01((now - t) / (animateUntil - t))
eased     = applyEase(ease, progress)
x         = restX + offsetX * (1 - eased)     // identical to ffmpeg x expr
y         = restY + offsetY * (1 - eased)
alpha     = fromAlpha + (alpha - fromAlpha) * eased
```

Because `applyEase` is the same function on both sides, the timing of every
overlay is exact. Visual pixel diff is small (font + sub-pixel rasterisation
only).

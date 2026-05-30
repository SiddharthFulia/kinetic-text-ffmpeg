# kinetic-text-ffmpeg

Kinetic typography overlays for video, rendered by ffmpeg.

Define text in a small JSON schema, get a `-filter_complex` chain back that
ffmpeg can burn into any input clip. No After Effects, no JS canvas video
encoder, no per-frame Python — just a single ffmpeg pass that already knows
how to animate `drawtext` filters with expression-based positions and the
`enable=` predicate.

```
[overlay.json]  ─►  compile()  ─►  filter_complex  ─►  ffmpeg  ─►  out.mp4
```

> _Screenshot placeholder — drop `docs/preview.gif` here after `examples/render.sh`._

---

## Install

```bash
npm install kinetic-text-ffmpeg
# or use it as a CLI
npm install -g kinetic-text-ffmpeg
```

ffmpeg must be on your PATH (any build, fontconfig not required).

---

## Schema (the short version)

```jsonc
{
  "width": 1920,
  "height": 1080,
  "fps": 30,
  "defaultFont": "Inter-Bold",
  "overlays": [
    {
      "t": 0.5,                              // appears at 0.5 s
      "until": 1.8,                          // disappears at 1.8 s
      "text": "HELLO",
      "x": "50%", "y": "60%",
      "from": { "y": "-20%", "opacity": 0 }, // slide down + fade in
      "ease": "out-back",
      "animateUntil": 1.0,
      "font": "Inter-Bold",
      "size": 84,
      "color": "#ff6b9d",
      "stroke": 4,
      "shadow": true
    }
  ]
}
```

Full reference: [`docs/SCHEMA.md`](docs/SCHEMA.md).

---

## Easings

| Curve              | Feel                                |
|--------------------|-------------------------------------|
| `linear`           | identity                            |
| `in-cubic`         | accelerates                         |
| `out-cubic`        | decelerates (the safe default)      |
| `in-out-cubic`     | smooth both ends                    |
| `in-back`          | small pullback before launch        |
| `out-back`         | overshoots target, settles back     |
| `in-out-back`      | pullback both ends                  |
| `in-elastic`       | springy windup                      |
| `out-elastic`      | springy landing                     |
| `in-out-elastic`   | full spring both ways               |
| `beat`             | discrete pulses on `beats[]` times  |

Curve previews and the JS/ffmpeg correspondence are in [`docs/EASINGS.md`](docs/EASINGS.md).

---

## CLI

```bash
# burn the overlay onto a clip
kinetic-text render --spec overlay.json --in clip.mp4 --out out.mp4

# just print the ffmpeg argv (good for piping into your own runner)
kinetic-text print  --spec overlay.json --in clip.mp4 --out out.mp4

# just print the filter_complex string
kinetic-text filter --spec overlay.json
```

---

## Node API

```ts
import { compile, render, detectBeats } from 'kinetic-text-ffmpeg';

const spec = {
  width: 1920, height: 1080,
  overlays: [
    { t: 0, until: 3, text: 'KINETIC', y: '45%',
      from: { y: '-20%', opacity: 0 }, ease: 'out-back',
      size: 120, color: '#ff6b9d' },
  ],
};

// 1. Just get the filter graph string
const fc = compile(spec);

// 2. Or have us spawn ffmpeg
await render(spec, { input: 'in.mp4', output: 'out.mp4' });
```

---

## Four examples

| File                                                  | What it shows                                  |
|-------------------------------------------------------|------------------------------------------------|
| [`examples/title-card.json`](examples/title-card.json)               | hero title + subtitle, `out-back` + `out-cubic` |
| [`examples/scrolling-lower-third.json`](examples/scrolling-lower-third.json) | name + role slide in from the left              |
| [`examples/lyric-track.json`](examples/lyric-track.json)             | five-line lyric karaoke track                  |
| [`examples/on-beat-pulse.json`](examples/on-beat-pulse.json)         | `ease: 'beat'` with explicit beat timestamps   |

Run them all:

```bash
npm run build
bash examples/render.sh
```

---

## Browser preview

```bash
npm run preview
```

A tiny Vite app that renders the same JSON live on a `<canvas>` using the
same easing math as the ffmpeg pipeline. Motion timing matches frame for
frame — see [`docs/BROWSER-PREVIEW.md`](docs/BROWSER-PREVIEW.md).

---

## Beat snapping

`detectBeats(samples, sampleRate)` returns onset timestamps you can drop
into `beats: [...]` of an overlay using `ease: 'beat'`. The detector is
intentionally cheap — windowed RMS energy + rolling-mean peak picking — but
it nails kick drums in synthetic tests to within one hop (~12 ms).

For real-world audio, decode it through ffmpeg first:

```bash
ffmpeg -i song.mp3 -ac 1 -ar 22050 -f s16le -acodec pcm_s16le - | node analyse-beats.js
```

…and use `decodePcm16leMono(buffer)` to turn the bytes into a `Float32Array`.

---

## Why drawtext

A single `-filter_complex` pass is the cheapest way to bake text into a
video without spinning up a node renderer or off-loading frames to canvas.
ffmpeg's expression DSL is rich enough to express every easing curve in
this library as a closed-form `x=…` / `y=…` expression, so no per-frame
host-side work is needed.

Limitations: drawtext doesn't do per-glyph kerning animation, true 3D
transforms, or arbitrary masking. If you need those, this library is the
wrong tool — go to After Effects, Remotion, or motion-canvas.

---

## License

MIT (c) 2026 Siddharth Fulia. See [`LICENSE`](LICENSE).

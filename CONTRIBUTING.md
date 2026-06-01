# Contributing

Thanks for picking this up. The project is small and the code is meant to
be readable end-to-end in an hour.

## Setup

```bash
git clone https://github.com/SiddharthFulia/kinetic-text-ffmpeg
cd kinetic-text-ffmpeg
npm install
npm run build
npm test
```

You also need `ffmpeg` on PATH for the integration tests and the example
scripts.

## Project layout

```
src/
  index.ts          public entry; re-exports stable surface
  types.ts          KineticSpec / Overlay types
  easings.ts        JS + ffmpeg expression easings
  coords.ts         '50%' / '120px' / 'center' resolution
  drawtext.ts       single overlay → drawtext arg string
  compile.ts        spec → full filter_complex
  render.ts         spawns ffmpeg
  font.ts           cross-platform font file lookup
  audio_beat.ts     onset detection helper
  validate.ts       hand-rolled spec validation
  cli.ts            kinetic-text CLI
  preview/          Vite-served canvas preview
tests/
  *.test.ts         vitest unit tests; some snapshot
examples/           sample specs + render.sh demo
docs/               schema / easings / fonts / preview reference
```

## Adding an easing

1. Add the curve to `easeFns` (JS) **and** `easeExpr` (ffmpeg) in
   `src/easings.ts`. Make sure they produce the same value for a few
   sampled points.
2. Add the name to the `Easing` union in `src/types.ts` and the validator
   list in `src/validate.ts`.
3. Re-run `npm test`. The CSV snapshot in `easings.test.ts` will fail —
   accept the new row with `vitest -u` after eyeballing it.
4. Mention it in `docs/EASINGS.md`.

## Adding an overlay knob

1. Extend the `Overlay` type and the defaults in `compile.ts`.
2. Plumb it into `buildDrawtext()` — usually one more `parts.push(...)`.
3. Mirror the behaviour (or document the omission) in
   `src/preview/main.ts` so the canvas stays roughly in sync.
4. Update `docs/SCHEMA.md`.
5. Add a snapshot test in `tests/drawtext.test.ts` that exercises it.

## Style

- TypeScript strict mode is on. No `any` unless escaping into ffmpeg expression land.
- Comments should explain *why* not *what*. The "what" is the function name.
- No new runtime deps. Dev deps are fine if you make a strong case.

## Releasing

`npm version <patch|minor|major>` bumps + tags, then push tags. CI runs
tests but does not publish — `npm publish` is manual for now.

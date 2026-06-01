# Easings

Each easing curve is implemented twice — once in pure JavaScript (used by
the browser preview and unit tests) and once as an ffmpeg expression (used
by drawtext). The two are pinned together by `tests/easings.test.ts` which
snapshots an 11-sample CSV.

## Curve catalogue

```
linear           ▁▂▃▄▅▆▇█        identity, no acceleration
in-cubic         ▁▁▁▂▃▄▆█        slow start, fast end
out-cubic        ▆██████▇▆       fast start, slow end
in-out-cubic     ▁▂▃▅▇▇▆▃▁       slow start AND end
in-back          ▁▂▁▁▂▃▅▇█       slight pullback then forward
out-back         ▂▆██▇▇▇█        overshoots past target then settles
in-out-back      ▁▂▁▂▅█▇█▇▇      pullback both ends
in-elastic       ▁▁▂▁▂▁▂▁▆█      springy windup before launch
out-elastic      ▇██▆▇▇█████     bounces around target on landing
in-out-elastic   ▁▂▁▂▅▇▇████     full spring both ways
beat             ◦◦◦█◦◦█◦        discrete impulses at beat times
```

(The block-character preview is rough — render the demo to see the real curve.)

## Picking an easing

| Use case                          | Suggestion         |
|-----------------------------------|--------------------|
| Lyric line snap                   | `out-cubic`        |
| Hero title pop                    | `out-back`         |
| Lower-third slide                 | `out-cubic`        |
| On-beat title hit                 | `beat` + `beats[]` |
| Dramatic logo reveal              | `out-elastic`      |
| Subtle fade                       | `linear` + `from.opacity: 0` |

## Custom easings

Not exposed yet. Open a PR adding the curve to both
`easeFns` (JS) and `easeExpr` (ffmpeg) in `src/easings.ts`, then re-run
`npm test` — the CSV snapshot will fail and prompt you to accept the new
row.

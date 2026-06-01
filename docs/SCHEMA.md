# KineticSpec schema

A `KineticSpec` is the JSON document fed to the compiler. It describes the
output video dimensions plus an ordered list of text overlays.

```ts
{
  width:  number,            // output width  (used to resolve '%' x positions)
  height: number,            // output height (used to resolve '%' y positions)
  fps?:   number,            // informational; ffmpeg picks fps from the input

  defaultFont?:  string,     // applied when an overlay omits `font`
  defaultSize?:  number,     // applied when an overlay omits `size`
  defaultColor?: string,     // applied when an overlay omits `color`

  overlays: Overlay[]
}
```

## Overlay

```ts
{
  t:       number,           // seconds — when the overlay appears
  until:   number,           // seconds — when it disappears

  text:    string,           // the text to render (escaped automatically)

  x?:      '50%' | '120' | '120px' | 'center' | '@w-tw-20' | number,
  y?:      '50%' | '60%'  | 'center' | '@h-th-20' | number,

  from?:   { x?, y?, opacity?, scale? },   // initial offset for entry anim
  animateUntil?: number,     // seconds — entry anim ends here (default: t + 0.35)
  ease?:   Easing,           // 'linear' | 'in-cubic' | ... | 'beat'

  font?:        string,      // basename or absolute path
  size?:        number,      // default 48
  color?:       string,      // any ffmpeg-accepted colour
  stroke?:      number,      // outline width in px, 0 disables
  strokeColor?: string,      // default 'black'
  shadow?:      boolean,
  shadowColor?: string,      // default 'black@0.6'
  shadowX?:     number,      // default 2
  shadowY?:     number,      // default 2
  box?:         boolean,     // background box behind text
  boxColor?:    string,      // default 'black@0.5'
  boxBorderW?:  number,      // box padding in px, default 8
  opacity?:     number,      // 0..1
  beats?:       number[]     // only used when ease === 'beat'
}
```

### Position formats

| Form         | Meaning                                                |
|--------------|--------------------------------------------------------|
| `120`        | absolute pixel position                                |
| `'120px'`    | same as above, string form                             |
| `'50%'`      | percentage of `width` (for `x`) or `height` (for `y`); the text is centred on this point |
| `'center'`   | shorthand for ffmpeg's `(w-text_w)/2` / `(h-text_h)/2` |
| `'@...'`     | raw ffmpeg expression — the `@` is stripped           |

### `from` block

Anything you put in `from` defines the *start* of the entry animation. The
overlay eases from `from.*` towards its resting `(x, y, opacity)` over the
interval `[t, animateUntil]`.

```jsonc
// Slide in from the left
{ "from": { "x": "-100%" }, "ease": "out-back" }

// Fade in
{ "from": { "opacity": 0 }, "ease": "out-cubic" }

// Pop down from above
{ "from": { "y": "-20%", "opacity": 0 }, "ease": "out-back" }
```

### Validation

`validateSpec(...)` throws a `KineticValidationError` with a list of
problems. All numbers must be finite, `until > t`, `text` non-empty.

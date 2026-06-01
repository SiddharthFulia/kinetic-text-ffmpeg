# Fonts

ffmpeg's drawtext filter takes a **file path**, not a font name. Most
prebuilt ffmpeg binaries (the static builds from gyan.dev, evermeet,
johnvansickle, BtbN) are compiled *without* fontconfig, so even passing
`font="Inter"` does nothing — only `fontfile=` is honoured.

## How kinetic-text-ffmpeg resolves fonts

`src/font.ts` walks a small list of OS-specific font directories and tries
to find your requested font:

| OS       | Searched dirs                                                   |
|----------|------------------------------------------------------------------|
| Windows  | `%WINDIR%\Fonts`, `%LOCALAPPDATA%\Microsoft\Windows\Fonts`       |
| macOS    | `/System/Library/Fonts`, `/Library/Fonts`, `~/Library/Fonts`     |
| Linux    | `/usr/share/fonts`, `/usr/local/share/fonts`, `~/.fonts`, `~/.local/share/fonts` |

Resolution rules, in order:

1. Absolute path → used as-is if the file exists.
2. Exact basename match (`Inter-Bold.ttf`).
3. Case-insensitive basename match.
4. Stem match (`Inter-Bold` matches `Inter-Bold.ttf`/`.otf`).
5. Platform fallback:
   - Windows → `C:\Windows\Fonts\arial.ttf`
   - macOS   → `/System/Library/Fonts/Helvetica.ttc`
   - Linux   → `/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf`

Passing `{ strict: true }` to `resolveFont` makes step 5 throw instead.

## Windows path escaping

The compiler runs every fontfile path through `escapeFontPath` which:

- Converts `\` to `/`
- Escapes `:` (drive separator) as `\:` so the filtergraph parser doesn't
  treat it as an argument separator.

This is also why dropping a font into `C:\Users\you\AppData\...` Just
Works — you don't need to manually escape anything in your spec.

## Bundling your own font

Put a `.ttf` next to your script and pass the absolute path:

```jsonc
{ "font": "/Users/you/projects/cool-vid/assets/Inter-Bold.ttf" }
```

…or use a stem name and let `font.ts` find it in your OS font dir.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const FONT_EXTS = ['.ttf', '.otf', '.ttc', '.TTF', '.OTF', '.TTC'];

function platformFontDirs(): string[] {
  switch (process.platform) {
    case 'win32':
      return [
        path.join(process.env.WINDIR ?? 'C:\\Windows', 'Fonts'),
        path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts'),
      ];
    case 'darwin':
      return [
        '/System/Library/Fonts',
        '/Library/Fonts',
        path.join(os.homedir(), 'Library', 'Fonts'),
      ];
    default:
      return [
        '/usr/share/fonts',
        '/usr/local/share/fonts',
        path.join(os.homedir(), '.fonts'),
        path.join(os.homedir(), '.local', 'share', 'fonts'),
      ];
  }
}

function defaultFallback(): string {
  switch (process.platform) {
    case 'win32':
      return 'C:\\Windows\\Fonts\\arial.ttf';
    case 'darwin':
      return '/System/Library/Fonts/Helvetica.ttc';
    default:
      return '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
  }
}

function walk(dir: string, depth = 4): string[] {
  if (depth <= 0) return [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full, depth - 1));
    else if (e.isFile()) out.push(full);
  }
  return out;
}

let _fontCache: string[] | null = null;
function listFonts(): string[] {
  if (_fontCache) return _fontCache;
  const out: string[] = [];
  for (const dir of platformFontDirs()) out.push(...walk(dir));
  _fontCache = out.filter((p) => FONT_EXTS.some((ext) => p.endsWith(ext)));
  return _fontCache;
}

export interface ResolveFontOptions {
  strict?: boolean;
}

/** Resolve a font name to an absolute file path. Falls back to OS default. */
export function resolveFont(
  requested: string | undefined,
  opts: ResolveFontOptions = {},
): string {
  if (!requested) return defaultFallback();

  if (path.isAbsolute(requested) && fs.existsSync(requested)) {
    return requested;
  }

  const all = listFonts();
  const wantLower = requested.toLowerCase();

  const exact = all.find((p) => path.basename(p) === requested);
  if (exact) return exact;

  const ci = all.find((p) => path.basename(p).toLowerCase() === wantLower);
  if (ci) return ci;

  // Stem match: "Inter-Bold" matches Inter-Bold.ttf or Inter-Bold.otf.
  const stemHit = all.find((p) => {
    const base = path.basename(p);
    const stem = base.slice(0, base.lastIndexOf('.'));
    return stem.toLowerCase() === wantLower;
  });
  if (stemHit) return stemHit;

  if (opts.strict) {
    throw new Error(
      `Could not resolve font "${requested}". Searched: ${platformFontDirs().join(', ')}`,
    );
  }
  return defaultFallback();
}

export function _resetFontCacheForTests(): void {
  _fontCache = null;
}

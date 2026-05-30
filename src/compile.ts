import type { KineticSpec, Overlay, ResolvedOverlay } from './types.js';
import { buildDrawtext } from './drawtext.js';
import { resolveFont } from './font.js';
import { validateSpec } from './validate.js';

export interface CompileOptions {
  inLabel?: string;
  outLabel?: string;
  fontPath?: string;
}

const DEFAULT_OVERLAY: Required<Omit<Overlay, 'from' | 'beats' | 'animateUntil'>> = {
  t: 0,
  until: 0,
  text: '',
  x: '50%',
  y: '50%',
  ease: 'out-cubic',
  font: '',
  size: 48,
  color: 'white',
  stroke: 0,
  strokeColor: 'black',
  shadow: false,
  shadowColor: 'black@0.6',
  shadowX: 2,
  shadowY: 2,
  box: false,
  boxColor: 'black@0.5',
  boxBorderW: 8,
  opacity: 1,
};

/** Merge an overlay with spec-level defaults into a fully-resolved record. */
export function resolveOverlay(o: Overlay, spec: KineticSpec): ResolvedOverlay {
  const merged: ResolvedOverlay = {
    ...DEFAULT_OVERLAY,
    ...o,
    font: o.font ?? spec.defaultFont ?? '',
    size: o.size ?? spec.defaultSize ?? DEFAULT_OVERLAY.size,
    color: o.color ?? spec.defaultColor ?? DEFAULT_OVERLAY.color,
    animateUntil: o.animateUntil ?? o.t + 0.35,
    from: o.from,
    beats: o.beats,
  };
  return merged;
}

/** Build the filter_complex string for a spec. Does not include the flag itself. */
export function compile(spec: KineticSpec, opts: CompileOptions = {}): string {
  validateSpec(spec);
  const inLabel = opts.inLabel ?? '[0:v]';
  const outLabel = opts.outLabel ?? '[v]';

  if (spec.overlays.length === 0) {
    return `${inLabel}null${outLabel}`;
  }

  const ctx = { width: spec.width, height: spec.height };

  const filters = spec.overlays.map((o) => {
    const resolved = resolveOverlay(o, spec);
    const fontFile = opts.fontPath ?? resolveFont(resolved.font || spec.defaultFont);
    return 'drawtext=' + buildDrawtext(resolved, { ctx, fontFile });
  });

  return `${inLabel}${filters.join(',')}${outLabel}`;
}

/** Compile and return an argv slice the caller can spread between `-i` and output. */
export function compileArgs(spec: KineticSpec, opts: CompileOptions = {}): string[] {
  const fc = compile(spec, opts);
  return ['-filter_complex', fc, '-map', opts.outLabel ?? '[v]', '-map', '0:a?'];
}

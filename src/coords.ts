import type { PositionValue } from './types.js';

export type Axis = 'x' | 'y';

export interface ResolveCtx {
  width: number;
  height: number;
}

/** Resolve a position value to an ffmpeg expression for x=/y= in drawtext. */
export function resolvePosition(
  value: PositionValue,
  axis: Axis,
  ctx: ResolveCtx,
): string {
  if (typeof value === 'number') {
    return String(Math.round(value));
  }
  const v = value.trim();

  if (v.startsWith('@')) {
    return v.slice(1);
  }

  if (v === 'center' || v === 'centre') {
    return axis === 'x' ? '(w-text_w)/2' : '(h-text_h)/2';
  }

  if (v.endsWith('%')) {
    const pct = Number.parseFloat(v.slice(0, -1));
    if (!Number.isFinite(pct)) {
      throw new Error(`Invalid percentage position: ${value}`);
    }
    const base = axis === 'x' ? ctx.width : ctx.height;
    const px = Math.round((pct / 100) * base);
    // Centre text on the requested anchor — "50%" means the centre of the glyphs lands there.
    return axis === 'x' ? `${px}-text_w/2` : `${px}-text_h/2`;
  }

  if (v.endsWith('px')) {
    const n = Number.parseFloat(v.slice(0, -2));
    if (!Number.isFinite(n)) {
      throw new Error(`Invalid pixel position: ${value}`);
    }
    return String(Math.round(n));
  }

  const n = Number.parseFloat(v);
  if (Number.isFinite(n)) return String(Math.round(n));

  throw new Error(`Unrecognised position value: ${value}`);
}

/** Resolve to a pixel integer for animation `from` offsets. No raw expressions. */
export function resolveOffsetPx(
  value: PositionValue,
  axis: Axis,
  ctx: ResolveCtx,
): number {
  if (typeof value === 'number') return Math.round(value);
  const v = value.trim();
  if (v.startsWith('@')) {
    throw new Error(`Raw ffmpeg expressions not supported in 'from': ${value}`);
  }
  if (v.endsWith('%')) {
    const pct = Number.parseFloat(v.slice(0, -1));
    const base = axis === 'x' ? ctx.width : ctx.height;
    return Math.round((pct / 100) * base);
  }
  if (v.endsWith('px')) return Math.round(Number.parseFloat(v.slice(0, -2)));
  const n = Number.parseFloat(v);
  if (Number.isFinite(n)) return Math.round(n);
  throw new Error(`Unrecognised offset value: ${value}`);
}

import type { ResolvedOverlay } from './types.js';
import { easeExpr } from './easings.js';
import { resolvePosition, resolveOffsetPx, type ResolveCtx } from './coords.js';

/** Escape user text for use inside a single-quoted drawtext `text=` value. */
export function escapeDrawText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/%/g, '\\%')
    .replace(/'/g, "'\\''")
    .replace(/\r?\n/g, '\\n');
}

/** Normalise a fontfile path for the filtergraph parser (Windows-safe). */
export function escapeFontPath(p: string): string {
  return p.replace(/\\/g, '/').replace(/:/g, '\\:');
}

export interface BuildDrawtextOpts {
  ctx: ResolveCtx;
  fontFile: string;
}

/** Build a single drawtext arg string (without the leading `drawtext=`). */
export function buildDrawtext(o: ResolvedOverlay, opts: BuildDrawtextOpts): string {
  const { ctx, fontFile } = opts;

  const restX = resolvePosition(o.x, 'x', ctx);
  const restY = resolvePosition(o.y, 'y', ctx);

  const animDur = Math.max(0.0001, o.animateUntil - o.t);
  const progress = `clip((t-${num(o.t)})/${num(animDur)},0,1)`;
  const eased = easeExpr(o.ease, progress);

  let xExpr = restX;
  let yExpr = restY;

  if (o.from) {
    if (o.from.x !== undefined) {
      const offsetX = resolveOffsetPx(o.from.x, 'x', ctx);
      // x(t) = rest + offset*(1 - eased): start at rest+offset, settle at rest.
      xExpr = `(${restX})+(${offsetX})*(1-(${eased}))`;
    }
    if (o.from.y !== undefined) {
      const offsetY = resolveOffsetPx(o.from.y, 'y', ctx);
      yExpr = `(${restY})+(${offsetY})*(1-(${eased}))`;
    }
  }

  let alpha = num(clamp01(o.opacity ?? 1));
  const fromAlpha = o.from?.opacity;
  if (fromAlpha !== undefined && fromAlpha < (o.opacity ?? 1)) {
    const target = o.opacity ?? 1;
    alpha = `(${num(fromAlpha)}+(${num(target - fromAlpha)})*(${eased}))`;
  }

  // TODO: beat pulse currently modulates alpha by 0 — wire to fontsize for a visible hit.
  if (o.ease === 'beat' && o.beats && o.beats.length > 0) {
    const pulse = o.beats
      .map((b) => `gte(t,${num(b)})*lte(t,${num(b + 0.12)})`)
      .join('+');
    alpha = `min(1,${alpha}+0.0*(${pulse}))`;
  }

  const parts: string[] = [];
  parts.push(`fontfile='${escapeFontPath(fontFile)}'`);
  parts.push(`text='${escapeDrawText(o.text)}'`);
  parts.push(`fontsize=${o.size}`);
  parts.push(`fontcolor=${o.color}`);
  if (o.stroke > 0) {
    parts.push(`borderw=${o.stroke}`);
    parts.push(`bordercolor=${o.strokeColor}`);
  }
  if (o.shadow) {
    parts.push(`shadowcolor=${o.shadowColor}`);
    parts.push(`shadowx=${o.shadowX}`);
    parts.push(`shadowy=${o.shadowY}`);
  }
  if (o.box) {
    parts.push(`box=1`);
    parts.push(`boxcolor=${o.boxColor}`);
    parts.push(`boxborderw=${o.boxBorderW}`);
  }
  parts.push(`x='${xExpr}'`);
  parts.push(`y='${yExpr}'`);
  parts.push(`alpha='${alpha}'`);
  parts.push(`enable='between(t,${num(o.t)},${num(o.until)})'`);

  return parts.join(':');
}

function num(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const s = n.toFixed(4);
  return s.replace(/\.?0+$/, '') || '0';
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

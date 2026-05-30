import type { KineticSpec, Overlay, Easing } from './types.js';

const EASINGS: Easing[] = [
  'linear',
  'in-cubic',
  'out-cubic',
  'in-out-cubic',
  'in-back',
  'out-back',
  'in-out-back',
  'in-elastic',
  'out-elastic',
  'in-out-elastic',
  'beat',
];

export class KineticValidationError extends Error {
  errors: string[];
  constructor(errors: string[]) {
    super(`KineticSpec invalid:\n  - ${errors.join('\n  - ')}`);
    this.errors = errors;
    this.name = 'KineticValidationError';
  }
}

/** Validate a runtime value as a KineticSpec. Throws KineticValidationError. */
export function validateSpec(spec: unknown): asserts spec is KineticSpec {
  const errs: string[] = [];
  if (!spec || typeof spec !== 'object') {
    throw new KineticValidationError(['spec must be an object']);
  }
  const s = spec as Record<string, unknown>;
  if (typeof s.width !== 'number' || s.width <= 0) {
    errs.push('width must be a positive number');
  }
  if (typeof s.height !== 'number' || s.height <= 0) {
    errs.push('height must be a positive number');
  }
  if (!Array.isArray(s.overlays)) {
    errs.push('overlays must be an array');
  } else {
    s.overlays.forEach((o, i) => validateOverlay(o, i, errs));
  }
  if (s.fps !== undefined && (typeof s.fps !== 'number' || s.fps <= 0)) {
    errs.push('fps must be a positive number if set');
  }
  if (errs.length > 0) throw new KineticValidationError(errs);
}

function validateOverlay(o: unknown, i: number, errs: string[]): void {
  const tag = `overlays[${i}]`;
  if (!o || typeof o !== 'object') {
    errs.push(`${tag} must be an object`);
    return;
  }
  const ov = o as Partial<Overlay>;
  if (typeof ov.t !== 'number' || ov.t < 0) errs.push(`${tag}.t must be >= 0`);
  if (typeof ov.until !== 'number' || ov.until <= (ov.t ?? -1)) {
    errs.push(`${tag}.until must be > t`);
  }
  if (typeof ov.text !== 'string' || ov.text.length === 0) {
    errs.push(`${tag}.text must be a non-empty string`);
  }
  if (ov.ease !== undefined && !EASINGS.includes(ov.ease)) {
    errs.push(`${tag}.ease must be one of ${EASINGS.join(', ')}`);
  }
  if (ov.size !== undefined && (typeof ov.size !== 'number' || ov.size <= 0)) {
    errs.push(`${tag}.size must be a positive number`);
  }
  if (ov.stroke !== undefined && (typeof ov.stroke !== 'number' || ov.stroke < 0)) {
    errs.push(`${tag}.stroke must be >= 0`);
  }
  if (ov.opacity !== undefined) {
    if (typeof ov.opacity !== 'number' || ov.opacity < 0 || ov.opacity > 1) {
      errs.push(`${tag}.opacity must be in [0,1]`);
    }
  }
  if (ov.beats !== undefined) {
    if (!Array.isArray(ov.beats) || ov.beats.some((b) => typeof b !== 'number')) {
      errs.push(`${tag}.beats must be an array of numbers`);
    }
  }
}

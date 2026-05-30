export { compile, compileArgs, resolveOverlay } from './compile.js';
export { render, buildFfmpegArgs } from './render.js';
export { applyEase, easeFns, easeExpr, sampleEase } from './easings.js';
export { detectBeats, decodePcm16leMono } from './audio_beat.js';
export { escapeDrawText, buildDrawtext } from './drawtext.js';
export { resolvePosition, resolveOffsetPx } from './coords.js';
export { resolveFont } from './font.js';
export { validateSpec, KineticValidationError } from './validate.js';
export type {
  KineticSpec,
  Overlay,
  Easing,
  PositionValue,
  AnimationFrom,
  ResolvedOverlay,
} from './types.js';

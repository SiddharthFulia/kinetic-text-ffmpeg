import type { Easing } from './types.js';

const BACK_S = 1.70158;
const BACK_S2 = 1.70158 * 1.525;

export const easeFns: Record<Easing, (t: number) => number> = {
  linear: (t) => t,

  'in-cubic': (t) => t * t * t,
  'out-cubic': (t) => {
    const u = 1 - t;
    return 1 - u * u * u;
  },
  'in-out-cubic': (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,

  'in-back': (t) => (BACK_S + 1) * t * t * t - BACK_S * t * t,
  'out-back': (t) => {
    const u = t - 1;
    return 1 + (BACK_S + 1) * u * u * u + BACK_S * u * u;
  },
  'in-out-back': (t) =>
    t < 0.5
      ? (Math.pow(2 * t, 2) * ((BACK_S2 + 1) * 2 * t - BACK_S2)) / 2
      : (Math.pow(2 * t - 2, 2) * ((BACK_S2 + 1) * (t * 2 - 2) + BACK_S2) + 2) / 2,

  'in-elastic': (t) => {
    if (t === 0) return 0;
    if (t === 1) return 1;
    const c4 = (2 * Math.PI) / 3;
    return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4);
  },
  'out-elastic': (t) => {
    if (t === 0) return 0;
    if (t === 1) return 1;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  'in-out-elastic': (t) => {
    if (t === 0) return 0;
    if (t === 1) return 1;
    const c5 = (2 * Math.PI) / 4.5;
    return t < 0.5
      ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * c5)) / 2
      : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * c5)) / 2 + 1;
  },

  beat: (t) => (t < 0.05 || t > 0.95 ? 0 : 1),
};

/** Apply an easing curve to t in [0,1]. Unknown names fall back to linear. */
export function applyEase(name: Easing, t: number): number {
  const fn = easeFns[name] ?? easeFns.linear;
  return fn(clamp01(t));
}

function clamp01(v: number): number {
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

/** Emit an ffmpeg expression for `name` given `p`, an expression in [0,1]. */
export function easeExpr(name: Easing, p: string): string {
  switch (name) {
    case 'linear':
      return `(${p})`;
    case 'in-cubic':
      return `(${p}*${p}*${p})`;
    case 'out-cubic':
      return `(1-(1-${p})*(1-${p})*(1-${p}))`;
    case 'in-out-cubic':
      return `if(lt(${p},0.5),4*${p}*${p}*${p},1-pow(-2*${p}+2,3)/2)`;
    case 'in-back':
      return `((${BACK_S}+1)*${p}*${p}*${p}-${BACK_S}*${p}*${p})`;
    case 'out-back':
      return `(1+(${BACK_S}+1)*(${p}-1)*(${p}-1)*(${p}-1)+${BACK_S}*(${p}-1)*(${p}-1))`;
    case 'in-out-back':
      return (
        `if(lt(${p},0.5),` +
        `(pow(2*${p},2)*((${BACK_S2}+1)*2*${p}-${BACK_S2}))/2,` +
        `(pow(2*${p}-2,2)*((${BACK_S2}+1)*(${p}*2-2)+${BACK_S2})+2)/2)`
      );
    case 'in-elastic':
      return `(-pow(2,10*${p}-10)*sin((${p}*10-10.75)*(2*PI/3)))`;
    case 'out-elastic':
      return `(pow(2,-10*${p})*sin((${p}*10-0.75)*(2*PI/3))+1)`;
    case 'in-out-elastic':
      return (
        `if(lt(${p},0.5),` +
        `(-(pow(2,20*${p}-10)*sin((20*${p}-11.125)*(2*PI/4.5))))/2,` +
        `(pow(2,-20*${p}+10)*sin((20*${p}-11.125)*(2*PI/4.5)))/2+1)`
      );
    case 'beat':
      return `if(lt(${p},0.05)+gt(${p},0.95),0,1)`;
    default:
      return `(${p})`;
  }
}

/** Sample an easing curve at N equally-spaced points for snapshots/docs. */
export function sampleEase(name: Easing, samples = 21): number[] {
  const out: number[] = [];
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    out.push(applyEase(name, t));
  }
  return out;
}

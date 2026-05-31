import { describe, expect, it } from 'vitest';
import { applyEase, easeFns, easeExpr, sampleEase } from '../src/easings';
import type { Easing } from '../src/types';

const ALL: Easing[] = [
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
];

describe('easings', () => {
  it('every named curve has a JS impl', () => {
    for (const name of ALL) expect(typeof easeFns[name]).toBe('function');
  });

  it('curves start at 0 and end at 1 (within tolerance)', () => {
    for (const name of ALL) {
      expect(applyEase(name, 0)).toBeCloseTo(0, 4);
      expect(applyEase(name, 1)).toBeCloseTo(1, 4);
    }
  });

  it('linear is the identity', () => {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      expect(applyEase('linear', t)).toBeCloseTo(t, 6);
    }
  });

  it('in-cubic and out-cubic are inverses around the midpoint', () => {
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      expect(applyEase('in-cubic', t) + applyEase('out-cubic', 1 - t)).toBeCloseTo(1, 6);
    }
  });

  it('back curves overshoot below 0 / above 1', () => {
    expect(applyEase('in-back', 0.3)).toBeLessThan(0);
    expect(applyEase('out-back', 0.7)).toBeGreaterThan(1);
  });

  it('CSV snapshot at 11 samples is stable', () => {
    const lines = ALL.map((name) => {
      const samples = sampleEase(name, 11).map((v) => v.toFixed(4)).join(',');
      return `${name},${samples}`;
    });
    expect(lines.join('\n')).toMatchInlineSnapshot(`
"linear,0.0000,0.1000,0.2000,0.3000,0.4000,0.5000,0.6000,0.7000,0.8000,0.9000,1.0000
in-cubic,0.0000,0.0010,0.0080,0.0270,0.0640,0.1250,0.2160,0.3430,0.5120,0.7290,1.0000
out-cubic,0.0000,0.2710,0.4880,0.6570,0.7840,0.8750,0.9360,0.9730,0.9920,0.9990,1.0000
in-out-cubic,0.0000,0.0040,0.0320,0.1080,0.2560,0.5000,0.7440,0.8920,0.9680,0.9960,1.0000
in-back,0.0000,-0.0143,-0.0465,-0.0802,-0.0994,-0.0877,-0.0290,0.0929,0.2942,0.5912,1.0000
out-back,0.0000,0.4088,0.7058,0.9071,1.0290,1.0877,1.0994,1.0802,1.0465,1.0143,1.0000
in-out-back,0.0000,-0.0375,-0.0926,-0.0788,0.0899,0.5000,0.9101,1.0788,1.0926,1.0375,1.0000
in-elastic,0.0000,0.0020,-0.0020,-0.0039,0.0156,-0.0156,-0.0312,0.1250,-0.1250,-0.2500,1.0000
out-elastic,0.0000,1.2500,1.1250,0.8750,1.0313,1.0156,0.9844,1.0039,1.0020,0.9980,1.0000
in-out-elastic,0.0000,0.0003,-0.0039,0.0239,-0.1175,0.5000,1.1175,0.9761,1.0039,0.9997,1.0000"
    `);
  });

  it('easeExpr returns a parseable-looking expression', () => {
    for (const name of ALL) {
      const e = easeExpr(name, 'P');
      expect(typeof e).toBe('string');
      expect(e.length).toBeGreaterThan(2);
    }
  });
});

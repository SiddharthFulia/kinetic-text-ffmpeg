import { describe, it, expect } from 'vitest';
import { compile, compileArgs } from '../src/compile';
import type { KineticSpec } from '../src/types';

const FONT = '/fonts/Inter-Bold.ttf';

describe('compile()', () => {
  it('emits a null filter for empty specs', () => {
    const spec: KineticSpec = { width: 1280, height: 720, overlays: [] };
    expect(compile(spec, { fontPath: FONT })).toBe('[0:v]null[v]');
  });

  it('snapshots a simple two-overlay chain', () => {
    const spec: KineticSpec = {
      width: 1280,
      height: 720,
      overlays: [
        {
          t: 0.2,
          until: 3,
          text: 'KINETIC',
          x: '50%',
          y: '45%',
          from: { y: '-20%', opacity: 0 },
          ease: 'out-back',
          size: 120,
          color: '#ff6b9d',
          stroke: 4,
        },
        {
          t: 0.6,
          until: 3,
          text: 'TYPOGRAPHY',
          x: '50%',
          y: '60%',
          from: { y: '20%', opacity: 0 },
          ease: 'out-cubic',
          size: 64,
        },
      ],
    };
    expect(compile(spec, { fontPath: FONT })).toMatchSnapshot();
  });

  it('throws on malformed specs', () => {
    expect(() => compile({ width: -1, height: 720, overlays: [] } as unknown as KineticSpec)).toThrow();
    expect(() =>
      compile({
        width: 100,
        height: 100,
        overlays: [{ t: 1, until: 0.5, text: 'oops' } as unknown as never],
      }),
    ).toThrow();
  });

  it('compileArgs produces an argv slice the caller can spread', () => {
    const spec: KineticSpec = {
      width: 100,
      height: 100,
      overlays: [{ t: 0, until: 1, text: 'A' }],
    };
    const argv = compileArgs(spec, { fontPath: FONT });
    expect(argv[0]).toBe('-filter_complex');
    expect(argv).toContain('-map');
    expect(argv).toContain('[v]');
  });
});

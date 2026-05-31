import { describe, it, expect } from 'vitest';
import { buildDrawtext, escapeDrawText, escapeFontPath } from '../src/drawtext';
import { resolveOverlay } from '../src/compile';
import type { KineticSpec } from '../src/types';

const baseSpec: KineticSpec = { width: 1280, height: 720, overlays: [] };

describe('escapeDrawText', () => {
  it('escapes the four characters drawtext cares about', () => {
    expect(escapeDrawText("can't: 100% \\ok")).toBe("can'\\''t\\: 100\\% \\\\ok");
  });
  it('turns newlines into literal \\n', () => {
    expect(escapeDrawText('line1\nline2')).toBe('line1\\nline2');
  });
});

describe('escapeFontPath', () => {
  it('normalises Windows paths', () => {
    expect(escapeFontPath('C:\\Windows\\Fonts\\arial.ttf'))
      .toBe('C\\:/Windows/Fonts/arial.ttf');
  });
});

describe('buildDrawtext snapshots', () => {
  it('basic centred overlay', () => {
    const resolved = resolveOverlay(
      { t: 0.5, until: 2, text: 'HELLO', x: '50%', y: '60%' },
      baseSpec,
    );
    const out = buildDrawtext(resolved, {
      ctx: { width: 1280, height: 720 },
      fontFile: '/fonts/Inter-Bold.ttf',
    });
    expect(out).toMatchInlineSnapshot(`"fontfile='/fonts/Inter-Bold.ttf':text='HELLO':fontsize=48:fontcolor=white:x='640-text_w/2':y='432-text_h/2':alpha='1':enable='between(t,0.5,2)'"`);
  });

  it('slide-in from top with stroke + shadow', () => {
    const resolved = resolveOverlay(
      {
        t: 0,
        until: 3,
        text: "Sid's intro",
        x: '50%',
        y: '50%',
        from: { y: '-30%', opacity: 0 },
        ease: 'out-back',
        size: 96,
        color: '#ff6b9d',
        stroke: 4,
        strokeColor: '#1a0410',
        shadow: true,
      },
      baseSpec,
    );
    const out = buildDrawtext(resolved, {
      ctx: { width: 1280, height: 720 },
      fontFile: '/fonts/Inter-Bold.ttf',
    });
    expect(out).toMatchSnapshot();
  });

  it('escapes colons and percent signs in text', () => {
    const resolved = resolveOverlay(
      { t: 0, until: 1, text: '50%: GO!' },
      baseSpec,
    );
    const out = buildDrawtext(resolved, {
      ctx: { width: 1280, height: 720 },
      fontFile: '/fonts/Inter-Bold.ttf',
    });
    expect(out).toContain("text='50\\%\\: GO!'");
  });
});

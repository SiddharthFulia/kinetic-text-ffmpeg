import { describe, it, expect } from 'vitest';
import { resolvePosition, resolveOffsetPx } from '../src/coords';

const ctx = { width: 1280, height: 720 };

describe('coords', () => {
  it('numbers become integer strings', () => {
    expect(resolvePosition(120, 'x', ctx)).toBe('120');
    expect(resolvePosition(120.7, 'x', ctx)).toBe('121');
  });

  it('px strings strip the suffix', () => {
    expect(resolvePosition('120px', 'x', ctx)).toBe('120');
  });

  it('% strings centre the text on the requested point', () => {
    expect(resolvePosition('50%', 'x', ctx)).toBe('640-text_w/2');
    expect(resolvePosition('50%', 'y', ctx)).toBe('360-text_h/2');
    expect(resolvePosition('0%', 'x', ctx)).toBe('0-text_w/2');
  });

  it('center uses ffmpeg-native expression', () => {
    expect(resolvePosition('center', 'x', ctx)).toBe('(w-text_w)/2');
    expect(resolvePosition('center', 'y', ctx)).toBe('(h-text_h)/2');
  });

  it('@ prefix passes through as raw ffmpeg expression', () => {
    expect(resolvePosition('@w-tw-20', 'x', ctx)).toBe('w-tw-20');
  });

  it('rejects nonsense values', () => {
    expect(() => resolvePosition('cheese', 'x', ctx)).toThrow();
    expect(() => resolvePosition('foo%', 'x', ctx)).toThrow();
  });

  it('offsetPx converts to integers', () => {
    expect(resolveOffsetPx('-20%', 'x', ctx)).toBe(-256);
    expect(resolveOffsetPx(40, 'y', ctx)).toBe(40);
    expect(resolveOffsetPx('100px', 'x', ctx)).toBe(100);
  });

  it('offsetPx rejects raw expressions', () => {
    expect(() => resolveOffsetPx('@w-100', 'x', ctx)).toThrow();
  });
});

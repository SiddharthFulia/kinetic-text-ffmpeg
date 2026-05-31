import { describe, it, expect } from 'vitest';
import { detectBeats, decodePcm16leMono } from '../src/audio_beat';

// Quiet deterministic noise + one damped 80 Hz kick — minimum signal needed to test peak picking.
function makeKickAt(sec: number, totalSec = 3, sampleRate = 22050): Float32Array {
  const total = sampleRate * totalSec;
  const out = new Float32Array(total);
  let seed = 1234;
  for (let i = 0; i < total; i++) {
    seed = (seed * 16807) % 2147483647;
    out[i] = ((seed / 2147483647) * 2 - 1) * 0.02;
  }
  const kickStart = Math.round(sec * sampleRate);
  const kickLen = Math.round(0.08 * sampleRate);
  for (let i = 0; i < kickLen; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * 25);
    out[kickStart + i] += Math.sin(2 * Math.PI * 80 * t) * env * 0.95;
  }
  return out;
}

describe('audio_beat', () => {
  it('detects a single synthesised kick at t=1.0 s', () => {
    const sig = makeKickAt(1.0);
    const beats = detectBeats(sig, 22050);
    expect(beats.length).toBeGreaterThan(0);
    const closest = beats.reduce((a, b) =>
      Math.abs(a - 1.0) < Math.abs(b - 1.0) ? a : b,
    );
    expect(closest).toBeGreaterThan(0.95);
    expect(closest).toBeLessThan(1.05);
  });

  it('returns nothing for low-energy noise alone', () => {
    const sig = new Float32Array(22050 * 2);
    let seed = 99;
    for (let i = 0; i < sig.length; i++) {
      seed = (seed * 16807) % 2147483647;
      sig[i] = ((seed / 2147483647) * 2 - 1) * 0.01;
    }
    const beats = detectBeats(sig, 22050);
    expect(beats.length).toBeLessThanOrEqual(1);
  });

  it('decodePcm16leMono round-trips a known sample', () => {
    const buf = Buffer.alloc(4);
    buf.writeInt16LE(-16384, 0);
    buf.writeInt16LE(16384, 2);
    const arr = decodePcm16leMono(buf);
    expect(arr[0]).toBeCloseTo(-0.5, 3);
    expect(arr[1]).toBeCloseTo(0.5, 3);
  });
});

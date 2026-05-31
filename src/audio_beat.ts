export interface DetectBeatsOptions {
  windowSec?: number;
  hopSec?: number;
  threshold?: number;
  minGap?: number;
  rollingSec?: number;
}

/** RMS-envelope onset picker. Returns beat timestamps in seconds. */
export function detectBeats(
  samples: Float32Array | number[],
  sampleRate: number,
  opts: DetectBeatsOptions = {},
): number[] {
  const windowSec = opts.windowSec ?? 0.023;
  const hopSec = opts.hopSec ?? 0.0115;
  const threshold = opts.threshold ?? 1.6;
  const minGap = opts.minGap ?? 0.18;
  const rollingSec = opts.rollingSec ?? 1.0;

  const win = Math.max(1, Math.floor(windowSec * sampleRate));
  const hop = Math.max(1, Math.floor(hopSec * sampleRate));
  const data = samples instanceof Float32Array ? samples : Float32Array.from(samples);
  if (data.length < win) return [];

  const energy: number[] = [];
  const times: number[] = [];
  for (let start = 0; start + win <= data.length; start += hop) {
    let acc = 0;
    for (let i = 0; i < win; i++) {
      const v = data[start + i];
      acc += v * v;
    }
    energy.push(Math.sqrt(acc / win));
    times.push((start + win / 2) / sampleRate);
  }

  if (energy.length === 0) return [];

  const rollingHops = Math.max(3, Math.floor(rollingSec / hopSec));
  const half = Math.floor(rollingHops / 2);
  const mean: number[] = new Array(energy.length).fill(0);
  // Prefix sum so the rolling-window mean is O(1) per frame.
  const ps = new Float64Array(energy.length + 1);
  for (let i = 0; i < energy.length; i++) ps[i + 1] = ps[i] + energy[i];
  for (let i = 0; i < energy.length; i++) {
    const lo = Math.max(0, i - half);
    const hi = Math.min(energy.length, i + half + 1);
    mean[i] = (ps[hi] - ps[lo]) / (hi - lo);
  }

  const beats: number[] = [];
  let lastBeatTime = -Infinity;
  for (let i = 1; i < energy.length - 1; i++) {
    const e = energy[i];
    if (e < energy[i - 1] || e < energy[i + 1]) continue;
    if (mean[i] <= 0) continue;
    if (e < threshold * mean[i]) continue;
    const t = times[i];
    if (t - lastBeatTime < minGap) {
      // Within minGap — keep whichever peak is louder.
      if (beats.length > 0 && e > energy[indexOfTime(times, beats[beats.length - 1])]) {
        beats[beats.length - 1] = t;
        lastBeatTime = t;
      }
      continue;
    }
    beats.push(t);
    lastBeatTime = t;
  }
  return beats;
}

// TODO: switch to binary search if beat lists ever grow past a few hundred.
function indexOfTime(times: number[], t: number): number {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < times.length; i++) {
    const d = Math.abs(times[i] - t);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** Decode raw s16le mono PCM (as produced by `ffmpeg -f s16le -ac 1`). */
export function decodePcm16leMono(buf: Buffer): Float32Array {
  const out = new Float32Array(buf.length / 2);
  for (let i = 0, j = 0; i + 1 < buf.length; i += 2, j++) {
    const v = buf.readInt16LE(i);
    out[j] = v / 32768;
  }
  return out;
}

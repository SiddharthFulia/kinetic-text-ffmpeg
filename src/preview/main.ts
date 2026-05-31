import { applyEase } from '../easings';
import type { KineticSpec, Overlay, Easing, PositionValue } from '../types';

const sampleSpec: KineticSpec = {
  width: 1280,
  height: 720,
  fps: 30,
  defaultFont: 'Inter-Bold',
  overlays: [
    {
      t: 0.2,
      until: 3.0,
      text: 'KINETIC',
      x: '50%',
      y: '45%',
      from: { y: '-20%', opacity: 0 },
      ease: 'out-back',
      size: 120,
      color: '#ff6b9d',
      stroke: 4,
      strokeColor: '#1a0410',
    },
    {
      t: 0.6,
      until: 3.0,
      text: 'TYPOGRAPHY',
      x: '50%',
      y: '60%',
      from: { y: '20%', opacity: 0 },
      ease: 'out-cubic',
      size: 64,
      color: 'white',
    },
  ],
};

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const jsonArea = document.getElementById('json') as HTMLTextAreaElement;
const scrub = document.getElementById('scrub') as HTMLInputElement;
const timeLabel = document.getElementById('time') as HTMLSpanElement;
const playBtn = document.getElementById('play') as HTMLButtonElement;
const pauseBtn = document.getElementById('pause') as HTMLButtonElement;

jsonArea.value = JSON.stringify(sampleSpec, null, 2);

let spec: KineticSpec = sampleSpec;
let playing = true;
let t = 0;
let last = performance.now();

jsonArea.addEventListener('input', () => {
  try {
    spec = JSON.parse(jsonArea.value);
  } catch {
    // Keep the last good spec while the user is mid-typing invalid JSON.
  }
});
playBtn.addEventListener('click', () => (playing = true));
pauseBtn.addEventListener('click', () => (playing = false));
scrub.addEventListener('input', () => {
  t = Number.parseFloat(scrub.value);
});

function resolvePxBrowser(v: PositionValue, axis: 'x' | 'y', s: KineticSpec): number {
  if (typeof v === 'number') return v;
  const str = v.trim();
  if (str.endsWith('%')) {
    const pct = Number.parseFloat(str.slice(0, -1));
    return ((axis === 'x' ? s.width : s.height) * pct) / 100;
  }
  if (str.endsWith('px')) return Number.parseFloat(str.slice(0, -2));
  const n = Number.parseFloat(str);
  return Number.isFinite(n) ? n : 0;
}

function drawOverlay(o: Overlay, now: number, s: KineticSpec): void {
  if (now < o.t || now > o.until) return;

  const animDur = (o.animateUntil ?? o.t + 0.35) - o.t;
  const p = Math.min(1, Math.max(0, (now - o.t) / Math.max(0.0001, animDur)));
  const eased = applyEase((o.ease ?? 'out-cubic') as Easing, p);

  const restX = resolvePxBrowser(o.x ?? '50%', 'x', s);
  const restY = resolvePxBrowser(o.y ?? '50%', 'y', s);
  let x = restX;
  let y = restY;
  if (o.from?.x !== undefined) {
    const off = resolvePxBrowser(o.from.x, 'x', s);
    x = restX + off * (1 - eased);
  }
  if (o.from?.y !== undefined) {
    const off = resolvePxBrowser(o.from.y, 'y', s);
    y = restY + off * (1 - eased);
  }
  let alpha = o.opacity ?? 1;
  if (o.from?.opacity !== undefined) {
    alpha = o.from.opacity + (alpha - o.from.opacity) * eased;
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const family = (o.font ?? s.defaultFont ?? 'sans-serif').replace(/-/g, ' ');
  ctx.font = `${o.size ?? s.defaultSize ?? 48}px "${family}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (o.box) {
    const m = ctx.measureText(o.text);
    const w = m.width + (o.boxBorderW ?? 8) * 2;
    const h = (o.size ?? 48) + (o.boxBorderW ?? 8) * 2;
    ctx.fillStyle = o.boxColor ?? 'rgba(0,0,0,0.5)';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  if (o.shadow) {
    ctx.shadowColor = o.shadowColor ?? 'rgba(0,0,0,0.6)';
    ctx.shadowOffsetX = o.shadowX ?? 2;
    ctx.shadowOffsetY = o.shadowY ?? 2;
  }
  if (o.stroke && o.stroke > 0) {
    ctx.lineWidth = o.stroke * 2;
    ctx.strokeStyle = o.strokeColor ?? 'black';
    ctx.strokeText(o.text, x, y);
  }
  ctx.fillStyle = o.color ?? 'white';
  ctx.fillText(o.text, x, y);
  ctx.restore();
}

function frame(now: number): void {
  const dt = (now - last) / 1000;
  last = now;
  if (playing) {
    t += dt;
    const max = Number.parseFloat(scrub.max);
    if (t > max) t = 0;
    scrub.value = String(t);
  }
  timeLabel.textContent = `${t.toFixed(2)}s`;

  ctx.fillStyle = '#101018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#1a1a25';
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 80) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }
  for (let i = 0; i < canvas.height; i += 80) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(canvas.width, i);
    ctx.stroke();
  }

  for (const o of spec.overlays) drawOverlay(o, t, spec);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

(window as unknown as { __kineticPreview?: unknown }).__kineticPreview = {
  drawOverlay,
  getSpec: () => spec,
  setSpec: (s: KineticSpec) => (spec = s),
  setTime: (v: number) => (t = v),
};

/*
  The Lorenz-63 system (sigma 10, rho 28, beta 8/3), integrated live and drawn as a trail.
  This is the classic textbook system itself, not a result from the project. Drag to rotate.
  Scrolling also turns the view, and the trail grows as the figure comes up the screen.
*/
import { animate, clamp, motionOn, scrub, token } from './core.js';

const SIGMA = 10, RHO = 28, BETA = 8 / 3, DT = 0.0055;
const N = 3000; // points kept in the trail
const BUCKETS = 14;
const TAU = Math.PI * 2;

export function initLorenz(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const pts = new Float32Array(N * 3);
  let head = 0;
  let x = 0.1, y = 0, z = 0;
  let w = 0, h = 0, dpr = 1;
  const BEST = -Math.PI / 4; // the angle where both wings of the butterfly are visible
  let turn = 0, pitch = 0.16, sway = 0;
  let scrollTurn = 0; // extra rotation from the scroll position
  let shown = 1; // share of the trail that is drawn
  const angle = () => BEST + turn + scrollTurn + 0.4 * Math.sin(sway);
  let yaw = BEST;
  let drag = null;
  let colors = {};

  const step = () => {
    // midpoint method
    const mx = x + SIGMA * (y - x) * DT * 0.5;
    const my = y + (x * (RHO - z) - y) * DT * 0.5;
    const mz = z + (x * y - BETA * z) * DT * 0.5;
    x += SIGMA * (my - mx) * DT;
    y += (mx * (RHO - mz) - my) * DT;
    z += (mx * my - BETA * mz) * DT;
    pts[head * 3] = x;
    pts[head * 3 + 1] = y;
    pts[head * 3 + 2] = z;
    head = (head + 1) % N;
  };
  for (let i = 0; i < N + 400; i++) step();

  const readColors = () => { colors = { ink: token('--ink'), accent: token('--accent'), bg: token('--bg') }; };

  const layout = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return false;
    w = rect.width;
    h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    return true;
  };

  function draw() {
    if (!w) return;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const s = Math.min(w, h) / 53;
    const sx = (i) => w / 2 + (pts[i] * cosY - pts[i + 1] * sinY) * s;
    const sy = (i) => h / 2 - ((pts[i + 2] - 24.5) * cosP - (pts[i] * sinY + pts[i + 1] * cosY) * sinP) * s;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = colors.ink;

    // Oldest part of the trail is faint, newest part is full ink.
    const per = Math.ceil(N / BUCKETS);
    const begin = Math.floor(N * (1 - shown));
    for (let b = 0; b < BUCKETS; b++) {
      const from = Math.max(begin, b * per);
      const to = Math.min(N - 1, (b + 1) * per);
      if (from >= to) continue;
      ctx.globalAlpha = 0.08 + 0.92 * Math.pow((b + 1) / BUCKETS, 1.6);
      ctx.beginPath();
      for (let j = from; j <= to; j++) {
        const i = ((head + j) % N) * 3;
        if (j === from) ctx.moveTo(sx(i), sy(i));
        else ctx.lineTo(sx(i), sy(i));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const last = ((head + N - 1) % N) * 3;
    ctx.fillStyle = colors.bg;
    ctx.beginPath();
    ctx.arc(sx(last), sy(last), 6.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.arc(sx(last), sy(last), 4, 0, TAU);
    ctx.fill();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    turn += (e.clientX - drag.x) * 0.008;
    yaw = angle();
    pitch = clamp(pitch + (e.clientY - drag.y) * 0.006, -1.1, 1.1);
    drag = { x: e.clientX, y: e.clientY };
    if (!motionOn()) draw();
  });
  const release = () => { drag = null; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  readColors();
  addEventListener('themechange', readColors);
  new ResizeObserver(() => { if (layout()) draw(); }).observe(canvas);
  layout();
  scrub(canvas, (p) => {
    scrollTurn = (p - 0.5) * 1.7;
    shown = clamp(0.12 + p * 2.4);
    if (!motionOn()) {
      yaw = angle();
      draw();
    }
  }, { mode: 'through', rest: 0.5 });
  animate(
    canvas,
    (_, dt) => {
      const steps = Math.max(1, Math.round(dt * 60 * 5));
      for (let i = 0; i < steps; i++) step();
      // Sway gently around the best angle instead of spinning all the way round.
      if (!drag) sway += dt * 0.32;
      yaw = angle();
      draw();
    },
    draw,
  );
}

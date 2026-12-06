/*
  Hero figure: a halftone dose map with simulated Monte Carlo noise.
  A round "lens" follows the pointer and shows the clean signal inside it.
  When nobody is pointing, the lens drifts on its own.
  Scrolling denoises the whole picture: the clean signal spreads out from the target.
*/
import { animate, clamp, motionOn, randn, scrub, smooth, token } from './core.js';
import { TARGET, bodyEdge, dose } from './dose.js';

const TAU = Math.PI * 2;

export function initField(canvas, host) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, dpr = 1, n = 0, half = 6, scale = 100, cx = 0, cy = 0;
  let px, py, val, inside, keep, noiseA, noiseB, born, turn;
  let colors = {};
  let phase = 0;
  let start = null;
  let skip = false;
  let carry = 0;
  let scrollP = 0; // 0 at the top of the page, 1 when the pinned hero is about to let go
  let scrolledAt = -10;
  let stale = false; // true when the text boxes were measured while the hero was mid-scroll
  const lens = { x: 0, y: 0, tx: 0, ty: 0, r: 110, show: 0, pointer: false, seen: -10 };

  const readColors = () => {
    colors = { ink: token('--ink'), grid: token('--line'), accent: token('--accent'), bg: token('--bg') };
  };

  // Boxes around the name, headline and buttons. The dots stay clear of them so the text is easy to read.
  function textBoxes(rect, k) {
    const boxes = [];
    for (const el of host.querySelectorAll('[data-avoid]')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      const frame = (el.closest('.mask') || el).getBoundingClientRect();
      if (text.width) boxes.push([(text.left - rect.left) * k, (frame.top - rect.top) * k, (text.right - rect.left) * k, (frame.bottom - rect.top) * k]);
    }
    return boxes;
  }

  function layout() {
    const rect = canvas.getBoundingClientRect();
    // The size comes from the layout box. The box on screen can be scaled while the hero scrolls.
    if (canvas.clientWidth < 10 || canvas.clientHeight < 10 || rect.width < 10) return false;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    stale = scrollP > 0.02;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const cell = clamp(w / 50, 8.5, 15);
    half = cell * 0.5;
    const wide = w > h * 1.05;
    scale = Math.min(w / (wide ? 3.15 : 2.9), h / 1.95);
    cx = w * (wide ? 0.54 : 0.5);
    cy = h * 0.5;

    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / cell) + 1;
    n = cols * rows;
    px = new Float32Array(n);
    py = new Float32Array(n);
    val = new Float32Array(n);
    inside = new Uint8Array(n);
    keep = new Float32Array(n);
    noiseA = new Float32Array(n);
    noiseB = new Float32Array(n);
    born = new Float32Array(n);
    turn = new Float32Array(n);
    const boxes = textBoxes(rect, w / rect.width);
    const pad = 34;
    const tx = cx + TARGET.x * scale;
    const ty = cy + TARGET.y * scale;
    const far = 1.75 * scale;
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        const x = c * cell + (w - (cols - 1) * cell) / 2;
        const y = r * cell + (h - (rows - 1) * cell) / 2;
        const mx = (x - cx) / scale;
        const my = (y - cy) / scale;
        px[i] = x;
        py[i] = y;
        val[i] = dose(mx, my);
        inside[i] = bodyEdge(mx, my) < 1 ? 1 : 0;
        let k = 1;
        for (const [left, top, right, bottom] of boxes) {
          const ox = Math.max(left - x, 0, x - right);
          const oy = Math.max(top - y, 0, y - bottom);
          const gap = Math.sqrt(ox * ox + oy * oy);
          if (gap < pad) k = Math.min(k, gap < 8 ? 0 : smooth((gap - 8) / (pad - 8)));
        }
        keep[i] = k;
        noiseA[i] = randn();
        noiseB[i] = randn();
        born[i] = Math.random();
        // When this dot turns clean during the scroll: early near the target, later far away.
        turn[i] = clamp(0.72 * Math.hypot(x - tx, y - ty) / far + 0.28 * Math.random());
      }
    }
    lens.r = clamp(Math.min(w, h) * 0.2, 58, 150);
    lens.x = lens.tx = cx + TARGET.x * scale;
    lens.y = lens.ty = cy + TARGET.y * scale;
    return true;
  }

  function draw(time, dt, still) {
    if (!n) return;
    if (start === null) start = time;
    const age = still ? 99 : time - start;

    // The noise slowly "boils": every dot drifts from one random value to the next.
    if (!still) {
      phase += dt / 0.9;
      if (phase >= 1) {
        phase -= 1;
        noiseA.set(noiseB);
        for (let i = 0; i < n; i++) noiseB[i] = randn();
      }
    }
    const k = still ? 0 : smooth(phase);

    // Lens: follow the pointer, or drift when idle.
    if (!still) {
      if (!lens.pointer || time - lens.seen > 3) {
        lens.tx = clamp(cx + (TARGET.x + 0.62 * Math.cos(time * 0.31)) * scale, lens.r * 0.6, w - lens.r * 0.6);
        lens.ty = clamp(cy + (TARGET.y + 0.4 * Math.sin(time * 0.43)) * scale, lens.r * 0.6, h - lens.r * 0.6);
      }
      const f = 1 - Math.exp(-dt * 7);
      lens.x += (lens.tx - lens.x) * f;
      lens.y += (lens.ty - lens.y) * f;
      lens.show = clamp((age - 1.3) / 0.8);
    } else {
      lens.x = lens.tx;
      lens.y = lens.ty;
      lens.show = 1;
    }

    const amp = 0.5 * (1 + 2.4 * Math.exp(-age / 0.45)); // extra noisy while the picture "accumulates"
    // Scroll: the clean signal spreads, the dots return where the text was, and the lens is no longer needed.
    const denoise = smooth(clamp((scrollP - 0.04) / 0.76)) * 1.28;
    const fill = smooth(clamp((scrollP - 0.06) / 0.26));
    lens.show *= 1 - smooth(clamp((scrollP - 0.58) / 0.2));
    const R = lens.r;
    const inner = R * 0.7;
    const accentDots = [];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1. Quiet grid outside the outline
    ctx.fillStyle = colors.grid;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      if (!inside[i] && keep[i] + (1 - keep[i]) * fill > 0.5) ctx.rect(px[i] - 0.65, py[i] - 0.65, 1.3, 1.3);
    }
    ctx.fill();

    // 2. Noisy dots (ink)
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      if (!inside[i]) continue;
      const shown = keep[i] + (1 - keep[i]) * fill;
      if (shown <= 0) continue;
      const v = val[i];
      const dx = px[i] - lens.x;
      const dy = py[i] - lens.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let clean = 0;
      if (dist < R) clean = (dist < inner ? 1 : 1 - smooth((dist - inner) / (R - inner))) * lens.show;
      const settled = denoise > turn[i] ? smooth(clamp((denoise - turn[i]) / 0.28)) : 0;
      const calm = Math.max(clean, settled);
      const noise = (noiseA[i] + (noiseB[i] - noiseA[i]) * k) * amp * Math.sqrt(v + 0.035) * (1 - calm);
      const grow = clamp((age - born[i] * 1.1) / 0.5);
      // Clean dots never vanish completely, so the outline stays readable between the beams.
      const r = half * 0.98 * Math.sqrt(Math.max(0.012 * calm, clamp(v + noise))) * grow * (2 - grow) * shown;
      if (r < 0.4) continue;
      if (clean > 0.5) {
        accentDots.push(px[i], py[i], r);
      } else {
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, TAU);
      }
    }
    ctx.fill();

    // 3. Clean dots inside the lens (accent) and the lens ring
    if (lens.show > 0) {
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      for (let j = 0; j < accentDots.length; j += 3) {
        ctx.moveTo(accentDots[j] + accentDots[j + 2], accentDots[j + 1]);
        ctx.arc(accentDots[j], accentDots[j + 1], accentDots[j + 2], 0, TAU);
      }
      ctx.fill();

      ctx.globalAlpha = lens.show;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, R, 0, TAU);
      ctx.stroke();
      // Small label that travels with the lens
      ctx.font = '500 10px Inter, system-ui, sans-serif';
      ctx.letterSpacing = '0.9px';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText('DENOISED').width + 14;
      const lx = clamp(lens.x, tw / 2 + 2, w - tw / 2 - 2);
      const ly = lens.y - R - 13 > 10 ? lens.y - R - 13 : lens.y + R + 13;
      ctx.fillStyle = colors.bg;
      ctx.fillRect(lx - tw / 2, ly - 8, tw, 16);
      ctx.fillStyle = colors.accent;
      ctx.fillText('DENOISED', lx, ly + 0.5);
      ctx.globalAlpha = 1;
    }
  }

  const still = () => draw(0, 0, true);

  // Pointer: the whole hero listens, so the lens also reacts when the pointer is over the text.
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const x = (e.clientX - rect.left) * (w / rect.width);
    const y = (e.clientY - rect.top) * (w / rect.width);
    if (x < -40 || y < -40 || x > w + 40 || y > h + 40) {
      lens.pointer = false;
      return;
    }
    lens.pointer = true;
    lens.seen = performance.now() / 1000;
    lens.tx = x;
    lens.ty = y;
    if (!motionOn()) still();
  };
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerdown', onMove, { passive: true });
  host.addEventListener('pointerleave', () => { lens.pointer = false; });

  readColors();
  addEventListener('themechange', readColors);
  new ResizeObserver(() => {
    if (layout() && !motionOn()) still();
  }).observe(canvas);
  layout();
  // Measure again once the web fonts and the entrance animation have settled.
  const relayout = () => { if (layout() && !motionOn()) still(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  setTimeout(relayout, 1900);

  // The hero is pinned for a while. How far the visitor has scrolled through it drives the denoising.
  scrub(host, (p) => {
    scrollP = p;
    scrolledAt = performance.now() / 1000;
    if (!motionOn()) still();
  }, { mode: 'pin', rest: 0 });

  animate(
    canvas,
    (time, dt) => {
      // Back at the top after a resize mid-scroll: measure the text again.
      if (stale && scrollP < 0.02) layout();
      // Full frame rate while someone is pointing at the figure or scrolling, half rate while it idles.
      const active = (lens.pointer && time - lens.seen < 3) || time - scrolledAt < 0.4;
      skip = !skip && !active && start !== null && time - start > 2.5;
      if (skip) {
        carry += dt;
        return;
      }
      draw(time, dt + carry, false);
      carry = 0;
    },
    still,
  );
}

/*
  Research figure: drag a handle to compare a noisy picture with a clean one.
  Works with two real images, or (while no images are provided) with a schematic
  dose map that is drawn here from the synthetic model in dose.js.
  The figure stays in place while the steps next to it scroll past, and each step moves the handle.
*/
import { clamp, randn, scrub, smooth, token } from './core.js';
import { bodyEdge, dose } from './dose.js';

const LEVELS = [0.3, 0.5, 0.7, 0.9]; // isodose lines, as a share of the maximum

const toRgb = (color) => {
  const probe = document.createElement('canvas').getContext('2d');
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  return probe.getImageData(0, 0, 1, 1).data;
};

export function initCompare(fig) {
  if (!fig) return;
  const stage = fig.querySelector('.compare__stage');
  const handle = fig.querySelector('.compare__handle');
  const range = fig.querySelector('[data-stat]');
  const noisyCanvas = fig.querySelector('[data-layer="noisy"]');
  const cleanCanvas = fig.querySelector('[data-layer="clean"]');

  /* ----- The handle ----- */
  let pos = 50;
  let dragging = false;
  let scripted = 50; // where the scroll story wants the handle
  let nudge = 0; // how far the visitor moved it away from that
  let nudgedAt = 0;
  let story = -1;
  const setPos = (p) => {
    pos = clamp(p, 0, 100);
    stage.style.setProperty('--pos', `${pos}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(pos)));
  };
  const fromPointer = (e) => {
    const rect = stage.getBoundingClientRect();
    setPos(((e.clientX - rect.left) / rect.width) * 100);
  };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    dragging = true;
    stage.classList.add('is-dragging');
    try { stage.setPointerCapture(e.pointerId); } catch { /* not supported: still works */ }
    fromPointer(e);
  });
  stage.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
  // After the visitor moves the handle, it stays there and eases back into the story as they scroll on.
  const keep = () => { nudge = pos - scripted; nudgedAt = story; };
  const stop = () => {
    if (dragging) keep();
    dragging = false;
    stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);
  handle.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, PageDown: -20, PageUp: 20 }[e.key];
    if (step) setPos(pos + step);
    else if (e.key === 'Home') setPos(0);
    else if (e.key === 'End') setPos(100);
    else return;
    keep();
    e.preventDefault();
  });

  /* ----- The scroll story ----- */
  const steps = [...fig.querySelectorAll('.step')];
  if (steps.length) {
    const wide = matchMedia('(min-width: 60rem)');
    // The reading line: a step is "current" while this height of the screen is inside it.
    const line = () => (wide.matches ? 0.56 : 0.7);
    scrub(fig, (q) => {
      story = q;
      if (q === -1) {
        // Motion is off: nothing is driven by the scroll. All steps read as normal text.
        steps.forEach((s) => s.classList.remove('is-current'));
        scripted = 50;
        if (!dragging) setPos(scripted + nudge);
        return;
      }
      const current = clamp(Math.floor(q * steps.length), 0, steps.length - 1);
      steps.forEach((s, i) => {
        s.classList.toggle('is-current', i === current);
        s.classList.toggle('is-done', i < current);
      });
      // Step 1: all noise. Step 2: the denoised side sweeps in. Step 3: side by side. Step 4: all clean.
      scripted = 96 - 46 * smooth(clamp((q - 0.2) / 0.2)) - 45 * smooth(clamp((q - 0.7) / 0.2));
      const hold = nudge ? clamp(1 - Math.abs(q - nudgedAt) / 0.12) : 0;
      if (nudge && !hold && !dragging) nudge = 0;
      if (!dragging) setPos(scripted + nudge * smooth(hold));
    }, {
      // How far the reading line has moved through the steps: 0 before the first, 1 after the last.
      mode: (_, vh) => {
        const y = vh * line();
        let at = 0;
        for (let i = 0; i < steps.length; i++) {
          const r = steps[i].getBoundingClientRect();
          if (y >= r.bottom) {
            at = i + 1;
            continue;
          }
          at = i + clamp((y - r.top) / Math.max(1, r.height));
          break;
        }
        return Math.round((at / steps.length) * 2000) / 2000;
      },
      rest: -1,
    });
  }

  /* ----- The schematic pictures (only when no real images are set) ----- */
  let painted = false;
  if (noisyCanvas && cleanCanvas) {
    const W = noisyCanvas.width;
    const H = noisyCanvas.height;
    let base, mask, noise;

    const compute = () => {
      base = new Float32Array(W * H);
      mask = new Uint8Array(W * H);
      noise = new Float32Array(W * H);
      const s = Math.min(W / 3.0, H / 1.9);
      for (let y = 0, i = 0; y < H; y++) {
        for (let x = 0; x < W; x++, i++) {
          const mx = (x + 0.5 - W / 2) / s;
          const my = (y + 0.5 - H / 2) / s;
          base[i] = dose(mx, my);
          mask[i] = bodyEdge(mx, my) < 1 ? 1 : 0;
          noise[i] = randn();
        }
      }
    };

    const paint = (canvas, amp, lines) => {
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(W, H);
      const out = img.data;
      // Colors are read at the figure itself, because it can sit inside a dark scene.
      const bg = toRgb(token('--bg', stage));
      const ink = toRgb(token('--ink', stage));
      const acc = toRgb(token('--accent', stage));
      const v = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) {
        v[i] = mask[i] ? clamp(base[i] + noise[i] * amp * Math.sqrt(base[i] + 0.03)) : 0;
      }
      for (let y = 0, i = 0; y < H; y++) {
        for (let x = 0; x < W; x++, i++) {
          const t = v[i];
          const shade = mask[i] ? 0.07 + 0.85 * Math.pow(t, 0.85) : 0;
          let r = bg[0] + (ink[0] - bg[0]) * shade;
          let g = bg[1] + (ink[1] - bg[1]) * shade;
          let b = bg[2] + (ink[2] - bg[2]) * shade;
          if (lines && mask[i] && x < W - 1 && y < H - 1) {
            const right = v[i + 1];
            const below = v[i + W];
            for (const level of LEVELS) {
              if ((t - level) * (right - level) < 0 || (t - level) * (below - level) < 0) {
                const line = shade > 0.5 ? bg : acc; // light line on dark areas, accent line on light areas
                r = line[0]; g = line[1]; b = line[2];
                break;
              }
            }
          }
          const o = i * 4;
          out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    // More simulated histories means less noise: the spread falls with the square root of the count.
    const ampFor = (value) => 0.8 / Math.sqrt(1 + 0.7 * value);
    const paintNoisy = () => paint(noisyCanvas, ampFor(Number(range ? range.value : 8)), false);
    const paintAll = () => {
      if (!base) compute();
      paintNoisy();
      paint(cleanCanvas, 0, true);
      painted = true;
    };

    if (range) range.addEventListener('input', () => { if (painted) paintNoisy(); });
    addEventListener('themechange', () => { if (painted) paintAll(); });

    // Draw shortly before the figure scrolls into view, so the page load stays light.
    new IntersectionObserver((entries, io) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        paintAll();
      }
    }, { rootMargin: '600px' }).observe(fig);
  }

}

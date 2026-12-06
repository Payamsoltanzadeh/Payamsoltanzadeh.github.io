// Small helpers shared by all scripts.

export const root = document.documentElement;
export const EASE = 'cubic-bezier(0.2, 0.7, 0.1, 1)';

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (t) => t * t * (3 - 2 * t);

/** True unless the visitor asked for no animation (system setting or the button in the top bar). */
export const motionOn = () => root.getAttribute('data-motion') !== 'off';

/** Reads a color (or any value) from the design tokens in global.css, as seen by the given element. */
export const token = (name, el = root) => getComputedStyle(el).getPropertyValue(name).trim();

/** Remembers small choices in this browser. Never throws. */
export const memory = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* storage blocked: fine */ }
  },
};

/** Random number with a bell-shaped distribution (mean 0, spread about 1). */
export const randn = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;

/**
 * Calls frame(time, dt) on every animation frame, but only while the element is on screen,
 * the tab is visible and motion is on. When motion is off, calls still() once instead.
 */
export function animate(el, frame, still) {
  let visible = false;
  let raf = 0;
  let last = 0;

  const tick = (now) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    frame(now / 1000, dt);
    schedule();
  };
  const schedule = () => {
    if (!raf && visible && !document.hidden && motionOn()) raf = requestAnimationFrame(tick);
  };
  const refresh = () => {
    if (motionOn()) {
      last = 0;
      schedule();
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      still();
    }
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }, { rootMargin: '100px' }).observe(el);
  document.addEventListener('visibilitychange', refresh);
  addEventListener('motionchange', refresh);
  addEventListener('themechange', () => { if (!motionOn()) still(); });
}

/*
  Scroll scrubbing: ties an effect to how far an element has travelled through the screen.
  One listener serves the whole page. On each frame every position is read first and only
  then are the effects applied, which keeps scrolling smooth.

  mode 'through': 0 when the element's top reaches the bottom of the screen, 1 when its bottom leaves the top
  mode 'pin':     for a tall wrapper with a pinned child. 0 when pinning starts, 1 when it ends
  mode 'enter':   0 when the top reaches the bottom of the screen, 1 when it reaches the top
  mode function:  your own measure, called as (rect, screenHeight)

  When motion is off the effect is called once with the "rest" value instead.
*/
const MEASURES = {
  through: (r, vh) => clamp((vh - r.top) / (vh + r.height)),
  pin: (r, vh) => (r.height < vh * 1.5 ? 0 : clamp(-r.top / (r.height - vh))),
  enter: (r, vh) => clamp((vh - r.top) / vh),
};
const scrubs = [];
let scrubQueued = false;
let scrubForce = false;

function runScrubs() {
  scrubQueued = false;
  const force = scrubForce;
  scrubForce = false;
  const on = motionOn();
  const vh = innerHeight;
  // 1. read
  for (const s of scrubs) {
    s.rect = on ? s.el.getBoundingClientRect() : null;
    s.next = on ? s.measure(s.rect, vh) : s.rest;
  }
  // 2. write
  for (const s of scrubs) {
    if (!force && s.next === s.value) continue;
    s.value = s.next;
    try { s.fn(s.value, s.rect, vh); } catch (err) { console.error(err); }
  }
}

/** Ask for the scroll effects to be recalculated on the next frame. */
export function requestScrub(force = false) {
  scrubForce = scrubForce || force;
  if (scrubQueued) return;
  scrubQueued = true;
  requestAnimationFrame(runScrubs);
}

export function scrub(el, fn, { mode = 'through', rest = 0 } = {}) {
  if (!el) return;
  if (!scrubs.length) {
    addEventListener('scroll', () => requestScrub(), { passive: true });
    addEventListener('resize', () => requestScrub(true));
    addEventListener('load', () => requestScrub(true));
    addEventListener('motionchange', () => requestScrub(true));
    addEventListener('layoutchange', () => requestScrub(true));
  }
  scrubs.push({ el, fn, rest, measure: typeof mode === 'function' ? mode : MEASURES[mode], value: NaN });
  requestScrub();
}

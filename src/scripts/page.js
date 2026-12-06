/*
  Everything that is not a canvas: scroll reveals, navigation, counters,
  theme and motion buttons, filters, the email address and small hover effects.
*/
import { EASE, clamp, memory, motionOn, root, scrub, smooth } from './core.js';

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const emit = (name) => dispatchEvent(new CustomEvent(name));

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const els = $$('[data-reveal]');
  const showAll = () => els.forEach((el) => el.classList.add('is-in'));
  if (!('IntersectionObserver' in window) || !motionOn()) showAll();
  addEventListener('motionchange', () => { if (!motionOn()) showAll(); });

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      io.unobserve(el);
      el.classList.add('is-in');
      // Once the entrance has finished, drop the attribute so hover effects are not slowed down by it.
      const done = (e) => {
        if (e.target !== el && el.dataset.reveal !== 'mask') return;
        el.removeEventListener('transitionend', done);
        el.removeAttribute('data-reveal');
      };
      el.addEventListener('transitionend', done);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ---------- Numbers that count up ---------- */
function initCounters() {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      if (!motionOn()) continue;
      const el = entry.target;
      const to = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals) || 0;
      const t0 = performance.now();
      const run = (now) => {
        const p = clamp((now - t0) / 1600);
        el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(decimals);
        if (p < 1) requestAnimationFrame(run);
      };
      el.textContent = (0).toFixed(decimals);
      requestAnimationFrame(run);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('[data-count]').forEach((el) => io.observe(el));
}

/* ---------- Top bar: active section marker, mobile menu ---------- */
function initNav() {
  const links = $$('.nav__links a');
  const marker = $('.nav__marker');
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  let active = null;

  const place = () => {
    if (!marker) return;
    marker.classList.toggle('is-on', Boolean(active));
    if (!active) return;
    marker.style.setProperty('--x', `${active.offsetLeft + 11}px`);
    marker.style.setProperty('--w', `${active.offsetWidth - 22}px`);
  };
  const setActive = (id) => {
    const next = byId.get(id) || null;
    if (next === active) return;
    if (active) active.removeAttribute('aria-current');
    active = next;
    if (active) active.setAttribute('aria-current', 'true');
    place();
  };
  const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
  }, { rootMargin: '-45% 0px -54% 0px' });
  $$('[data-section], [data-hero]').forEach((s) => spy.observe(s));
  addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

  const menu = $('[data-menu]');
  const opener = $('[data-menu-open]');
  if (menu && opener && menu.showModal) {
    const close = () => {
      menu.classList.remove('is-open');
      setTimeout(() => menu.close(), motionOn() ? 280 : 0);
    };
    opener.addEventListener('click', () => {
      menu.showModal();
      requestAnimationFrame(() => menu.classList.add('is-open'));
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a, [data-menu-close]')) close(); });
    menu.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  }
}

/* ---------- Things that follow the scroll position ---------- */
function initScroll() {
  const nav = $('[data-nav]');
  const bar = $('.progress__bar');
  const bio = $('[data-ink]');
  const words = bio ? $$('.w', bio) : [];
  const timeline = $('[data-timeline]');
  const nodes = timeline ? $$('.tl', timeline) : [];
  let inked = -1;
  let queued = false;

  const update = () => {
    queued = false;
    // Read every position first, then change the page. This keeps scrolling smooth.
    const vh = innerHeight;
    const max = root.scrollHeight - vh;
    const bioBox = bio && bio.getBoundingClientRect();
    const lineBox = timeline && timeline.getBoundingClientRect();
    const tops = nodes.map((li) => li.offsetTop + 12);

    if (bar) bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
    if (nav) nav.classList.toggle('is-scrolled', scrollY > 8);

    // About text: words take full ink as the paragraph moves up the screen.
    if (bioBox) {
      const p = motionOn() ? clamp((vh * 0.86 - bioBox.top) / (bioBox.height + vh * 0.28)) : 1;
      const count = Math.round(p * words.length);
      if (count !== inked) {
        words.forEach((w, i) => w.classList.toggle('on', i < count));
        inked = count;
      }
    }

    // Experience: the line fills and the dots switch on as you pass them.
    if (lineBox) {
      const height = Math.max(1, lineBox.height);
      const p = motionOn() ? clamp((vh * 0.62 - lineBox.top) / height) : 1;
      timeline.style.setProperty('--p', p.toFixed(4));
      nodes.forEach((li, i) => li.classList.toggle('is-past', tops[i] / height <= p));
    }
  };
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('motionchange', request);
  addEventListener('layoutchange', request);
  request();
}

/* ---------- Theme and motion buttons ---------- */
function initToggles() {
  const themeBtn = $('[data-theme-toggle]');
  const motionBtn = $('[data-motion-toggle]');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.getAttribute('data-theme') || (dark.matches ? 'dark' : 'light');
  const apply = (theme) => {
    root.setAttribute('data-theme', theme);
    memory.set('theme', theme);
    emit('themechange');
  };

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || !motionOn()) return apply(next);
      // The new theme grows as a circle out of the button.
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(() => apply(next)).ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: EASE, pseudoElement: '::view-transition-new(root)' },
        );
      }).catch(() => {});
    });
  }
  dark.addEventListener('change', () => emit('themechange'));
  // If something outside the page changes the theme attribute, repaint the figures too.
  new MutationObserver(() => emit('themechange')).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  if (motionBtn) {
    const sync = () => motionBtn.setAttribute('aria-pressed', String(motionOn()));
    sync();
    motionBtn.addEventListener('click', () => {
      const turnOff = motionOn();
      if (turnOff) root.setAttribute('data-motion', 'off');
      else root.removeAttribute('data-motion');
      memory.set('motion', turnOff ? 'off' : 'on');
      sync();
      emit('motionchange');
    });
  }
}

/* ---------- Experience filter ---------- */
function initFilters() {
  const group = $('[data-filters]');
  const list = $('[data-timeline]');
  if (!group || !list) return;
  const items = $$('.tl', list);

  group.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    const kind = btn.dataset.filter;
    for (const b of $$('[data-filter]', group)) {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    }
    // FLIP: remember where each row was, change the list, then glide rows to their new place.
    const before = new Map(items.filter((i) => !i.hidden).map((i) => [i, i.getBoundingClientRect().top]));
    for (const i of items) {
      i.hidden = !(kind === 'all' || i.dataset.kind === kind);
      i.classList.add('is-in');
    }
    if (motionOn()) {
      for (const i of items) {
        if (i.hidden) continue;
        const was = before.get(i);
        const now = i.getBoundingClientRect().top;
        const frames = was === undefined
          ? [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }]
          : [{ transform: `translateY(${was - now}px)` }, { transform: 'none' }];
        if (was === undefined || Math.abs(was - now) > 1) i.animate(frames, { duration: 520, easing: EASE });
      }
    }
    emit('layoutchange');
  });
}

/* ---------- Email: put the address together, offer a copy button ---------- */
function initEmail() {
  const flip = (s) => s.split('').reverse().join('');
  for (const link of $$('[data-email]')) {
    const address = `${flip(link.dataset.u)}@${flip(link.dataset.d)}`;
    link.href = `mailto:${address}`;
    link.textContent = address;

    const btn = $('[data-copy-email]', link.parentElement);
    const label = btn && $('[data-copy-label]', btn);
    if (!btn || !label) continue;
    btn.hidden = false;
    const original = label.textContent;
    let timer = 0;
    const say = (text) => {
      label.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = original; }, 1800);
    };
    const select = () => {
      const range = document.createRange();
      range.selectNodeContents(link);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      say('Selected, now copy');
    };
    btn.addEventListener('click', () => {
      if (!navigator.clipboard) return select();
      navigator.clipboard.writeText(address).then(() => say('Copied'), select);
    });
  }
}

/* ---------- Pointer effects (only with a mouse or trackpad) ---------- */
function initPointer() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Cards: a soft light follows the pointer.
  for (const el of $$('[data-spot]')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }
  // Main buttons lean slightly toward the pointer.
  for (const el of $$('[data-magnetic]')) {
    el.addEventListener('pointermove', (e) => {
      if (!motionOn()) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.2;
      const dy = (e.clientY - r.top - r.height / 2) * 0.3;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
}

/* ---------- Scroll scenes: parts of the page that change with the scroll position ---------- */
function initScenes() {
  // Hero: pinned for a while. The text lifts away, the picture moves to the middle, the meter fills.
  const hero = $('[data-hero]');
  if (hero) {
    scrub(hero, (p) => {
      const away = clamp(p / 0.27);
      const clean = smooth(clamp((p - 0.04) / 0.76));
      hero.style.setProperty('--t', away.toFixed(3));
      hero.style.setProperty('--e', smooth(clamp((p - 0.02) / 0.5)).toFixed(3));
      hero.style.setProperty('--m', clean.toFixed(3));
      hero.classList.toggle('is-away', away >= 1);
      hero.classList.toggle('is-clean', clean > 0.98);
    }, { mode: 'pin', rest: 0 });
  }

  // Dark scenes open from a rounded card to the full width as they come up, and close again as they leave.
  for (const el of $$('[data-scene]')) {
    scrub(el, (p) => el.style.setProperty('--open', p.toFixed(3)), {
      mode: (r, vh) => {
        const opening = (vh - r.top) / Math.min(0.7 * vh, r.height * 0.8);
        const closing = (r.bottom - 0.12 * vh) / (0.5 * vh);
        return Math.round(smooth(clamp(Math.min(opening, closing))) * 500) / 500;
      },
      rest: 1,
    });
  }

  // The two big lines of text between About and Research slide against each other.
  const marquee = $('[data-marquee]');
  if (marquee) scrub(marquee, (p) => marquee.style.setProperty('--p', p.toFixed(4)), { mode: 'through', rest: 0.5 });

  // Project cards start as a loose stack and fan out to their places.
  const fan = $('[data-fan]');
  if (fan) {
    const cards = $$('.card', fan);
    let tops = [];
    let last = [];
    const measure = () => {
      const mid = fan.clientWidth / 2;
      const columns = new Set(cards.map((c) => c.offsetLeft)).size;
      tops = cards.map((c) => c.offsetTop);
      last = [];
      cards.forEach((c, i) => {
        const side = i - (cards.length - 1) / 2;
        const dx = columns > 1 ? (mid - c.offsetLeft - c.offsetWidth / 2) * 0.84 : 0;
        c.style.setProperty('--dx', `${dx.toFixed(1)}px`);
        c.style.setProperty('--dy', `${columns > 1 ? 110 - Math.abs(side) * 14 : 70}px`);
        c.style.setProperty('--r', `${(side * (columns > 1 ? 6 : 0) + (columns > 1 ? 0 : (i % 2 ? 1.5 : -1.5))).toFixed(2)}deg`);
      });
    };
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    scrub(fan, (top, _, vh) => {
      cards.forEach((c, i) => {
        // "top" is where the list starts on screen, or null when motion is off.
        const p = top === null ? 1 : smooth(clamp((vh * 0.97 - (top + tops[i])) / (vh * 0.42)));
        const value = p.toFixed(3);
        if (last[i] === value) return;
        last[i] = value;
        c.style.setProperty('--p', value);
      });
    }, { mode: (r) => Math.round(r.top), rest: null });
  }
}

export function initPage() {
  initToggles();
  initReveal();
  initCounters();
  initNav();
  initScroll();
  initScenes();
  initFilters();
  initEmail();
  initPointer();
}

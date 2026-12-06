/*
  "Work with me": the request builder.
  The visitor picks cards and chips and fills in a few fields. The request on the side is
  written as they go. Sending opens their email app with the request filled in, or posts it
  to a form service if one is set in site.ts ("collab.endpoint"). This page stores nothing.
*/
import { clamp, motionOn } from './core.js';

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const flip = (s) => s.split('').reverse().join('');
const NOISE = '.:*+';

/** Writes text into an element. With motion on, new text arrives behind a few characters of noise. */
const writers = new WeakMap();
function write(el, text, instant) {
  const state = writers.get(el) || { target: null, raf: 0 };
  writers.set(el, state);
  if (state.target === text) return;
  state.target = text;
  cancelAnimationFrame(state.raf);
  if (instant || !text || !motionOn()) {
    el.textContent = text;
    return;
  }
  const t0 = performance.now();
  const duration = Math.min(650, 220 + text.length * 8);
  const step = (now) => {
    const p = clamp((now - t0) / duration);
    const shown = Math.floor(p * text.length);
    let head = '';
    for (let i = shown; i < Math.min(text.length, shown + 4); i++) {
      head += text[i] === ' ' ? ' ' : NOISE[Math.floor(Math.random() * NOISE.length)];
    }
    el.textContent = text.slice(0, shown) + head;
    if (p < 1) state.raf = requestAnimationFrame(step);
  };
  state.raf = requestAnimationFrame(step);
}

export function initCollab(form) {
  if (!form) return;
  const address = `${flip(form.dataset.u)}@${flip(form.dataset.d)}`;
  const greeting = form.dataset.greeting || 'Hello,';
  const endpoint = form.dataset.endpoint || '';
  const field = (name) => form.elements.namedItem(name);
  const picked = (name) => {
    const input = $(`input[name="${name}"]:checked`, form);
    return input ? input.value : '';
  };

  const request = $('[data-request]', form);
  const lines = $$('[data-line]', request).map((el) => ({ key: el.dataset.line, el, text: $('.request__text', el) }));
  const sendLabel = $('[data-collab-send-label]', form);
  const sent = $('[data-collab-sent]', form);
  const openLink = $('[data-collab-open]', form);
  const gmailLink = $('[data-collab-gmail]', form);
  const copyBtn = $('[data-collab-copy]', form);
  const copyLabel = $('[data-collab-copy-label]', form);
  const raw = $('[data-collab-raw]', form);

  /* ----- What the visitor has entered so far ----- */
  const read = () => ({
    topics: $$('input[name="topic"]:checked', form).map((input) => input.value),
    kind: picked('kind'),
    when: picked('when'),
    name: field('name').value.trim(),
    email: field('email').value.trim(),
    org: field('org').value.trim(),
    message: field('message').value.trim(),
  });

  /* ----- The request as sentences ----- */
  const sentence = (s) => `${s.replace(/[.\s]+$/, '')}.`;
  const compose = (d) => ({
    who: d.name ? sentence(`I am ${d.name}${d.org ? ` from ${d.org}` : ''}`) : '',
    topics: d.topics.length ? sentence(`I would like to talk about: ${d.topics.join(', ')}`) : '',
    kind: d.kind ? sentence(`Type of work: ${d.kind}`) : '',
    when: d.when ? sentence(`Timeline: ${d.when}`) : '',
    message: d.message,
    reply: d.email ? sentence(`You can reach me at ${d.email}`) : '',
  });
  const letter = (d) => {
    const c = compose(d);
    const intro = [c.who, c.topics, c.kind, c.when].filter(Boolean).join('\n');
    return [greeting, intro, c.message, c.reply].filter(Boolean).join('\n\n');
  };
  const subject = (d) => `Project request${d.name ? ` from ${d.name}` : ''}`;
  const links = (d) => {
    const s = encodeURIComponent(subject(d));
    const b = encodeURIComponent(letter(d));
    return {
      mail: `mailto:${address}?subject=${s}&body=${b}`,
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(address)}&su=${s}&body=${b}`,
    };
  };

  /* ----- Keep the preview and the meters in step with the form ----- */
  const update = (instant) => {
    const d = read();
    const c = compose(d);
    for (const line of lines) {
      const text = c[line.key] || '';
      line.el.classList.toggle('is-set', Boolean(text));
      write(line.text, text, instant);
    }
    const done = [d.name, d.email && field('email').validity.valid, d.topics.length, d.kind, d.when, d.message].filter(Boolean).length;
    form.style.setProperty('--signal', (done / 6).toFixed(3));
    request.classList.toggle('is-clear', done === 6);
    if (!sent.hidden) {
      const url = links(d);
      openLink.href = url.mail;
      gmailLink.href = url.gmail;
    }
  };
  // Typed text appears as it is typed. Choices arrive with the noise effect.
  form.addEventListener('input', (e) => update(e.target.matches('.field__input')));
  form.addEventListener('change', () => update(false));
  form.addEventListener('reset', () => setTimeout(() => update(true)));
  // The browser may have kept earlier entries (reload, back button).
  update(true);
  addEventListener('pageshow', () => update(true));

  // The ink of a selected card spreads from where it was pressed.
  form.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.offer');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
    card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
  });

  /* ----- Sending ----- */
  const reveal = (state) => {
    sent.dataset.state = state;
    sent.hidden = false;
    update(true);
    dispatchEvent(new CustomEvent('layoutchange'));
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ block: 'nearest', behavior: motionOn() ? 'smooth' : 'auto' });
  };
  const byEmail = (d) => {
    reveal('mail');
    location.href = links(d).mail;
  };
  const byService = async (d) => {
    const original = sendLabel.textContent;
    sendLabel.textContent = 'Sending';
    form.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: d.name,
          email: d.email,
          organization: d.org,
          topics: d.topics.join(', '),
          kind: d.kind,
          timeline: d.when,
          message: d.message,
          _subject: subject(d),
        }),
      });
      if (!res.ok) throw new Error(`Form service answered ${res.status}`);
      reveal('sent');
    } catch (err) {
      // The service could not be reached: fall back to the visitor's own email app.
      console.error(err);
      byEmail(d);
    } finally {
      sendLabel.textContent = original;
      form.removeAttribute('aria-busy');
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Spaces alone are not a name or a description.
    const blank = [field('name'), field('message')].find((el) => !el.value.trim());
    if (blank) {
      blank.value = '';
      blank.reportValidity();
      return;
    }
    if (form.getAttribute('aria-busy') === 'true') return;
    const trap = field('_gotcha');
    if (trap && trap.value) return;
    const d = read();
    if (endpoint) byService(d);
    else byEmail(d);
  });

  /* ----- Copy the request as text ----- */
  if (copyBtn && copyLabel && raw) {
    const original = copyLabel.textContent;
    let timer = 0;
    const say = (text) => {
      copyLabel.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { copyLabel.textContent = original; }, 1800);
    };
    copyBtn.addEventListener('click', () => {
      const text = letter(read());
      const select = () => {
        raw.hidden = false;
        raw.value = text;
        raw.focus();
        raw.select();
        say('Selected, now copy');
        dispatchEvent(new CustomEvent('layoutchange'));
      };
      if (!navigator.clipboard) return select();
      navigator.clipboard.writeText(text).then(() => say('Copied'), select);
    });
  }
}

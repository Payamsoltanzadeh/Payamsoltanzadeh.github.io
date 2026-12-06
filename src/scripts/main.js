// Entry point. Each part is independent: if one fails, the others still run.
import { initPage } from './page.js';
import { initField } from './field.js';
import { initCompare } from './compare.js';
import { initLorenz } from './lorenz.js';
import { initCollab } from './collab.js';

const safely = (fn) => {
  try { fn(); } catch (err) { console.error(err); }
};

safely(initPage);
safely(() => initCollab(document.querySelector('[data-collab]')));
window.__siteReady = true;

// The canvases wait for a quiet moment so the text is on screen first.
const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 60));
idle(() => {
  safely(() => initField(document.querySelector('[data-field]'), document.querySelector('[data-hero]')));
  safely(() => initCompare(document.querySelector('[data-compare]')));
  safely(() => initLorenz(document.querySelector('[data-lorenz]')));
});

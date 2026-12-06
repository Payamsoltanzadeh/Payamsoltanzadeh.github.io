/*
  A synthetic, purely illustrative dose model. It is NOT patient data and NOT thesis output.

  Picture a cross-section: an elliptical outline, a target, and seven beams that cross at the target.
  Model coordinates: x runs from about -1.5 to 1.5, y from -1 to 1. The result is between 0 and 1.
*/

const BODY = { a: 1.36, b: 0.86 };
export const TARGET = { x: 0.3, y: -0.06 };
const BEAMS = [-78, -30, 14, 62, 108, 156, 206].map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return [Math.cos(rad), Math.sin(rad)];
});

/** How far inside the outline a point is: 1 on the edge, 0 at the center, above 1 outside. */
export const bodyEdge = (x, y) => (x * x) / (BODY.a * BODY.a) + (y * y) / (BODY.b * BODY.b);

export function dose(x, y) {
  const e = bodyEdge(x, y);
  if (e >= 1) return 0;
  const dx = x - TARGET.x;
  const dy = y - TARGET.y;
  let beams = 0;
  for (const [ux, uy] of BEAMS) {
    const along = dx * ux + dy * uy; // distance along the beam
    const across = dy * ux - dx * uy; // distance from the beam axis
    beams += Math.exp(-(across * across) / 0.022) * Math.exp(-0.42 * (along + 1.3));
  }
  const d = 0.17 * beams + 0.42 * Math.exp(-(dx * dx + dy * dy) / 0.075);
  return Math.min(1, d) * Math.min(1, (1 - e) / 0.1);
}

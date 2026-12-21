// Original parametric study in centimetres. +Y is up, +Z faces the viewer.
// Each vertex stores a position, a unit normal, reflectance, rim and two joint weights.
export const STRIDE = 11;
export const TAU = 2 * Math.PI;
export const {sin, cos, abs, exp, pow, min, max, sqrt} = Math;
export const clamp = v => max(0, min(1, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function unit(v) {
  const r = 1/(Math.hypot(...v) || 1);
  return v.map(c=>c*r);
}
export const joint = {
  base:0, body:1, head:2, jaw:3, eyes:4, right:5, left:8,
  rightFingers:11, leftFingers:15, count:19
};
export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  };
}

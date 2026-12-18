// The framebuffer and every sprite use the same four inks.
export const ink = ['#100f20', '#544064', '#f08258', '#ffe4aa'];
export const { round: R, floor: F, cos, sin, sqrt, abs, PI } = Math;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
export function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export let ctx;
export function target(canvas) {
  ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
}
export function sprite(w, h, paint) {
  const prev = ctx,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  target(c);
  paint();
  ctx = prev;
  return c;
}
export function blit(image, x, y) {
  ctx.drawImage(image, R(x), R(y));
}
export function rect(x, y, w, h, c) {
  ctx.fillStyle = ink[c];
  ctx.fillRect(R(x), R(y), R(w), R(h));
}
export function dot(x, y, c) {
  rect(x, y, 1, 1, c);
}
export function line(x, y, u, v, c) {
  x = R(x);
  y = R(y);
  u = R(u);
  v = R(v);
  const n = Math.max(abs(u - x), abs(v - y));
  if (!n) return dot(x, y, c);
  for (let i = 0; i <= n; i++) dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, c);
}
export function path(points, c) {
  for (let i = 2; i < points.length; i += 2) line(points[i - 2], points[i - 1], points[i], points[i + 1], c);
}
export function oval(x, y, rx, ry, c) {
  rx = R(rx);
  ry = R(ry);
  for (let i = -ry; i <= ry; i++) {
    const w = R(rx * sqrt(1 - (i * i) / (ry + 0.25) ** 2));
    rect(x - w, y + i, 2 * w + 1, 1, c);
  }
}
export function ring(x, y, rx, ry, c) {
  const n = 7 * Math.max(rx, ry);
  for (let i = 0; i < n; i++) dot(x + cos((i * 2 * PI) / n) * rx, y + sin((i * 2 * PI) / n) * ry, c);
}
export function box(x, y, w, h, c, b = 2) {
  for (let i = 0; i < b; i++) {
    rect(x + b - i, y + i, w - 2 * b + 2 * i, 1, c);
    rect(x + b - i, y + h - 1 - i, w - 2 * b + 2 * i, 1, c);
  }
  rect(x, y + b, w, h - 2 * b, c);
}
export function stamp(x, y, rows, colors = [0, 1, 2, 3], flip = false) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++)
      if (row[i] !== '.') dot(x + (flip ? row.length - 1 - i : i), y + j, colors[row[i]]);
  }
}
export function local(x, y, fn, flip = false) {
  ctx.save();
  ctx.translate(R(x), R(y));
  if (flip) ctx.scale(-1, 1);
  fn();
  ctx.restore();
}
export const dither = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(x & 3) + 4 * (y & 3)] / 16;
export function tone(x, y, v) {
  const n = F(v);
  return clamp(n + (dither(x, y) < v - n ? 1 : 0), 0, 3);
}

import { R, F, PI, sin, ease, ctx, dot, rect, oval, local, dither, rng } from './pixels.js';
import { text, width } from './type.js';
import { alien, saucer } from './world.js';

export const introDuration = 3;
const title = 'ТИХАЯ ОРБИТА';
const subtitle = 'ТРЁХНОГИЕ САДОВНИКИ';
export const introCaption = 'Тихая орбита. Трёхногие садовники.';

function scaled(x, y, scale, draw) {
  local(x, y, () => {
    ctx.scale(scale, scale);
    draw();
  });
}

// A wide opening shot: the same characters and ship as in the landing, seen up close.
export function drawIntro(w, h, t, space) {
  const cx = R(w / 2),
    horizon = R(h * 0.785);
  const scale = F(Math.min(w / 58, h / 64));
  const shipScale = F(Math.min(w / 69, h / 95));
  const shipY = R(h * 0.48 + 3 * sin(4 * t));
  const sway = R(5 * sin(t * 2));
  const open = R((ease((t - (introDuration - 0.4)) / 0.4) * h) / 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, F(h / 2) - open);
  ctx.rect(0, F(h / 2) + open, w, h);
  ctx.clip();
  space(t, true);

  // Dithered cone of light with rising dust motes.
  const rand = rng(712);
  for (let y = shipY - 2 * shipScale; y < horizon; y++) {
    const p = (y - shipY) / (horizon - shipY);
    const half = R((5 + p * 11) * shipScale);
    const center = cx + R(sway * (1 - p));
    for (let i = -half; i <= half; i++) {
      if (dither(i, y) < 0.48 - p * 0.32) dot(center + i, y, 1);
    }
    if (y % 3 === 0) {
      dot(center - half, y, 2);
      dot(center + half, y, 2);
    }
    if (rand() > 0.58) dot(center + (rand() * 2 - 1) * half, y - ((t * 13) % 8), 3);
  }
  scaled(cx + sway, shipY, shipScale, () => saucer(t));
  const ground = (x) => horizon + R(h * 0.064 * ((x - cx) / cx) ** 2);
  for (let x = 0; x < w; x++) {
    const y = ground(x);
    rect(x, y, 1, h - y, 0);
    rect(x, y, 1, 2, 2);
    if (rand() > 0.4) dot(x, y, 3);
    for (let k = 2; k < 14; k++) if (rand() > k / 13) dot(x, y + k, 1);
  }
  for (const dir of [-1, 1, 0]) {
    const size = dir ? scale - 1 : scale;
    const x = cx + dir * scale * (16 + t);
    const y = ground(x) + size;
    oval(x, y, size * 9, size, 0);
    scaled(x, y, size, () => alien(t * 0.82 + dir, true));
  }

  const portrait = h > w * 1.15;
  const titleLines = portrait ? title.split(' ') : [title];
  const titleScale = portrait ? F(Math.min(w / 42, h / 86)) : Math.min(F(w / 81), R(h / 67));
  titleLines.forEach((word, i) => {
    const x = cx - R((width(word) * titleScale) / 2);
    const y = R(h * 0.168 + (portrait ? i * 10 - 9 : -3.5) * titleScale);
    for (const [offset, color] of [
      [1, 1],
      [0.5, 2],
      [0, 3],
    ]) {
      scaled(x, y + offset * titleScale, titleScale, () => text(0, 0, word, color));
    }
  });
  const subScale = Math.min(F(w / 143), R(h / 162));
  const spacing = w / subScale < 158 ? 1 : 2;
  const edge = R((width(subtitle, spacing) * subScale) / 2);
  const baseline = R(h * 0.905);
  scaled(cx - edge, baseline - 3 * subScale, subScale, () => text(0, 0, subtitle, 2, spacing));
  for (const dir of [-1, 1]) {
    const u = cx + (edge + 12) * dir;
    rect(u - 2, baseline, 5, 1, 2);
    rect(u, baseline - 2, 1, 5, 2);
    dot(u, baseline, 3);
    rect(u + dir * 6, baseline, dir * Math.min(42, cx - edge - 25), 1, 1);
  }
  if (open) {
    rect(0, F(h / 2) - open - 1, w, 1, 2);
    rect(0, F(h / 2) + open, w, 1, 2);
  }
  ctx.restore();
}

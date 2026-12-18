import { R, F, PI, sin, ease, ctx, dot, rect, oval, local, dither, rng } from './pixels.js';
import { text, width } from './type.js';
import { alien, saucer } from './world.js';

export const introDuration = 3;
export const introCaption = 'Elite, где ничего не делаешь';
const [title, secondLine] = introCaption.toUpperCase().split(', ');

function scaled(x, y, scale, draw) {
  local(x, y, () => {
    ctx.scale(scale, scale);
    draw();
  });
}

// A wide opening shot: the same characters and ship as in the landing, seen up close.
export function drawIntro(w, h, t, space) {
  const cx = R(w / 2),
    horizon = R(h * 0.83);
  const scale = F(Math.min(w / 58, h / 64));
  const shipScale = F(Math.min(w / 69, h / 95));
  const shipY = R(h * 0.515 + 3 * sin(4 * t));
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

  const sky = h * 0.515 - 21 * shipScale - 3;
  const spacing = w < 340 ? 1 : 2;
  const lineWidth = width(secondLine, spacing);
  const small = Math.min(F((w - 32) / lineWidth), R(h / 160));
  const large = F(Math.min(w / 40, (sky - 7 * small) / 11));
  const top = R((sky - 9.5 * large - 7 * small) / 2);
  const left = cx - R((width(title, 2) * large) / 2);
  for (const [offset, color] of [
    [1, 1],
    [0.5, 2],
    [0, 3],
  ]) {
    scaled(left, top + offset * large, large, () => text(0, 0, title, color, 2));
  }
  scaled(cx - (lineWidth * small) / 2, top + 9.5 * large, small, () => {
    text(0, 0, secondLine, 2, spacing);
  });
  if (open) {
    rect(0, F(h / 2) - open - 1, w, 1, 2);
    rect(0, F(h / 2) + open, w, 1, 2);
  }
  ctx.restore();
}

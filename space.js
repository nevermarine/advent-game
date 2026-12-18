import {
  R,
  F,
  cos,
  sin,
  sqrt,
  abs,
  clamp,
  PI,
  rng,
  rect,
  dot,
  line,
  path,
  box,
  oval,
  stamp,
  sprite,
  blit,
  local,
  tone,
  dither,
} from './pixels.js';
import { journey } from './timeline.js';

const noiseRand = rng(487);
const field = Float32Array.from({ length: 65536 }, noiseRand);
const at = (x, y) => field[(x & 255) + 256 * (y & 255)];
export function noise(x, y) {
  const a = F(x),
    b = F(y),
    u = x - a,
    v = y - b;
  return (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v;
}

function gasGiant(r, seed) {
  const w = 2 * r + 1;
  return sprite(w, w, () => {
    const rand = rng(seed);
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = sqrt(x * x + y * y) / r;
        if (d > 1) continue;
        const z = sqrt(1 - d * d),
          u = (x * 0.94 - y * 0.342) / r,
          v = (x * 0.342 + y * 0.94) / r;
        // Project turbulent bands onto the sphere, with little cyclones at the boundaries.
        const lon = Math.atan2(u, z),
          lat = Math.asin(clamp(v, -1, 1));
        const a = lon * 2 + seed,
          b = lat * 6 + 31;
        const eddy = noise(3 * a, b * 2) - 0.5;
        const q =
          b +
          0.28 * noise(a * 2, b * 1.7) +
          0.09 * noise(a * 6, b * 5) +
          0.18 * eddy +
          0.04 * noise(a * 12, b * 20) +
          0.19 * z;
        const cloud = noise(a * 0.65 + eddy * 0.3, q * 2.7) * 0.7 + noise(a * 4 + eddy, q * 9) * 0.3;
        const stripe = sin(q * 3.1 + sin(q * 2)) * 0.21 + sin(q * 9) * 0.09;
        const light = (-x * 0.77 - y * 0.67) / r + z * 0.13;
        let value = light * 2.55 + 0.58 + stripe + (cloud - 0.5) * 1.95 + (rand() - 0.5) * 0.24;
        if (light < -0.14) value = 0.04 + Math.max(0, cloud - 0.59) * 1.7 + stripe * 0.3;
        if (light < -0.37) value *= 0.55;
        if (d > 0.966) value = Math.max(value, light * 2.9 + 1.12);
        if (d > 1 - 1.3 / r) value = light > -0.05 ? 3 : light > -0.42 ? 2 : 1;
        // Keep solid fields of ink between halftone transitions.
        let f = value - F(value);
        value = F(value) + clamp((f - 0.25) * 2);
        dot(x + r, y + r, tone(x, y, value));
      }
  });
}

function saturn(r, seed) {
  const planet = gasGiant(r, seed),
    w = R(r * 2.1),
    h = R(r * 1.06);
  return sprite(2 * w + 1, 2 * h + 1, () => {
    const rand = rng(seed * 15);
    const angle = -0.354,
      ca = cos(angle),
      sa = sin(angle);
    function belt(front) {
      for (let y = -h; y <= h; y++)
        for (let x = -w; x <= w; x++) {
          const u = (x * ca + y * sa) / r,
            v = (-x * sa + y * ca) / r / 0.218;
          if (v >= 0 !== front) continue;
          const d = sqrt(u * u + v * v);
          if (d > 2.04 || d < 1.17) continue;
          let c = -1;
          if (d < 1.29) c = rand() < 0.52 ? 1 : -1;
          else if (d < 1.33) c = 2;
          else if (d < 1.36) c = 0;
          else if (d < 1.57) c = 2.52 + 0.45 * sin(d * 132);
          else if (d < 1.63) c = 3;
          else if (d < 1.69) c = 0;
          else if (d < 1.79) c = 2.28;
          else if (d < 1.815) c = 3;
          else if (d > 1.875 && d < 1.903) c = 2;
          else if (d > 1.96 && d < 1.98) c = 1;
          else if (rand() < 0.15) c = rand() < 0.8 ? 1 : 2;
          if (c < 0) continue;
          if (c > 0) {
            c += rand() * 0.45 - 0.3;
            if (u > 0.3 && v < 0.4) c -= clamp((0.4 - v) * 1.7) * 1.3;
            if (u < -0.7) c += 0.32;
          }
          dot(w + x, h + y, clamp(R(c), 0, 3));
        }
    }
    belt(false);
    blit(planet, w - r, h - r);
    belt(true);
    for (let i = 0; i < 220; i++) {
      const a = rand() * 6.28,
        d = 1.84 + rand() * 0.26,
        u = r * d * cos(a),
        v = r * d * sin(a) * 0.218;
      if (v < 0 && abs(u) < r) continue;
      dot(w + u * ca - v * sa, h + u * sa + v * ca, rand() < 0.15 ? 3 : 1);
    }
  });
}
function moon(r, seed) {
  return sprite(2 * r + 1, 2 * r + 1, () => {
    const rand = rng(seed);
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = sqrt(x * x + y * y) / r;
        if (d > 1) continue;
        let v = ((-x * 0.92 - y * 0.38) / r) * 2.6 + sqrt(1 - d * d) * 0.34 + 0.42;
        v += noise(x / 4, y / 3) * 1.35 - 0.8 + (rand() - 0.5) * 0.65;
        if (d > 1 - 0.9 / r) v = Math.max(v, x < 0 ? 3 : 1);
        dot(x + r, y + r, tone(x, y, v));
      }
    for (let i = 0; i < 9; i++) {
      const x = r - rand() * 0.72 * r,
        y = r + (0.5 - rand()) * r * 1.2,
        w = 1 + rand() * r * 0.12;
      oval(x, y + 1, w, w, 2);
      oval(x, y, w, w, x < r * 0.57 ? 1 : 0);
    }
  });
}

// Continents and lit settlements on the night side of the silicon world.
function basalt(r) {
  const rand = rng(317);
  return sprite(2 * r + 1, 2 * r + 1, () => {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const a = x / r,
          b = y / r,
          d = sqrt(a * a + b * b);
        if (d > 1) continue;
        const z = sqrt(1 - d * d),
          light = -a * 0.91 - b * 0.41 - z * 0.31;
        const u = Math.atan2(a, z) * 4 + 2,
          v = Math.asin(b) * 4;
        const terrain =
          noise(u + 0.9 * noise(u * 2, v), v) * 0.55 +
          noise(u * 3, v * 3) * 0.22 +
          noise(u * 7, v * 7) * 0.14 +
          rand() * 0.09;
        const land = terrain > 0.488;
        let val = 0.6 + light * 2.7 + (land ? 0.6 : -0.32) + 0.35 * noise(u * 6, v * 17);
        if (light < -0.04) {
          val = land ? 0.06 + clamp((terrain - 0.51) * 5) * 0.8 : 0;
          if (terrain > 0.47 && terrain < 0.535 && noise(u * 1.35, v * 1.25) > 0.59 && rand() < 0.26)
            val = rand() > 0.42 ? 2 : 3;
        }
        if (d > 0.966) val = Math.max(val, light * 2.5 + 1);
        if (d > 1 - 1.6 / r) val = light > -0.12 ? 3 : light > -0.45 ? 2 : 1;
        dot(x + r, y + r, tone(x, y, val));
      }
  });
}
function deepSpace(w, h) {
  return sprite(w, h, () => {
    const rand = rng(54);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const l = y / h - 0.62 + (0.4 * x) / w + sin(x * 0.018) * 0.09;
        const cloud =
          noise(x / 54, y / 43) * 0.45 +
          noise(x / 20, y / 16) * 0.28 +
          noise(x / 8, y / 6) * 0.17 +
          noise(x / 3, y / 2) * 0.1;
        const mass = (cloud - 0.397 - abs(l) * 0.74) * 1.22;
        if (mass > 0 && rand() < mass * (0.28 + 1.23 * dither(x, y))) dot(x, y, 1);
      }
  });
}
function galaxy(size) {
  return sprite(size * 2, size, () => {
    const rand = rng(762);
    for (let i = 0; i < size * 32; i++) {
      const r = rand() ** 1.5,
        a = (i % 2) * PI + r * 6 + rand() * 0.85;
      const u = (r * cos(a) + (rand() - 0.5) * 0.24) * size * 0.87,
        v = (r * sin(a) + (rand() - 0.5) * 0.32) * size * 0.25;
      dot(
        size + u * 0.93 + v * 0.37,
        size * 0.5 - u * 0.37 + v * 0.93,
        r < 0.2 ? (rand() < 0.38 ? 3 : 2) : rand() > 0.88 + r * 0.13 ? 2 : 1,
      );
    }
  });
}
function star(x, y, c, size) {
  if (size > 0) {
    line(x - size, y, x + size, y, c - 1);
    line(x, y - size - 1, x, y + size + 1, c - 1);
    if (size > 1) {
      dot(x - 1, y, c);
      dot(x + 1, y, c);
      dot(x, y - 1, c);
      dot(x, y + 1, c);
    }
  }
  dot(x, y, c);
}

export function makeSpace(w, h, compact) {
  const rand = rng(10403),
    spread = w + 80;
  const stars = Array.from({ length: F((w * h) / 141) }, () => ({
    x: rand() * spread,
    y: rand() * h,
    phase: rand() * 7,
    speed: 0.45 + rand() * 1.7,
    lit: rand(),
  }));
  const dust = deepSpace(spread, h),
    swirl = galaxy(R(Math.min(w * 0.085, 46)));
  const r = R(Math.min(h * (compact ? 0.207 : 0.295), w * (compact ? 0.247 : 0.148)));
  const worlds = [saturn(r, 7), basalt(R(r * 1.14))];
  const satellite = moon(R(r * 0.24), 118),
    rock = moon(R(r * 0.115), 33);
  return (t, starsOnly = false) => {
    rect(0, 0, w, h, 0);
    const { jump, warp } = journey(t);
    const scroll = R(t * 0.68 + jump * 96) % spread;
    blit(dust, -scroll, 0);
    if (scroll > 80) blit(dust, spread - scroll, 0);
    for (const s of stars) {
      let x = (s.x - (t + jump * 180) * s.speed) % spread;
      if (x < 0) x += spread;
      if (warp > 0.1) rect(x, s.y, warp * 12 * s.speed, 1, 1);
      const flicker = sin(t * 1.7 + s.phase);
      const c = s.lit < 0.49 ? 1 : s.lit < 0.77 ? 2 : 3;
      if (s.lit > 0.965) star(x, s.y, 3, flicker > 0.6 ? 2 : 1);
      else if (c > 1 || flicker > -0.84) dot(x, s.y, flicker < -0.7 ? Math.max(1, c - 1) : c);
    }
    if (starsOnly) return;
    const cycle = (v, m) => ((v % m) + m) % m;
    blit(
      swirl,
      cycle(w * 0.53 - t * 3.1 - jump * 122, w + swirl.width) - swirl.width / 2,
      h * 0.175 - swirl.height / 2,
    );
    const shuttleX = w + 62 - (((t + 53) % 66) * (w + 148)) / 66;
    const shuttleY = h * (compact ? 0.495 : 0.346) + (shuttleX - w * 0.6) * 0.07 + 9 * sin(t * 0.4);
    local(shuttleX, shuttleY, () => shuttle(t));
    const shift = jump - F(jump);
    for (const delta of shift === 0 ? [0] : [0, 1]) {
      const sx = (delta - shift) * w,
        index = (F(jump) + delta) % 2;
      blit(
        satellite,
        sx + w * (compact ? 0.73 : 0.703) - satellite.width / 2 + sin(t * 0.042) * w * 0.049,
        h * (compact ? 0.169 : 0.25) - satellite.height / 2 + sin(t * 0.085) * 4,
      );
      blit(rock, sx + w * 0.875 - rock.width / 2 + cos(t * 0.066) * 9, h * 0.56 + sin(t * 0.09) * 6);
      const cx = (delta - shift) * w * 1.1 + w * (compact ? 0.399 : 0.312) + cos(0.046 * t + 1) * w * 0.034,
        cy = h * (compact ? 0.37 : 0.49) + sin(t * 0.085) * 4;
      const giant = worlds[index];
      blit(giant, cx - F(giant.width / 2), cy - F(giant.height / 2));
    }
    traffic(w, h, t, compact);
  };
}

function exhaust(x, y, length, t, seed) {
  const n = length + R(2 * sin(t * 24 + seed));
  rect(x, y - 1, n * 0.64, 3, 1);
  rect(x, y, n, 1, 2);
  rect(x, y - 1, n * 0.35, 3, 2);
  rect(x, y, n * 0.56, 1, 3);
  rect(x + n + 3, y, 2, 1, 1);
}

function cruiser(t) {
  box(11, 10, 46, 13, 0);
  box(25, 4, 22, 10, 0);
  box(50, 6, 25, 20, 0);
  for (let i = 0; i < 7; i++) rect(11 - 2 * i, 10 + i, 18, 6, 0);
  // Long-haul tug. Spine and antennae, recessed freight bays, armoured prow.
  for (const [x, y] of [
    [34, 1],
    [39, -2],
    [53, 3],
    [59, 0],
    [61, 5],
  ]) {
    line(x, y, x, 12, 1);
    dot(x, y, 3);
    rect(x - 1, 7, 3, 5, 2);
  }
  dot(39, -3, sin(t * 4) > 0 ? 2 : 1);
  path([58, 6, 66, 2, 68, 2, 65, 11], 2);
  for (let i = 0; i < 6; i++) rect(59 + i, 6 - i * 0.5, 5, 6, 1);
  box(25, 7, 43, 17, 0);
  box(28, 6, 23, 10, 1);
  box(31, 4, 12, 6, 2, 1);
  rect(31, 5, 10, 2, 3);
  rect(32, 7, 7, 1, 0);
  rect(40, 7, 2, 1, 0);
  box(23, 9, 47, 10, 2);
  rect(20, 12, 50, 7, 1);
  for (let j = 0; j < 2; j++) {
    const y = 8 + 10 * j;
    exhaust(72, y + 3, 23 - j * 5, t, j * 2);
    box(54, y - 1, 20, 9, 0);
    box(52, y, 19, 7, 1);
    rect(55, y, 12, 1, 3);
    rect(57, y + 1, 10, 2, 2);
    rect(69, y + 1, 2, 5, 2);
    rect(72, y + 1, 1, 5, 3);
    rect(54, y + 4, 10, 1, 0);
    rect(57, y + 5, 4, 1, 2);
    for (let k = 0; k < 3; k++) rect(63 + 2 * k, y + 3, 1, 3, 0);
  }
  box(14, 12, 45, 11, 0);
  box(15, 11, 40, 9, 1);
  for (let i = 0; i < 4; i++) {
    const x = 22 + 8 * i;
    rect(x, 10, 7, 9, 0);
    rect(x, 10, 6, 7, 2);
    rect(x, 10, 6, 2, 3);
    rect(x, 14, 6, 3, 1);
    rect(x + 1, 16, 2, 1, 0);
    rect(x + 1, 19, 4, 1, 3);
    rect(x + 1, 21, 6, 1, 1);
  }
  path([0, 17, 13, 11, 26, 11, 21, 17], 3);
  for (let i = 0; i < 6; i++) rect(12 - i * 2, 12 + i, 14, 1, i < 3 ? 3 : 2);
  rect(0, 18, 21, 3, 1);
  rect(2, 18, 8, 1, 3);
  rect(3, 21, 16, 1, 0);
  rect(8, 15, 10, 2, 0);
  rect(8, 15, 5, 1, 3);
  rect(14, 15, 3, 1, 2);
  rect(15, 18, 4, 1, 2);
  rect(12, 21, 5, 2, 1);
  rect(4, 23, 9, 1, 1);
  rect(4, 23, 2, 1, 2);
  rect(27, 23, 20, 1, 1);
  rect(34, 24, 11, 1, 1);
  rect(31, 24, 1, 3, 2);
  rect(52, 16, 6, 2, 2);
  dot(48, 22, sin(t * 7) > 0 ? 3 : 2);
}
function skiff(t) {
  rect(-4, 0, 9, 2, 1);
  rect(-1, -1, 5, 2, 2);
  rect(-4, 0, 6, 1, 3);
  line(-1, -1, 3, -3, 3);
  rect(2, 1, 3, 1, 2);
  dot(4, -2, 2);
  dot(4, 2, 2);
  rect(5, 0, 6 + sin(t * 23) * 2, 1, 2);
  rect(5, 0, 2, 1, 3);
}
function shuttle(t) {
  exhaust(38, 7, 17, t, 0);
  exhaust(39, 14, 12, t, 1);
  box(24, 5, 16, 13, 0);
  box(10, 6, 19, 10, 0);
  for (let i = 0; i < 10; i++) {
    rect(25 + i, 10 - i, 4 + i * 0.4, 4 + i, 0);
    rect(25 + i, 11 - i, 3 + i * 0.3, 3 + i, i > 5 ? 2 : 1);
    rect(25 + i, 11 - i, 3, 1, 3);
  }
  box(1, 9, 38, 7, 0);
  box(3, 10, 33, 5, 1);
  rect(4, 10, 22, 2, 3);
  rect(6, 12, 22, 1, 2);
  rect(32, 7, 4, 2, 2);
  for (let i = 0; i < 6; i++) rect(10 + i * 3, 13, 2, 1, 3);
  rect(31, 11, 6, 3, 0);
  rect(35, 12, 3, 1, 2);
  stamp(7, 5, ['....0000000', '...03333330', '..033222220', '.0300000000', '03233331111']);
  path([20, 15, 28, 21, 32, 21, 28, 16], 1);
  line(22, 16, 29, 20, 2);
}
function traffic(w, h, t, compact) {
  const range = w + 156;
  // Let the first saucer clear the flight path before the freighter enters.
  const entry = w * 0.39 * clamp(1 - t / 16);
  const x = ((((w * (compact ? 0.56 : 0.609) + entry + 116 - t * 5.25) % range) + range) % range) - 116;
  const y =
    h * (compact ? 0.57 : 0.43) -
    clamp((300 - h) / 73) * 17 * Number(compact) +
    sin(t * 0.15) * 4 +
    (w * 0.6 - x) * 0.075;
  local(x, y, () => cruiser(t));
  local(x + 26, y + 40 + sin(t) * 2, () => skiff(t));
  local(x + 4, y + 34 + cos(t * 0.7), () => skiff(t + 1));
  for (let i = 0; i < 3; i++) {
    const x = ((t * 12 + w * 0.156) % (w + 120)) - 50 - i * 15;
    local(x, h * 0.874 - (x - w * 0.1) * 0.056 + i * (i === 2 ? -4 : 7) + sin(t + i), () => skiff(t + i), true);
  }
  for (let i = 0; i < 5; i++) {
    const x = ((t * (17 + 3 * i) + i * 161) % (w + 100)) - 50;
    const y = (0.22 + i * 0.147) * h - x * 0.125;
    rect(x - 12, y, 12, 1, 1);
    rect(x - 4, y, 4, 1, 2);
    dot(x, y, 3);
  }
}

import {
  R,
  F,
  cos,
  sin,
  PI,
  clamp,
  ease,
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
} from './pixels.js';
import { noise } from './space.js';
import { journey } from './timeline.js';

const messages = [
  [0, 'На посадку заходят', 'трёхногие пришельцы.'],
  [5, 'Из тарелки выходят', 'трое садовников.'],
  [9, 'Трёхногие высаживают', 'инвазивные пальмы.'],
  [26, 'Пальмы прижились.', 'Трёхногие улетают.'],
  [30, 'На посадку заходит', 'корабль землян.'],
  [37, 'Земляне разводят', 'двухголовых жирафов.'],
  [45, 'Жирафы-мутанты поедают', 'инвазивные пальмы.'],
  [55, 'На орбите появился', 'Санта-Терминатор.'],
  [60, 'Всем по подарку!', 'Внутри — жидкое железо.'],
  [68, 'Жирафы сыты.', 'Пальм больше нет.'],
  [73, 'Переход в новый сектор.', 'Курс не меняется.'],
  [79, 'Обнаружены кремниевые', 'формы жизни.'],
  [85, 'Глайдеры строят завод', 'по производству пряников.'],
  [95, 'Вторая фабрика выпускает', 'праздничный эггног.'],
  [104, 'Пряники и эггног', 'готовы к отправке.'],
  [110, 'Санта-Терминатор', 'снова на орбите.'],
  [115, 'Санта раздаёт подарки', 'из жидкого железа.'],
  [124, 'Глайдеры ушли на обед.', 'Заводы работают.'],
  [129, 'Переход в новый сектор.', 'Всё спокойно.'],
];
export function report(t) {
  const { phase, sector } = journey(t);
  return { sector, lines: messages.findLast((m) => phase >= m[0]).slice(1) };
}

function terrain(w, h, ground, seed) {
  const rand = rng(seed);
  const rocks = [];
  for (let i = 0; i < 32; i++) rocks.push([rand() * w, rand() * h, rand() * 11 + 2]);
  return sprite(w, h, () => {
    for (let x = 0; x < w; x++) {
      const top = ground(x),
        dist = (x - w * 0.72) / w;
      if (top >= h + 10) continue;
      const peak = R((noise(x / 14, seed) * 0.6 + noise(x / 6, seed) * 0.4) ** 3 * 15);
      rect(x, top - peak, 1, peak + 1, 1);
      if (peak > 1 && ground(x - 1) - R(noise((x - 1) / 14, seed) ** 3 * 15) > top - peak)
        rect(x, top - peak, 1, 2, 2);
      for (let y = top; y < h; y++) {
        const dy = y - top;
        const depth = dy / Math.max(1, h / 310);
        let v = 2.59 - depth * 0.091 - dist * 2.5;
        v += 1.55 * (noise(x * 0.05, y * 0.15) - 0.5) + 1.2 * (noise(x * 0.14, y * 0.42) - 0.5) + rand() * 0.45;
        if (dy <= 1) v = 3;
        if (dy > 3 && dy < 6) v -= 0.38;
        if (seed === 14) v -= dy < 2 ? 0 : 0.65;
        if (h > 350 && depth > 26) {
          const lights = noise(x / 20, y / 8) * 0.6 + noise(x / 7, y / 5) * 0.4;
          if (lights > 0.68 && rand() < 0.19) v = lights > 0.76 ? 2 : 1;
        }
        dot(x, y, tone(x, y, clamp(v, 0, 3)));
      }
    }
    for (const [x, y, r] of rocks)
      if (y > ground(x) + r * 0.5 + 3 && y < ground(x) + 26) {
        oval(x, y + 1, r, r * 0.32, 2);
        oval(x, y, r, r * 0.32, 0);
        oval(x + 1, y + 1, r * 0.8, r * 0.21, 1);
      }
    for (let i = 0; i < w; i++) {
      const x = F(rand() * w),
        y = ground(x) + 2 + F(rand() * rand() * 45);
      const r = 1 + F(rand() ** 3 * 5);
      if (y >= h) continue;
      rect(x - r, y, r * 3, 1, 0);
      rect(x - r + 1, y - 1, r, 1, 1);
      if (r > 2) {
        rect(x - r + 2, y - 2, r - 2, 1, 2);
        dot(x - r + 1, y - 1, 3);
      }
    }
  });
}
function palm(x, y, size, lean, t) {
  if (size <= 0) return;
  const h = R(size * 24),
    wind = sin(t * 1.6 + x);
  let tip;
  for (let i = 0; i < h; i++) {
    tip = R(x + (i / h) ** 1.6 * lean + (wind * i) / h);
    rect(tip - 1, y - i, 4, 1, 0);
    rect(tip - 1, y - i, i % 4 === 0 ? 1 : 2, 1, i % 4 === 0 ? 3 : 2);
    if (i % 4 === 1) rect(tip - 2, y - i, 4, 1, 1);
  }
  for (let j = 0; j < 7; j++) {
    const len = R((j === 0 ? 7 : 9 + (j % 3) * 2) * size),
      dir = j % 2 ? 1 : -1;
    for (let i = 0; i < len; i++) {
      const k = i / len;
      const u = tip + (j ? dir * i : i * 0.4 * wind),
        v = y - h + R(j ? (-sin(k * 2.9) * (5 - j * 0.4) + k * (j * 2 - 6) + wind * k) * size : -i);
      const n = k < 0.7 ? 4 : 2;
      rect(u, v, 1, n + 1, 0);
      rect(u, v - 1, 1, n, j < 3 ? 3 : 2);
      if (i % 3 === 0 && j > 0) rect(u, v + 1, 1, 2, j < 3 ? 2 : 1);
    }
  }
  rect(tip - 2, y - h + 1, 5, 3, 0);
  dot(tip - 1, y - h + 1, 3);
  dot(tip + 1, y - h + 2, 2);
}
export function alien(t, walking) {
  for (let i = -1; i < 2; i++) {
    const p = t * 8 + i * 2,
      x = i * 6 + (walking ? sin(p) * 2 : 0),
      y = walking ? -Math.max(0, cos(p)) * 3 : 0;
    const leg = [i, -7, i * 4, -5 + sin(p) * 0.8, x, y - 1, x + 1, y - 1];
    path(
      leg.map((v, j) => (j % 2 ? v : v + 1)),
      0,
    );
    path(leg, 3);
    rect(x - 1, y - 1, 3, 1, 2);
  }
  rect(-1, -9, 3, 2, 1);
  stamp(-6, -18 + sin(t * 4) * 0.7, [
    '....00000....',
    '..003333300..',
    '.03333333330.',
    '0333333332220',
    '0330000000220',
    '0300003300020',
    '0300003300020',
    '0220000000220',
    '.01222222210.',
    '..001111100..',
    '....01110....',
  ]);
}
export function saucer(t) {
  path([-9, -7, -13, 0, -16, 0, -13, 0, -11, -7], 2);
  path([10, -7, 14, 0, 17, 0], 3);
  oval(0, -12, 10, 9, 0);
  oval(0, -13, 9, 8, 2);
  oval(0, -12, 8, 8, 1);
  path([-7, -15, -5, -18, -3, -18], 3);
  rect(3, -16, 2, 3, 0);
  rect(2, -17, 4, 1, 0);
  oval(0, -9, 21, 6, 0);
  oval(0, -10, 20, 5, 2);
  oval(0, -11, 17, 3, 3);
  rect(-19, -9, 39, 3, 1);
  rect(-16, -6, 32, 1, 0);
  for (let i = -3; i <= 3; i++) rect(i * 5 - 1, -9, 3, 2, (F(t * 6) + i) % 4 === 0 ? 2 : 3);
  rect(-6, -4, 12, 2, 2);
  rect(-4, -2, 8, 2, 1);
}
function lander(t, flying) {
  if (flying)
    for (const x of [-10, 8]) {
      oval(x, 1, 3, 6 + sin(t * 20) * 2, 2);
      oval(x, -1, 1, 4, 3);
    }
  for (const x of [-12, 11]) {
    rect(x - 1, -7, 3, 7, 0);
    rect(x - 3, -1, 7, 1, 1);
  }
  box(-17, -18, 34, 13, 0);
  box(-16, -19, 32, 12, 1);
  box(-12, -25, 19, 12, 3, 3);
  rect(-9, -22, 13, 4, 0);
  rect(-8, -22, 5, 1, 2);
  rect(-1, -22, 4, 1, 2);
  rect(-16, -17, 32, 4, 2);
  rect(-15, -17, 9, 3, 3);
  rect(-5, -16, 10, 11, 0);
  rect(-4, -15, 8, 9, 1);
  rect(-4, -14, 8, 1, 2);
  rect(-4, -10, 8, 4, 0);
  rect(-15, -9, 6, 1, 3);
  rect(9, -9, 5, 1, 3);
  line(10, -18, 10, -29, 1);
  dot(10, -29, sin(t * 6) > 0 ? 3 : 2);
  for (let i = 0; i < 5; i++) rect(-5 - i, -5 + i, 11, 1, i % 2 ? 1 : 0);
}
function human(t) {
  stamp(-5, -15, [
    '...00000...',
    '..0333330..',
    '.033333330.',
    '.030000000.',
    '.030022210.',
    '.020001110.',
    '..0222220..',
    '.003333300.',
    '01032203030',
    '01033333030',
    '00033333020',
    '..0222220..',
  ]);
  for (let i = -1; i <= 1; i += 2) {
    rect(i * 2 - 1, -3, 3, 3, 3);
    rect(i * 2 - 1, -1 - R(sin(t * 5) * i), 4, 1, 1);
  }
}
function giraffe(t, eating) {
  for (let i = 0; i < 4; i++) {
    const x = i * 4 - 7,
      foot = x + sin(t * 5 + i * 2) * 2;
    line(x, -11, foot, -1, 2);
    line(x + 1, -11, foot + 1, -1, 3);
    rect(foot, -1, 3, 1, 0);
  }
  path([-7, -14, -11, -12, -12, -8], 2);
  rect(-13, -9, 2, 3, 1);
  oval(0, -13, 9, 5, 0);
  oval(0, -13, 8, 4, 2);
  rect(-6, -16, 12, 2, 3);
  for (let i = -6; i < 6; i += 4) rect(i, -14 + (i % 3), 2, 2, 1);
  for (let j = 0; j < 2; j++) {
    const chew = eating ? 1 + sin(t * 2 + j) : 0;
    const nx = R(2 + j * 10 + sin(t * 2 + j) * 2 + chew * 3),
      ny = R(-33 + j * 6 + sin(t * 4 + j) * 1.5 + chew * 4);
    for (let i = 0; i < 5; i++)
      line(j * 5 + i - 2, -14, nx - 2 + i, ny, i === 4 ? 0 : i === 3 ? 3 : i === 0 ? 1 : 2);
    for (let i = 1; i <= 3; i++) rect((j * 5 * (4 - i) + nx * i) / 4 - 1, (-14 * (4 - i) + ny * i) / 4, 2, 2, 1);
    stamp(nx - 4, ny - 7, [
      '..2..2....',
      '..3..3....',
      '2.3..3....',
      '.2333330..',
      '..330333..',
      '..23222230',
      '..22222330',
      '...210000.',
    ]);
  }
}
const gliders = [
  ['.x.', '..x', 'xxx'],
  ['x.x', '.xx', '.x.'],
  ['..x', 'x.x', '.xx'],
  ['x..', '.xx', 'xx.'],
];
function glider(t) {
  const cells = gliders[F(t * 4) % 4];
  for (let i = 0; i < 9; i++)
    if (cells[F(i / 3)][i % 3] === 'x') {
      const x = (i % 3) * 4 - 5,
        y = F(i / 3) * 4 - 12;
      rect(x - 1, y - 1, 5, 5, 0);
      rect(x, y, 3, 3, 3);
      dot(x + 1, y + 1, 2);
    }
}
function product(drink) {
  stamp(
    -4,
    -10,
    drink
      ? [
          '...333...',
          '...111...',
          '..32323..',
          '.3333333.',
          '.3222223.',
          '.3233323.',
          '.3222223.',
          '.3333333.',
          '.2222222.',
        ]
      : [
          '...222...',
          '..23332..',
          '..20202..',
          '...232...',
          '222222222',
          '232232232',
          '.2222222.',
          '..22322..',
          '.222.222.',
          '.33...33.',
        ],
  );
}
function factory(t, drink, progress) {
  if (!progress) return;
  const h = R(progress * 26);
  for (let i = 0; i < 2; i++) {
    const x = 4 + i * 9,
      y = -R((38 - i * 6) * progress);
    if (progress === 1)
      for (let k = 0; k < 6; k++) {
        const age = (t * 5 + 4 * k + i * 3) % 24;
        oval(x + 2 + age * 0.63 + sin(age), y - age, 1 + age / 8, 1 + age / 12, age < 7 ? 3 : 1);
      }
    rect(x - 1, y, 6, -y, 1);
    rect(x, y, 2, -y, 2);
    rect(x - 2, y, 8, 3, 3);
    rect(x - 1, y + 5, 6, 3, 0);
  }
  box(-19, -h, 38, h + 1, 1, 1);
  rect(-18, -h, 36, 2, 3);
  rect(-16, -h + 2, 2, h - 2, 2);
  for (let i = 0; i < 3; i++) {
    const x = -12 + i * 9;
    for (let j = 0; j < 9; j++) rect(x + j, -h - F(j / 2), 1, F(j / 2) + 1, 2);
    if (h > 15) {
      rect(x, -12, 7, 5, 0);
      rect(x + 1, -11, 2, 3, 3);
      rect(x + 4, -11, 2, 3, sin(t * 2 + i) > 0.1 ? 3 : 2);
    }
  }
  if (h > 19) {
    box(-9, -h - 1, 18, 14, 0);
    local(0, -h + 11, () => product(drink));
  }
  if (progress === 1) {
    rect(8, -5, 37, 5, 0);
    rect(9, -5, 36, 1, 2);
    for (let i = 0; i < 7; i++) rect(9 + i * 5 + (F(t * 8) % 5), -3, 3, 2, 1);
    for (let i = 0; i < 2; i++) local(11 + ((t * 8 + i * 14) % 28), -5, () => product(drink));
  }
}
function santa(t) {
  // Chrome skull, monocular scanner, hat and a jet sleigh.
  stamp(-10, -25, [
    '........22222.....',
    '......222222222...',
    '....222222222222..',
    '..22222222222222..',
    '.2222233333333333.',
    '.22..3333333333333',
    '333...1113333311..',
    '333...33000000030.',
    '.3....30220033010.',
    '......30220000010.',
    '......1111031333..',
    '.......33100111...',
    '.......30111113...',
    '.......31030303...',
    '......231111112...',
    '.....2222333322...',
  ]);
  rect(-6, -10, 13, 8, 2);
  rect(3, -10, 13, 3, 3);
  rect(9, -12, 4, 4, 1);
  rect(-18, -10, 8, 7, 1);
  rect(-15, -11, 2, 8, 3);
  rect(-19, -10, 10, 2, 2);
  rect(-32, -3, 15 + sin(t * 22) * 3, 1, 2);
  rect(-26, -4, 7, 3, 3);
  box(-20, -6, 40, 9, 2, 3);
  rect(-20, -6, 37, 2, 3);
  rect(-16, -1, 34, 2, 1);
  path([-17, 5, 20, 5, 24, 1, 24, -2, 21, -2], 3);
  line(17, -4, 21, -9, 2);
  rect(20, -10, 3, 3, 3);
}
function gifts(w, h, t, ground) {
  if (t < 0 || t > 15) return;
  const x = (t / 11) * (w + 96) - 48,
    y = h * 0.49 - 18 * sin(t * 0.4);
  if (t < 11) local(x, y, () => santa(t));
  for (let i = 0; i < 6; i++) {
    const u = w * (0.49 + i * 0.084),
      start = ((u + 48) * 11) / (w + 96),
      age = t - start;
    if (age < 0) continue;
    const top = h * 0.49 - 18 * sin(start * 0.4),
      end = ground(R(u));
    if (age < 1.6) {
      local(u, top + 8 + (end - top - 8) * (age / 1.6) ** 2, () => {
        rect(-5, -9, 11, 9, 0);
        rect(-4, -8, 9, 8, 2);
        rect(-5, -8, 11, 2, 3);
        rect(-1, -9, 2, 9, 3);
        path([0, -9, -3, -11, -3, -9, 3, -9, 3, -11, 0, -9], 2);
      });
    } else {
      const heat = clamp(1 - (age - 3) * 0.17);
      oval(u, end, 9, 2, heat > 0.25 ? 2 : 1);
      oval(u, end - 1, 6, 1, heat > 0.5 ? 3 : 2);
      for (let j = 0; j < (age - 1.6) * 6 && j < 17; j++) {
        const flow = sin(j * 0.45 + i) * 3;
        rect(u + flow, end + j, 3, 1, heat > 0.5 ? 2 : 1);
        dot(u + flow, end + j, heat > 0.5 ? 3 : 2);
      }
      for (let j = 0; j < 8; j++) {
        const z = ((age - 1.6) * 1.6 + j / 8) % 1;
        dot(u + sin(j * 3) * z * 9, end - z * (1 - z) * 36, 3);
      }
    }
  }
}

export function makeWorld(w, h, compact) {
  const cx = R(w * (compact ? 0.576 : 0.736)),
    span = Math.min(w * (compact ? 0.313 : 0.166), 104);
  const ground = (x) =>
    R(h * (compact ? 0.797 : 0.81) + h * 0.19 * ((x - cx) / (w * (compact ? 0.64 : 0.39))) ** 2);
  const surfaces = [terrain(w, h, ground, 29), terrain(w, h, ground, 14)];
  return (time) => {
    const { phase: t } = journey(time);
    // The first horizon is already in view when the title opens. Later ones rise into frame.
    const arrival = time < 3 ? 0 : 1 - ease(t / 3);
    const offset = (arrival + ease((t - 72) / 4) - ease((t - 76) / 4) + ease((t - 129) / 6)) * h * 0.27;
    local(0, offset, () => {
      blit(surfaces[t >= 76 ? 1 : 0], 0, 0);
      function actor(u, draw, lift = 0, flip = false) {
        const x = R(cx + span * u),
          y = ground(x);
        if (lift < 3) oval(x, y + 1, 7, 1, 1);
        local(x, y - lift, draw, flip);
      }
      if (t < 76) {
        const trees = [
          [-0.37, 10, 44, 1, -6],
          [0.26, 11, 49, 1.34, 6],
          [0.96, 12, 54, 0.96, 4],
          [0.58, 17, 51, 0.76, -4],
        ];
        for (const [u, start, end, size, bend] of trees) {
          const scale = (ease((t - start) / 2.5) - ease((t - end) / 2)) * size;
          if (scale > 0) actor(u, () => palm(0, 0, scale, bend, time));
          if (t > start - 1 && t < start) {
            const progress = t - start + 1;
            actor(u, () => oval((1 - progress) * 19, -7 * (1 - progress) - sin(progress * PI) * 7, 2, 1, 3));
          }
          if (t > end && t < end + 2)
            actor(u, () => {
              for (let i = 0; i < 8; i++) {
                const fall = (t - end + i * 0.31) % 1;
                rect(bend + sin(i * 1.7) * fall * 13, -(1 - fall * fall) * 22 * size, 2, 1, i % 2 ? 2 : 3);
              }
            });
        }
        if (t < 30) {
          const approach = 1 - ease(t / 4.8);
          const lift = h * (0.7 * approach + ease((t - 26) / 4));
          const landing = -0.91;
          const turn = compact ? ease((t - 2.3) / 2.4) : ease((t - 1.5) / 2.8);
          actor(
            landing + (1 - turn) * (compact ? 1.6 : 1.34),
            () => {
              saucer(time);
              if (t > 3.7 && t < 5.3) {
                const dust = (t - 3.7) / 1.6;
                for (let i = 0; i < 16; i++) {
                  const drift = (dust + i / 16) % 1;
                  const x = (i % 2 ? 1 : -1) * (9 + drift * 23);
                  dot(x, lift - sin(drift * PI) * (3 + (i % 4)), i % 3 ? 3 : 2);
                }
              }
            },
            lift,
          );
          // The gardener going farthest leaves first, so the three silhouettes stay distinct.
          if (t > 5 && t < 26)
            for (let j = 0; j < 3; j++) {
              const out = ease((t - 5 - (2 - j) * 0.95) / (2 + j * 1.2)),
                back = ease((t - 21 - j * 0.4) / 4);
              if (out <= back) continue;
              const u = landing + (out - back) * (0.78 + j * 0.46 + 0.028 * sin(time * 1.6 + j));
              actor(u, () => alien(time + j, back > 0 || out < 1));
            }
        } else {
          const lift = h * (1 - ease((t - 30) / 6) + ease((t - 67) / 5));
          actor(-0.97, () => lander(time, lift > 1), lift);
          for (let j = 0; j < 2; j++) {
            const step = ease((t - 36 - j) / 4) - ease((t - 63 - j) / 3);
            if (step > 0) actor(-0.94 + step * (0.26 + j * 0.26), () => human(time + j));
            const run = ease((t - 38 - j * 3) / 5);
            if (run > 0) {
              const u =
                j === 0
                  ? -0.63 + run * 0.72 + ease((t - 49) / 4) * 0.69
                  : -0.93 + run * 0.41 + ease((t - 45) / 6) * 0.83;
              actor(u + 0.035 * sin(t * 1.6 + j), () => giraffe(time + j, t > 42 && t < 56));
            }
          }
          gifts(w, h, t - 55, ground);
        }
      } else {
        for (let i = 0; i < 2; i++) actor(-0.57 + i * 0.99, () => factory(time, i, ease((t - 85 - i * 9) / 7)));
        for (let i = 0; i < 5; i++) {
          const f = ease((t - 78 - i) / 4) - ease((t - 121 - i) / 3);
          if (f > 0)
            actor(
              -1.04 + i * 0.46 + 0.15 * sin(t * 0.95 + i),
              () => glider(time + i * 0.4),
              (1 - f) * h + 4 + 4 * sin(t * 3 + i),
            );
        }
        gifts(w, h, t - 110, ground);
      }
    });
  };
}

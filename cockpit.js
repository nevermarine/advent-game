import {
  R,
  F,
  sin,
  cos,
  clamp,
  rect,
  line,
  path,
  dot,
  ring,
  oval,
  box,
  sprite,
  blit,
  local,
  stamp,
  PI,
} from './pixels.js';
import { text, width } from './type.js';
import { report } from './world.js';

function screw(x, y) {
  rect(x - 1, y - 2, 3, 5, 0);
  rect(x - 2, y - 1, 5, 3, 0);
  line(x - 1, y + 1, x + 1, y - 1, 1);
}
function vent(x, y, n, c = 0) {
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) rect(x + i * 5 - F(j / 2), y + j, 3, 1, c);
}
function cable(x, y, end, height) {
  const points = [];
  for (let i = x; i <= end; i++) points.push(i, R(y + height * Math.sin(((i - x) * PI) / (end - x))));
  for (let i = 0; i < points.length; i += 2) {
    const u = points[i],
      v = points[i + 1];
    rect(u - 1, v - 2, 3, 5, 0);
    rect(u, v - 1, 1, 1, 1);
    if ((i / 2) % 21 === 7) rect(u, v - 2, 1, 4, 1);
  }
}
function canopy(w, h, small) {
  const corner = small ? 53 : 85;
  return sprite(w, h + 21, () => {
    cable(4, 3, corner + 44, 27);
    cable(24, 5, corner + 22, 30);
    cable(w - corner - 6, 5, w - 1, 28);
    for (let side = 0; side < 2; side++)
      local(
        side ? w : 0,
        0,
        () => {
          // Cutaway at the windscreen, gasket, inside bevel and interrupted metal trims.
          const rim = (x) =>
            x < 12
              ? h
              : x < 21
                ? h * 0.8 - (x - 12) * h * 0.065
                : x < 36
                  ? 87 - (x - 21) * 2.5
                  : x < corner
                    ? 49 - ((x - 36) * 30) / (corner - 36)
                    : x < corner + 50
                      ? 19 - (x - corner) * 0.11
                      : 13;
          for (let x = 0; x < w / 2; x++) {
            let y = R(rim(x));
            if (x < 34) y = R(h * 0.56 - ((x - 12) * (h * 0.56 - 54)) / 22);
            if (x < 11) y = h + 16;
            if (x < 6) y = h + 20;
            rect(x, 0, 1, y, 0);
            rect(x, 0, 1, y - (x < 35 ? 8 : 4), 1);
            rect(x, 0, 1, y - (x < 35 ? 22 : 6), 0);
            if (x > 34 && x < corner + 10) dot(x, y - 5, 2);
            if (x > corner + 50 && x < corner + 94 && !side) dot(x, y - 5, 2);
            if (x < 35) {
              for (let k = 0; k < 4; k++) dot(x, y - 12 - k, 1);
            }
          }
          const yy = R(h * 0.56);
          path([10, yy, 34, 53, corner, 20, corner + 48, 15], 1);
          path([13, yy - 9, 34, 52, corner, 20], 2);
          path([3, yy - 16, 23, 48, corner - 10, 15], 1);
          path([0, 72, 16, 41, 46, 22], 1);
          path([1, yy - 26, 15, 54, 24, 44], 1);
          path([0, 29, 25, 29, 58, 8, corner + 32, 8, corner + 40, 0], 1);
          path([0, 26, 23, 26, 50, 8, 51, 0], 1);
          box(2, 2, 38, 12, 1, 2);
          box(4, 3, 34, 9, 0, 2);
          vent(9, 5, 6, 1);
          rect(0, 17, 28, 2, 1);
          rect(21, 17, 7, 1, 2);
          box(3, 34, 10, 14, 1);
          screw(8, 40);
          for (let i = 0; i < 3; i++) {
            rect(22 + i * 5, 34 - i * 3, 3, 2, i === 0 ? 2 : 1);
          }
          if (!small) {
            box(56, 0, 46, 6, 1, 1);
            rect(59, 0, 40, 4, 0);
            vent(63, -1, 7, 1);
            box(97, 10, 15, 8, 0);
            rect(99, 13, 11, 3, 1);
            dot(101, 14, 2);
            rect(121, 1, 63, 2, 1);
            rect(122, 5, 23, 1, 1);
            rect(149, 5, 10, 1, 1);
            for (let i = 0; i < 3; i++) rect(169 + i * 5, 4, 3, 2, 1);
          }
          box(1, yy - 6, 10, 37, 1);
          box(2, yy - 5, 8, 33, 0);
          for (let i = 0; i < 4; i++) rect(4, yy - 2 + i * 6, 4, 4, i === 1 ? 2 : 1);
          rect(0, yy + 39, 8, h - yy - 37, 0);
          rect(3, yy + 33, 2, h - yy - 33, 1);
          rect(9, yy + 34, 1, h - yy - 35, 1);
          const base = h - 64;
          for (let i = 0; i < 36; i++) {
            const y = base + i * 2;
            rect(0, y, i + 11, 3, 0);
            rect(i + 6, y, 2, 2, 1);
            if (i > 10 && i < 26) rect(i + 8, y, 1, 2, 2);
            if (i > 6) rect(i, y, 1, 2, 1);
          }
          path([0, h - 40, 11, h - 40, 29, h - 3], 1);
          rect(0, h - 30, 10, 16, 1);
          rect(2, h - 28, 6, 12, 0);
          for (let i = 0; i < 3; i++) rect(3, h - 27 + i * 4, 4, 2, i === 0 ? 2 : 1);
        },
        !!side,
      );
    const mid = F(w / 2);
    local(mid, 0, () => {
      for (let i = 0; i < 19; i++) {
        rect(-55 + i, i, 110 - i * 2, 1, 0);
        if (i < 15) rect(-49 + i, i, 98 - i * 2, 1, 1);
        if (i < 13) rect(-46 + i, i, 92 - i * 2, 1, 0);
      }
      box(-29, 0, 58, 12, 1, 2);
      box(-27, -2, 54, 12, 0, 2);
      vent(-21, 2, 9, 1);
      for (const x of [-36, 35]) {
        box(x - 3, 1, 8, 7, 1);
        screw(x + 1, 4);
      }
      rect(-16, 14, 32, 1, 2);
      rect(-9, 14, 18, 1, 3);
    });
  });
}
function charm(x, t, short) {
  const len = short ? 26 : 39,
    sway = sin(t * 1.52) * 0.1 + 0.035 * sin(t * 2.7);
  local(x, 11, () => {
    box(-4, -6, 9, 10, 0);
    rect(-2, -4, 5, 4, 1);
    rect(-1, 0, 3, 2, 2);
    for (let i = 2; i < len; i++) {
      const dx = sway * i;
      rect(dx - 1, i, 3, 1, 0);
      dot(dx, i, i % 4 === 0 ? 2 : 1);
      if (i % 4 === 0) {
        dot(dx + 1, i, 1);
        dot(dx, i - 1, 3);
      }
    }
    local(sway * len, len - 2, () => {
      ring(0, 1, 2, 2, 2);
      stamp(-11, 1, [
        '..........000..........',
        '.........00300.........',
        '.........03330.........',
        '........0333320........',
        '........0333320........',
        '.......033333320.......',
        '...00000333333200000...',
        '.000333333333332222000.',
        '00333333333333333333200',
        '.023333333333333333220.',
        '..0223330333330333220..',
        '...02233033333033220...',
        '....022333333333220....',
        '.....0233333333220.....',
        '.....0333333333320.....',
        '....003333322333220....',
        '....023332222233220....',
        '....023322200222220....',
        '...00222200..0022220...',
        '....02200......00220...',
        '....000..........000...',
      ]);
    });
  });
}

function bezel(x, y, w, h) {
  box(x - 2, y - 2, w + 4, h + 4, 0, 5);
  box(x - 1, y - 1, w + 2, h + 2, 1, 4);
  box(x, y, w, h, 0, 4);
  rect(x + 5, y + h - 1, w - 10, 1, 1);
  rect(x + 6, y + h, w * 0.24, 1, 2);
}
function radar(x, y, w, h, t) {
  bezel(x, y, w, h);
  const a = R((w - 18) / 2),
    b = R(h * 0.29);
  local(x + F(w / 2), y + F(h / 2) + 2, () => {
    for (let i = 1; i <= 3; i++) ring(0, 0, (a * i) / 3, (b * i) / 3, 1);
    line(-a - 3, 0, a + 3, 0, 1);
    line(0, -b - 3, 0, b + 3, 1);
    for (const dir of [-1, 1]) line(-a * 0.71, dir * b * 0.71, a * 0.71, -dir * b * 0.71, 1);
    for (let i = 0; i < 40; i++) {
      const v = (i * PI) / 20;
      dot(cos(v) * (a + 4), sin(v) * (b + 3), i % 5 === 0 ? 2 : 1);
    }
    const scan = t * 1.2;
    line(0, 0, cos(scan) * a, sin(scan) * b, 2);
    for (let i = 0; i < 6; i++) {
      const v = i * 2.38 + 0.09 * t,
        r = (i % 3) * 0.255 + 0.36;
      const u = R(cos(v) * a * r),
        j = R(sin(v) * b * r),
        k = R(j - 5 - 3 * sin(i + t * 0.45));
      line(u, j, u, k, i % 2 ? 1 : 2);
      dot(u, j, 2);
      rect(u - 1, k - 1, 3, 2, i % 2 ? 2 : 3);
      dot(u, k - 2, 3);
    }
    stamp(-3, -3, ['...3...', '..333..', '..333..', '.33033.', '33...33']);
  });
  for (let i = 0; i < 4; i++) {
    rect(x + 7 + i * 4, y + 6, 3, 2, i < 3 ? 2 : 1);
    rect(x + w - 9 - i * 3, y + h - 9, 2, 3, 1);
  }
}
function clock(t) {
  return [F(t / 3600) % 100, F(t / 60) % 60, F(t) % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
function log(x, y, w, h, t, lines) {
  bezel(x, y, w, h);
  const { sector } = report(t);
  const tx = x + 10,
    ty = y + 9;
  for (let i = 0; i < 4; i++) rect(tx + i * 3, ty + 5 - i * 2, 2, i * 2 + 2, 2);
  text(tx + 17, ty, `СЕКТОР ${String(sector).padStart(2, '0')}`, 2, 2);
  const s = clock(t),
    clockX = x + w - 10 - width(s);
  text(clockX, ty, s, 2);
  ring(clockX - 10, ty + 3, 4, 4, 2);
  path([clockX - 10, ty + 1, clockX - 10, ty + 3, clockX - 8, ty + 4], 2);
  rect(tx, ty + 13, w - 20, 1, 1);
  for (let i = 0; i < lines.length; i++) text(tx, ty + 20 + i * 12, lines[i], 3);
}
function key(x, y, w, h, label, icon, index, state, drink) {
  const { down, hover, focus } = state;
  const active = index === drink,
    bottom = index === 2,
    disabled = bottom && drink === 0;
  const shift = down ? 2 : hover ? 0 : 1;
  const face = disabled ? 0 : down ? 1 : hover ? 3 : bottom ? 1 : active ? 3 : 2;
  const fg = disabled ? 1 : face < 2 ? 3 : 0;
  box(x - 2, y - 2, w + 4, h + 5, 0, 3);
  if (focus) box(x - 1, y - 1, w + 2, h + 3, 3, 3);
  box(x, y + 3, w, h, disabled ? 1 : bottom ? 1 : active ? 2 : 1, 2);
  box(x, y + shift, w, h - 1, face, 2);
  rect(x + 2, y + shift, w - 4, 1, disabled ? 1 : bottom && !hover ? 2 : 3);
  if (!disabled) rect(x + 2, y + shift + h - 2, w - 4, 1, face === 3 ? 2 : 1);
  const length = width(label) + icon[0].length + 6;
  local(x + F((w - length) / 2), y + shift + F((h - 8) / 2), () => {
    stamp(0, -2, icon, [face, fg, disabled ? 1 : bottom && !hover ? 2 : 1, 3]);
    text(icon[0].length + 6, 0, label, fg);
  });
}
const icons = [
  [
    '..1.1......',
    '...1.1.....',
    '..1.1......',
    '...........',
    '1111111111.',
    '1111111..11',
    '1111111..11',
    '1111111111.',
    '.11111.....',
    '...........',
    '111111111..',
  ],
  [
    '..1..1.....',
    '.1..1......',
    '..1..1.....',
    '...........',
    '11111111...',
    '1000000111.',
    '10100101..1',
    '10011001..1',
    '1000000111.',
    '11111111...',
    '.111111....',
  ],
  [
    '........11111..',
    '.......1111111.',
    '.......2111112.',
    '..1111.1222221.',
    '.111111.111111.',
    '11111112.11111.',
    '11111112.21112.',
    '.1111122..222..',
    '.1111222.......',
    '..11222........',
    '...222.........',
  ],
];
function mallow(x, y, turn) {
  stamp(
    R(x) - 4,
    R(y) - 4,
    ['..00000..', '.0333330.', '033333330', '033333330', '033333320', '023333220', '.0222220.', '..00000..'],
    undefined,
    turn,
  );
}
function mug(x, y, t, state) {
  const { drink, marsh, served, added } = state;
  const age = t - served,
    sip = age < 1.6 ? sin((PI * age) / 1.6) : 0;
  local(x, y, () => {
    // Recessed cup well and chrome lip
    oval(0, 0, 33, 9, 0);
    ring(0, -1, 31, 8, 1);
    ring(0, -2, 28, 6, 2);
    oval(0, -2, 27, 6, 0);
    rect(-17, 7, 34, 2, 1);
    rect(-12, 7, 24, 1, 2);
    local(-14 * sip, -3 - 20 * sip, () => {
      for (let i = 0; i < 3; i++) {
        const ht = [18, 26, 15][i];
        for (let k = 2; k < ht; k++) {
          const j = (k + ht - (F(t * 8) % ht) + 7 * i) % ht;
          const a = -11 + 10 * i + sin(k * 0.28 - t * 3 + i) * 2 + sin(k * 0.15 - t * 2) * 2;
          if (j > 2) {
            const size = k < ht * 0.65 ? 2 : 1;
            rect(a - 1, -42 - k, size + 2, 1, 0);
            rect(a, -42 - k, size, 1, k < ht * 0.6 ? 3 : 1);
          }
        }
      }
      box(13, -34, 24, 29, 0, 7);
      box(16, -32, 19, 25, 2, 5);
      box(17, -32, 17, 21, 3, 4);
      box(18, -28, 13, 17, 1, 3);
      box(20, -26, 10, 14, 0, 3);
      oval(0, -3, 19, 6, 0);
      oval(0, -5, 18, 6, 1);
      for (let j = 0; j < 35; j++) {
        const m = 21 - F(j / 11);
        rect(-m - 2, -38 + j, m * 2 + 5, 1, 0);
        rect(-m, -38 + j, m * 2 + 1, 1, 1);
        rect(-m, -38 + j, m * 2 - 2, 1, 2);
        rect(-m + 1, -38 + j, m * 2 - 8 - F(j / 7), 1, 3);
      }
      oval(-1, -6, 17, 4, 2);
      oval(-4, -8, 14, 5, 3);
      rect(22, -32, 4, 4, 3);
      rect(21, -10, 5, 3, 2);
      rect(21, -12, 6, 2, 3);
      oval(0, -39, 23, 7, 0);
      oval(0, -39, 21, 6, 3);
      oval(0, -39, 18, 4, 2);
      oval(0, -38, 17, 4, 0);
      if (drink) oval(-1, -37, 15, 3, 1);
      rect(-12, -38, 7, 1, 2);
      rect(-8, -39, 6, 1, 2);
      rect(9, -36, 3, 1, 2);
      const places = [
        [-8, 0],
        [6, -1],
        [-1, 1],
        [12, 0],
        [-13, -1],
        [0, -3],
      ];
      for (let i = 0; i < marsh; i++) {
        const dt = t - added;
        const drop = i === marsh - 1 ? Math.max(0, 1 - (dt / 0.55) ** 2) * 46 : 0;
        const [u, v] = places[i];
        mallow(u, v - 38 - drop + sin(t * 3 + i) * 0.65, i % 2);
      }
      const heart = [
        '..2222...2222..',
        '.222222.222222.',
        '222222222222222',
        '223322222222222',
        '223222222222222',
        '222222222222222',
        '.2222222222222.',
        '..22222222222..',
        '...222222222...',
        '....2222222....',
        '.....22222.....',
        '......222......',
        '.......2.......',
      ];
      stamp(-11, -25, heart, drink ? undefined : [0, 1, 1, 3]);
      rect(-19, -29, 1, 8, 2);
      rect(17, -30, 1, 4, 3);
    });
  });
}
function lights(x, y, w, h, t, side) {
  local(x, y, () => {
    const n = F((w - 5) / 8);
    for (let i = 0; i < n; i++) {
      const u = 3 + i * 8;
      box(u, 0, 7, h, 0, 1);
      const level = R(5 + 3 * sin(t * (0.95 + i * 0.4) + i * 4 + side));
      for (let k = 0; k < 9; k++) rect(u + 1, 3 + k * 4, 5, 2, k < level ? 1 : k < 7 ? 2 : 3);
      rect(u + 1, h - 12, 5, 8, 1);
      rect(u + 1, h - 12, 5, 2, (i + side) % 2 === 0 ? 2 : 3);
    }
  });
}
function deck(w, h, small, layout) {
  const { Y } = layout;
  return sprite(w, h, () => {
    rect(0, Y, w, h - Y, 0);
    for (let x = 0; x < w; x++) {
      const u = Math.min(x, w - 1 - x),
        lift = clamp(R((w * 0.24 - u) * 0.135), 0, 17);
      const y = Y - lift;
      rect(x, y, 1, lift + 5, 0);
      rect(x, y + 2, 1, 3, 1);
      dot(x, y + 2, 2);
      dot(x, y + 7, 1);
      if (u < 44 || u > w * 0.28) dot(x, y + 6, 1);
      if (u < 30) rect(x, y + 9, 1, 6, 1);
    }
    for (let side = 0; side < 2; side++)
      local(
        side ? w : 0,
        Y,
        () => {
          if (!small) {
            box(21, -10, 47, 10, 0);
            box(23, -9, 43, 7, 1);
            vent(27, -8, 7);
            screw(15, 1);
            screw(74, 5);
            for (let i = 0; i < 3; i++) {
              rect(88 + i * 9, 2, 7, 2, 0);
              rect(89 + i * 9, 2, 5, 1, i === 1 ? 3 : 2);
            }
          }
        },
        !!side,
      );
    rect(0, Y + 10, w, h - Y - 10, 1);
    rect(0, Y + 12, w, 2, 0);
    rect(0, h - 5, w, 5, 0);
    rect(0, h - 3, w, 1, 1);
    for (let i = 0; i < w; i += 37) {
      rect(i, h - 5, 5, 5, 0);
      dot(i + 2, h - 3, 1);
    }
  });
}
export function makeCockpit(w, h, small, state) {
  const Y = h - (small ? 155 : 78),
    y = Y + 13,
    row = 59;
  const edge = small ? Math.max(6, R((w - 294) / 2)) : clamp(R((w - 516) * 0.43), 14, 65);
  const panelW = 146,
    keysX = w - edge - panelW,
    keysY = small ? y + 66 : y;
  const logW = small ? 179 : clamp(R(w * 0.332), 181, 221);
  const lx = small ? w - edge - logW : keysX - 84 - logW;
  const radarW = lx - edge - 10;
  const cupX = small ? edge + 60 : keysX - 46;
  const cap = canopy(w, Y, small),
    base = deck(w, h, small, { Y });
  const extra = small ? 6 : 0;
  const keys = [
    [keysX + 4, keysY + 2, 66, 23 + extra],
    [keysX + 76, keysY + 2, 66, 23 + extra],
    [keysX + 4, keysY + 31 + extra, 138, 22 + extra],
  ];
  const labels = ['КОФЕ', 'КАКАО', '+ МАРШМЕЛЛОУ'];
  state.buttons.forEach(({ el }, i) => {
    const [x, y, wid, ht] = keys[i];
    Object.assign(el.style, {
      left: `${(x / w) * 100}%`,
      top: `${(y / h) * 100}%`,
      width: `${(wid / w) * 100}%`,
      height: `${((ht + 3) / h) * 100}%`,
    });
  });
  return {
    Y,
    draw(t, lines) {
      blit(cap, 0, 0);
      charm(w - (small ? 51 : 89), t, small);
      blit(base, 0, 0);
      lights(0, y + 1, edge, 55, t, 0);
      lights(w - edge, y + 1, edge, 55, t, 1);
      radar(edge, y, radarW, row, t);
      log(lx, y, logW, row, t, lines);
      if (small) {
        box(0, keysY - 3, w, 73, 0, 1);
        rect(0, keysY - 2, w, 1, 1);
        lights(0, keysY + 6, cupX - 36, 55, t, 0);
        lights(w - edge, keysY + 6, edge, 55, t, 1);
        vent(cupX + 46, keysY + 15, 4, 1);
        vent(cupX + 46, keysY + 23, 4, 1);
        screw(cupX + 54, keysY + 54);
      } else {
        box(lx + logW + 5, y, 74, 60, 0, 4);
        rect(cupX - 21, y + 25, 47, 2, 1);
        rect(cupX - 23, y + 46, 50, 1, 1);
        box(cupX - 24, y + 31, 51, 11, 1);
        box(cupX - 23, y + 32, 49, 9, 0);
        for (let i = 0; i < 8; i++) rect(cupX - 20 + i * 5.5, y + 35, 4, 3, i < 5 ? 2 : 1);
        vent(cupX - 16, y + 50, 8, 1);
        screw(cupX - 28, y + 52);
        screw(cupX + 29, y + 52);
      }
      box(keysX - 1, keysY - 1, panelW + 2, row + 2 + 2 * extra, 0, 4);
      keys.forEach((keyDef, i) => key(...keyDef, labels[i], icons[i], i, state.buttons[i], state.drink));
      mug(cupX, small ? keysY + 59 : y + 16, t, state);
    },
  };
}

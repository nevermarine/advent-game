import { R, target } from './pixels.js';
import { makeSpace } from './space.js';
import { makeWorld, report } from './world.js';
import { makeCockpit } from './cockpit.js';
import { drawIntro, introCaption, introDuration } from './intro.js';

const canvas = document.querySelector('canvas'),
  status = document.querySelector('output');
const state = { drink: 1, marsh: 0, served: -10, added: -10, buttons: [] };
let time = 0,
  introTime = 0,
  space,
  world,
  cockpit,
  notice,
  expires = 0;
// Nothing plays in the background. Only a cup clink or a little splash on input.
let audio;
function cupSound(mallow) {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  function note(hz, end, delay, duration, volume) {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      start = audio.currentTime + delay;
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(end, start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
  note(294, 185, 0, 0.065, 0.03);
  if (mallow) note(360, 960, 0.51, 0.15, 0.07);
  else {
    note(1070, 1070, 1.52, 0.38, 0.025);
    note(1580, 1580, 1.52, 0.23, 0.012);
  }
}
function act(i) {
  if (i === 2) {
    if (!state.drink) return;
    state.marsh = Math.min(state.marsh + 1, 6);
    state.added = time;
    notice = ['В какао падает ещё один', 'маршмеллоу.'];
    if (state.marsh === 1) notice = ['Маршмеллоу на борту.', 'Теперь можно пить.'];
  } else {
    const sweet = state.marsh > 0 && i === 1;
    state.drink = i;
    state.marsh = 0;
    state.served = time;
    state.buttons[2].el.disabled = i === 0;
    notice =
      i === 0
        ? ['Глоток горячего кофе.', 'Звёзды стали чуть ярче.']
        : sweet
          ? ['Какао с маршмеллоу.', 'На душе теплее.']
          : ['Глоток горячего какао.', 'Можно добавить маршмеллоу.'];
  }
  expires = time + 3.1;
  cupSound(i === 2);
}
document.querySelectorAll('button').forEach((el, i) => {
  el.hidden = true;
  const key = { el, hover: false, down: false, focus: false };
  state.buttons.push(key);
  el.addEventListener('pointerenter', (e) => (key.hover = e.pointerType !== 'touch'));
  el.addEventListener('pointerleave', () => {
    key.hover = false;
    key.down = false;
  });
  el.addEventListener('focus', () => (key.focus = el.matches(':focus-visible')));
  el.addEventListener('blur', () => {
    key.focus = false;
    key.down = false;
  });
  el.addEventListener('pointerdown', () => (key.down = true));
  el.addEventListener('pointerup', () => (key.down = false));
  el.addEventListener('pointercancel', () => (key.down = false));
  el.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') key.down = true;
  });
  el.addEventListener('keyup', () => (key.down = false));
  el.addEventListener('click', () => act(i));
});
function resize() {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  const ratio = canvas.clientWidth / canvas.clientHeight,
    small = ratio < 1.05;
  const w = small ? Math.max(292, R(380 * ratio)) : Math.max(524, Math.min(576, R(375 * ratio)), R(274 * ratio));
  const h = R(w / ratio);
  canvas.width = w;
  canvas.height = h;
  target(canvas);
  cockpit = makeCockpit(w, h, small, state);
  space = makeSpace(w, cockpit.Y, small);
  world = makeWorld(w, cockpit.Y, small);
  render();
}
function render() {
  if (!cockpit) return;
  const opening = introTime < introDuration;
  const lines = time < expires ? notice : report(time).lines;
  const line = opening ? introCaption : lines.join(' ');
  if (status.textContent !== line) status.textContent = line;
  if (!opening || introTime >= introDuration - 0.4) {
    space(time);
    world(time);
    cockpit.draw(time, lines);
  }
  if (opening) drawIntro(canvas.width, canvas.height, introTime, space);
}
let last = 0,
  started;
function tick(now) {
  started ??= now;
  if (now - last >= 1000 / 30 - 1) {
    if (introTime < introDuration) {
      introTime = (now - started) / 1000;
      if (introTime >= introDuration) state.buttons.forEach(({ el }) => (el.hidden = false));
    } else {
      time += Math.min(0.1, (now - last) / 1000);
    }
    last = now;
    render();
  }
  requestAnimationFrame(tick);
}
resize();
window.addEventListener('resize', resize);
requestAnimationFrame(tick);

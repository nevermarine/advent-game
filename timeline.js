import { ease } from './pixels.js';

export function journey(time) {
  const laps = Math.floor(time / 135),
    phase = time % 135;
  const progress = ease((phase - 71) / 9) + ease((phase - 127) / 8);
  return {
    phase,
    sector: 7 + laps * 2 + (phase > 76 ? 1 : 0),
    jump: laps * 2 + progress,
    warp: Math.sin(Math.PI * (progress % 1)),
  };
}

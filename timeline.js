import { ease } from './pixels.js';

// Start in the middle of a landing, not with a loading screen.
export function journey(time) {
  const elapsed = time + 13,
    laps = Math.floor(elapsed / 135),
    phase = elapsed % 135;
  const progress = ease((phase - 71) / 9) + ease((phase - 127) / 8);
  return {
    phase,
    sector: 7 + laps * 2 + (phase > 76 ? 1 : 0),
    jump: laps * 2 + progress,
    warp: Math.sin(Math.PI * (progress % 1)),
  };
}

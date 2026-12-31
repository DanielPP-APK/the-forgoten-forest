import { Canvas } from './canvas.mjs';

export function drawShadow() {
  const sheet = new Canvas(14, 6);
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 14; x++) {
      if (Math.hypot((x - 6.5) / 7, (y - 2.5) / 3) <= 1) sheet.set(x, y, 'black', 96);
    }
  }
  return sheet;
}

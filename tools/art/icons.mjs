import { Canvas } from './canvas.mjs';
import { drawGearIcons } from './icons-gear.mjs';
import { drawMagicIcons } from './icons-magic.mjs';
import { drawWildIcons } from './icons-wild.mjs';

/** All item icons, 10 across. The order matches "icon" in items.json and spells.json. */
export function drawItems() {
  const sheet = new Canvas(10 * 16, 9 * 16);
  const at = (i) => sheet.cell((i % 10) * 16, Math.floor(i / 10) * 16, 16, 16);
  drawWildIcons(at);
  drawGearIcons(at);
  drawMagicIcons(at);
  return sheet;
}

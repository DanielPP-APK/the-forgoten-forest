import Phaser from 'phaser';
import { color } from './theme.js';

/** Three rows of bare trunks fading into the dark. */
export function makeTrees(scene, width, height) {
  const random = new Phaser.Math.RandomDataGenerator(['forgotten']);
  const art = scene.add.graphics();
  [
    ['forest_black', 26, 3, 7],
    ['ink', 38, 7, 13],
    ['black', 74, 14, 26]
  ].forEach(([name, gap, thin, thick], row) => {
    art.fillStyle(color(name));
    for (let x = -10; x < width; x += gap + random.between(-8, 8)) {
      const trunk = random.between(thin, thick);
      art.fillRect(x, 0, trunk, height);
      for (let i = 0; i < 3 + row; i++) {
        const y = random.between(10, Math.round(height * 0.7));
        const reach = random.between(4, 10 + row * 4);
        const side = random.pick([-1, 1]);
        for (let step = 0; step < reach; step++) {
          art.fillRect(side > 0 ? x + trunk + step : x - step - 1, y - Math.floor(step / 2), 1, 2 + row);
        }
      }
    }
  });
}

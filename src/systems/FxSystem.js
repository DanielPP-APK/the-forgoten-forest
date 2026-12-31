import { DEPTH } from '../config.js';
import { listen } from '../core/EventBus.js';
import { Pool } from '../core/Pool.js';
import { TONES, addIcon, addText, color } from '../ui/theme.js';

const NUMBER_LIFE = 0.8;
const PUFF_LIFE = 0.18;
export const SWING_LIFE = 0.2;

/** Everything that only shows what happened: numbers, sparks, swings and health bars. */
export class FxSystem {
  constructor(context) {
    this.context = context;
    const { scene } = context;
    this.numbers = new Pool(() => addText(scene, 0, 0, '').setOrigin(0.5, 1).setDepth(DEPTH.marker));
    this.puffs = new Pool(() => scene.add.image(0, 0, 'fx_hit').setDepth(DEPTH.entities + 2));
    this.weapon = addIcon(scene, 0, 0).setDepth(DEPTH.entities + 1).setVisible(false);
    this.trail = scene.add.graphics().setDepth(DEPTH.entities + 1);
    this.bars = scene.add.graphics().setDepth(DEPTH.marker);
    this.swing = null;

    listen(scene, 'fx:number', (options) => this.addNumber(options));
    listen(scene, 'fx:hit', ({ x, y }) => {
      const puff = this.puffs.take().setPosition(x, y).setVisible(true);
      puff.age = 0;
    });
    const exclaim = (tone) => ({ enemy }) =>
      this.addNumber({ x: enemy.x, y: enemy.y - enemy.def.height - 6, text: '!', tone });
    listen(scene, 'enemy:alert', exclaim('warn'));
    listen(scene, 'enemy:windup', exclaim('bad'));
    listen(scene, 'player:swing', (swing) => {
      this.swing = { ...swing, age: 0 };
      if (swing.icon !== null) this.weapon.setFrame(swing.icon);
    });
  }

  addNumber({ x, y, text, tone }) {
    const label = this.numbers.take().setText(text).setTint(color(TONES[tone])).setVisible(true);
    Object.assign(label, { age: 0, startX: x + (Math.random() - 0.5) * 8, startY: y });
  }

  update(seconds) {
    this.age(this.numbers, seconds, NUMBER_LIFE, (label, progress) => {
      label.setPosition(Math.round(label.startX), Math.round(label.startY - progress * 16));
      label.setAlpha(Math.min(1, (1 - progress) * 3));
    });
    this.age(this.puffs, seconds, PUFF_LIFE, (puff, progress) =>
      puff.setScale(0.6 + progress).setAlpha(1 - progress)
    );
    if (this.swing) this.swing.age += seconds;
  }

  age(pool, seconds, life, show) {
    for (const object of [...pool.active]) {
      object.age += seconds;
      if (object.age < life) {
        show(object, object.age / life);
        continue;
      }
      object.setVisible(false);
      pool.release(object);
    }
  }

  /** Follows the final positions of this frame. */
  afterPhysics() {
    this.drawSwing();
    this.bars.clear();
    for (const enemy of this.context.enemies) {
      if (!enemy.alive || enemy.def.boss || enemy.hp >= enemy.def.health) continue; // bosses have a bar on the HUD
      const x = Math.round(enemy.x) - 9;
      const y = Math.round(enemy.y - (enemy.def.height + 8) * (enemy.def.scale ?? 1)) - 3;
      this.bars.fillStyle(color('black')).fillRect(x, y, 18, 3);
      this.bars.fillStyle(color('crimson')).fillRect(x + 1, y + 1, Math.ceil((enemy.hp / enemy.def.health) * 16), 1);
    }
  }

  drawSwing() {
    this.trail.clear();
    const { swing } = this;
    const progress = swing ? swing.age / SWING_LIFE : 1;
    if (progress >= 1) {
      this.weapon.setVisible(false);
      this.swing = null;
      return;
    }
    const { angle, weapon, icon } = swing;
    const { player } = this.context;
    const x = player.x;
    const y = player.y - 9;
    const melee = weapon.type === 'melee';
    const wide = melee && weapon.arc > 90;
    const half = ((weapon.arc ?? 0) * Math.PI) / 360;
    const now = wide ? angle - half + half * 2 * progress : angle;
    const thrust = melee && !wide ? Math.sin(progress * Math.PI) * 6 : 0;

    // Icons of blades point to the upper right, 45 degrees short of "right", and are held at the lower left.
    // Bows already point to the right, and are held in the middle.
    const reach = melee ? 5 + thrust : 9;
    this.weapon
      .setVisible(icon !== null)
      .setOrigin(melee ? 0.1 : 0.5, melee ? 0.9 : 0.5)
      .setPosition(x + Math.cos(now) * reach, y + Math.sin(now) * reach)
      .setRotation(melee ? now + Math.PI / 4 : now);
    if (!wide) return;
    this.trail.lineStyle(3, color('bone'), 0.55 * (1 - progress));
    this.trail.beginPath().arc(x, y, weapon.reach - 2, angle - half, now).strokePath();
  }
}

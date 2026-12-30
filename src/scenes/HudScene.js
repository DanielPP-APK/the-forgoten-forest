import Phaser from 'phaser';
import balance from '../data/balance.json';
import items from '../data/items.json';
import zones from '../data/zones.json';
import { keyLabel } from '../core/bindings.js';
import { listen } from '../core/EventBus.js';
import { session } from '../core/session.js';
import { dayOf, timeText } from '../systems/clockRules.js';
import { countItem } from '../systems/inventoryRules.js';
import { TONES, addText, color } from '../ui/theme.js';

const MARGIN = 6;
const BAR_WIDTH = 80;
const BARS = [
  { stat: 'health', label: 'HP', fill: 'crimson' },
  { stat: 'stamina', label: 'ST', fill: 'moss' },
  { stat: 'hunger', label: 'Food', fill: 'ember' },
  { stat: 'thirst', label: 'Water', fill: 'rarity_blue' }
];

/** Overlay drawn above the world. It only reads the game state. */
export class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  create() {
    const { state } = session;
    this.bars = BARS.map((bar, i) => this.createBar(bar, MARGIN, MARGIN + i * 12));
    this.status = addText(this, MARGIN, MARGIN + 50, '', 'crimson');
    this.clock = addText(this, 0, 0, '').setOrigin(0.5, 0);
    this.fps = addText(this, 0, 0, '', 'moss_light').setOrigin(1, 0);
    this.title = addText(this, 0, 0, '').setOrigin(0.5, 0);
    this.prompt = addText(this, 0, 0, '', 'white').setOrigin(0.5, 1);
    this.slots = state.quickSlots.map((_, i) => this.createSlot(i));
    this.notices = [];

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.layout, this));

    listen(this, 'zone:entered', ({ name }) => this.showTitle(name));
    listen(this, 'inventory:changed', () => this.drawSlots());
    listen(this, 'notice', (message) => this.addNotice(message));
    listen(this, 'interact:label', ({ label }) => {
      this.prompt.setText(label ? `[${keyLabel('interact')}] ${label}` : '');
    });

    this.time.addEvent({
      delay: 500, loop: true, callback: () => this.fps.setText(`${Math.round(this.game.loop.actualFps)} FPS`)
    });
    this.drawSlots();
    this.showTitle(zones.zones[state.player.zone].name);
    if (state.playSeconds < 5) this.showHelp();
  }

  showHelp() {
    const [bag, craft, use] = ['inventory', 'crafting', 'interact'].map(keyLabel);
    this.addNotice({ text: 'WASD to move, Shift to run', tone: 'info', stay: 14000 });
    this.addNotice({ text: `Hold ${use} to gather or drink`, tone: 'info', stay: 14000 });
    this.addNotice({ text: `${bag} opens your bag, ${craft} is crafting`, tone: 'info', stay: 14000 });
  }

  createBar({ stat, label, fill }, x, y) {
    addText(this, x, y, label, 'fog');
    this.add.rectangle(x + 33, y - 1, BAR_WIDTH + 2, 9, color('black')).setOrigin(0);
    this.add.rectangle(x + 34, y, BAR_WIDTH, 7, color('slate_dark')).setOrigin(0);
    const bar = this.add.rectangle(x + 34, y, BAR_WIDTH, 7, color(fill)).setOrigin(0);
    const value = addText(this, x + 119, y, '', 'bone');
    return { stat, bar, value, max: balance.player.maxStats[stat] };
  }

  createSlot(i) {
    const frame = this.add.rectangle(0, 0, 22, 22, color('ink'), 0.85).setOrigin(0);
    frame.setStrokeStyle(1, color('stone'));
    return {
      frame,
      icon: this.add.image(0, 0, 'items', 0).setOrigin(0),
      number: addText(this, 0, 0, String(i + 1), 'gold'),
      count: addText(this, 0, 0, '', 'white').setOrigin(1, 0)
    };
  }

  layout() {
    const { width, height } = this.scale;
    const middle = Math.round(width / 2);
    this.clock.setPosition(middle, MARGIN);
    this.fps.setPosition(width - MARGIN, MARGIN);
    this.title.setPosition(middle, 40);
    this.prompt.setPosition(middle, height - 40);
    this.slots.forEach(({ frame, icon, number, count }, i) => {
      const x = middle - this.slots.length * 13 + i * 26;
      const y = height - 30;
      frame.setPosition(x, y);
      icon.setPosition(x + 3, y + 3);
      number.setPosition(x + 2, y + 1);
      count.setPosition(x + 22, y + 13);
    });
  }

  drawSlots() {
    const { quickSlots, inventory } = session.state;
    this.slots.forEach(({ icon, count }, i) => {
      const id = quickSlots[i];
      const amount = id ? countItem(inventory, id) : 0;
      icon.setVisible(Boolean(id)).setAlpha(amount > 0 ? 1 : 0.35);
      if (id) icon.setFrame(items[id].icon);
      count.setText(id ? String(amount) : '');
    });
  }

  update(time) {
    const { state } = session;
    if (!state) return;
    const { stats } = state.player;
    for (const { stat, bar, value, max } of this.bars) {
      // After death the state already holds the next life, so show an empty health bar.
      const shown = stat === 'health' && session.dead ? 0 : stats[stat];
      bar.width = Math.ceil((shown / max) * BAR_WIDTH);
      const low = shown < balance.survival.warnBelow && stat !== 'stamina';
      bar.setAlpha(low && Math.floor(time / 300) % 2 === 0 ? 0.4 : 1);
      const text = String(Math.ceil(shown));
      if (value.text !== text) value.setText(text);
    }
    const effects = [];
    if (stats.hunger === 0) effects.push('Starving');
    if (stats.thirst === 0) effects.push('Dehydrated');
    if (stats.exhausted) effects.push('Exhausted');
    this.setText(this.status, effects.map((name) => `[${name}]`).join(' '));
    const { minutes } = state.world;
    this.setText(this.clock, `Day ${dayOf(minutes)}  ${timeText(minutes)}`);
    this.placeNotices();
  }

  setText(target, text) {
    if (target.text !== text) target.setText(text);
  }

  addNotice({ text, tone, stay = 3000 }) {
    const label = addText(this, 0, 0, text, TONES[tone]).setOrigin(1, 0);
    this.notices.push(label);
    if (this.notices.length > 6) this.notices.shift().destroy();
    this.tweens.add({
      targets: label, alpha: 0, delay: stay, duration: 500,
      onComplete: () => {
        this.notices = this.notices.filter((other) => other !== label);
        label.destroy();
      }
    });
  }

  placeNotices() {
    this.notices.forEach((label, i) => label.setPosition(this.scale.width - MARGIN, 22 + i * 12));
  }

  showTitle(name) {
    this.title.setText(name).setAlpha(1);
    this.tweens.killTweensOf(this.title);
    this.tweens.add({ targets: this.title, alpha: 0, delay: 2500, duration: 800 });
  }
}

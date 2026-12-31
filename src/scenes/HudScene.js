import Phaser from 'phaser';
import balance from '../data/balance.json';
import items from '../data/items.json';
import spells from '../data/spells.json';
import zones from '../data/zones.json';
import { keyLabel } from '../core/bindings.js';
import { settings } from '../core/settings.js';
import { listen } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { session } from '../core/session.js';
import { useView, view } from '../core/view.js';
import { dayOf, timeText } from '../systems/clockRules.js';
import { countItem } from '../systems/inventoryRules.js';
import { expToNext } from '../systems/progressionRules.js';
import { skillPoints } from '../systems/skillRules.js';
import { chosenSpell, isSilenced } from '../systems/spellRules.js';
import { currentGoal } from '../ui/questText.js';
import { TONES, addText, color } from '../ui/theme.js';

const MARGIN = 6;
const BAR_WIDTH = 80;
const BOSS_WIDTH = 220;
const BARS = [
  { stat: 'health', label: 'HP', fill: 'crimson' },
  { stat: 'stamina', label: 'ST', fill: 'moss' },
  { stat: 'hunger', label: 'Food', fill: 'ember' },
  { stat: 'thirst', label: 'Water', fill: 'rarity_blue' },
  { stat: 'temperature', label: 'Temp', fill: 'moss_light' }
];

const clockText = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Overlay drawn above the world. It only reads the game state. */
export class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  create() {
    useView(this);
    const { state } = session;
    this.bars = BARS.map((bar, i) => this.createBar(bar, MARGIN, MARGIN + i * 12));
    this.status = addText(this, MARGIN, MARGIN + 62, '', 'crimson');
    this.boons = addText(this, MARGIN, MARGIN + 74, '', 'moss_light');
    this.goalName = addText(this, MARGIN, MARGIN + 90, '', 'gold');
    this.goal = addText(this, MARGIN, MARGIN + 101, '', 'bone');
    this.clock = addText(this, 0, 0, '').setOrigin(0.5, 0);
    this.fps = addText(this, 0, 0, '', 'moss_light').setOrigin(1, 0);
    this.title = addText(this, 0, 0, '').setOrigin(0.5, 0);
    this.prompt = addText(this, 0, 0, '', 'white').setOrigin(0.5, 1);
    this.slots = state.quickSlots.map((_, i) => this.createSlot(i));
    this.notices = [];
    this.createExp();
    this.createSpell();
    this.createBoss();

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.layout, this));

    listen(this, 'zone:entered', ({ name }) => this.showTitle(name));
    listen(this, 'inventory:changed', () => this.drawSlots());
    listen(this, 'notice', (message) => this.addNotice(message));
    listen(this, 'interact:label', ({ label }) => {
      this.prompt.setText(label ? `[${keyLabel('interact')}] ${label}` : '');
    });

    listen(this, 'settings:changed', () => this.applySettings());
    this.applySettings();
    this.time.addEvent({
      delay: 500, loop: true, callback: () => this.fps.setText(`${Math.round(this.game.loop.actualFps)} FPS`)
    });
    this.time.addEvent({ delay: 250, loop: true, callback: () => this.showGoal() });
    this.showGoal();
    this.drawSlots();
    this.showTitle(zones.zones[state.player.zone].name);
    if (state.playSeconds < 5) this.showHelp();
    if (state.playSeconds < (state.world.movedAt ?? -10) + 5) this.showMoved();
  }

  applySettings() {
    this.fps.setVisible(settings.fps);
    this.slots.forEach(({ number }, i) => number.setText(keyLabel(`slot${i + 1}`)));
    this.spell.number.setText(keyLabel('cast'));
  }

  showHelp() {
    const [bag, craft, use, run] = ['inventory', 'crafting', 'interact', 'run'].map(keyLabel);
    const move = ['up', 'left', 'down', 'right'].map(keyLabel);
    this.addNotice({ text: `${move.join(move.every((key) => key.length === 1) ? '' : ' ')} to move, ${run} to run`, tone: 'info', stay: 14000 });
    this.addNotice({ text: `Hold ${use} to gather or drink`, tone: 'info', stay: 14000 });
    this.addNotice({ text: 'Click to attack toward the cursor', tone: 'info', stay: 14000 });
    this.addNotice({ text: `${bag} opens your bag, ${craft} is crafting`, tone: 'info', stay: 14000 });
  }

  /** For saves from before the forest existed. */
  showMoved() {
    this.addNotice({ text: 'You wake in a larger forest', tone: 'info', stay: 14000 });
    this.addNotice({ text: 'Everything you built or stored', tone: 'info', stay: 14000 });
    this.addNotice({ text: 'is in the chests just south of you', tone: 'info', stay: 14000 });
  }

  showGoal() {
    if (!session.state) return;
    const goal = currentGoal();
    this.setText(this.goalName, goal?.name ?? '');
    this.setText(this.goal, goal?.text ?? '');
  }

  createBar({ stat, label, fill }, x, y) {
    addText(this, x, y, label, 'fog');
    this.add.rectangle(x + 33, y - 1, BAR_WIDTH + 2, 9, color('black')).setOrigin(0);
    this.add.rectangle(x + 34, y, BAR_WIDTH, 7, color('slate_dark')).setOrigin(0);
    const bar = this.add.rectangle(x + 34, y, BAR_WIDTH, 7, color(fill)).setOrigin(0);
    const value = addText(this, x + 119, y, '', 'bone');
    return { stat, bar, value };
  }

  createExp() {
    this.level = addText(this, 0, 0, '', 'gold');
    this.points = addText(this, 0, 0, '', 'gold');
    this.expBack = this.add.rectangle(0, 0, 82, 5, color('black')).setOrigin(0);
    this.expBar = this.add.rectangle(0, 0, 80, 3, color('gold')).setOrigin(0);
  }

  /** The chosen spell, to the right of the quick slots. A shade shrinks while it is not ready. */
  createSpell() {
    const slot = this.createSlot(0);
    this.spell = { ...slot, shade: this.add.rectangle(0, 0, 20, 0, color('black'), 0.7).setOrigin(0) };
    this.spell.icon.setDepth(0);
  }

  createBoss() {
    this.boss = null;
    this.bossName = addText(this, 0, 0, '', 'gold').setOrigin(0.5, 0);
    this.bossBack = this.add.rectangle(0, 0, BOSS_WIDTH + 2, 8, color('black')).setOrigin(0);
    this.bossBar = this.add.rectangle(0, 0, BOSS_WIDTH, 6, color('crimson')).setOrigin(0);
    this.bossMarks = [0, 1].map(() => this.add.rectangle(0, 0, 1, 8, color('gold')).setOrigin(0)); // where a phase begins
    listen(this, 'boss:start', ({ boss }) => this.setBoss(boss));
    listen(this, 'boss:end', () => this.setBoss(null));
  }

  setBoss(boss) {
    this.boss = boss;
    this.placeNotices();
  }

  showBoss() {
    const { boss } = this;
    for (const part of [this.bossName, this.bossBack, this.bossBar, ...this.bossMarks]) part.setVisible(Boolean(boss));
    if (!boss) return;
    this.setText(this.bossName, boss.def.name);
    this.bossBar.width = Math.ceil((Math.max(0, boss.hp) / boss.def.health) * BOSS_WIDTH);
    const marks = [boss.def.phaseAt].flat();
    this.bossMarks.forEach((mark, i) => mark.setVisible(i < marks.length).setX(this.bossBar.x + Math.round((marks[i] ?? 0) * BOSS_WIDTH)));
  }

  showSpell() {
    const id = chosenSpell(session.state, spells);
    const { frame, icon, number, count, shade } = this.spell;
    for (const part of [frame, icon, number, count, shade]) part.setVisible(Boolean(id));
    if (!id) return;
    icon.setFrame(spells[id].icon);
    const wait = session.spellWaits?.[id] ?? 0;
    shade.height = Math.ceil(20 * Math.min(1, wait / spells[id].cooldown));
    this.setText(count, wait > 0 ? String(Math.ceil(wait)) : '');
    const { player } = session.state;
    icon.setAlpha(player.stats.stamina < spells[id].stamina || isSilenced(session.state, balance.effects) ? 0.35 : 1);
  }

  createSlot(i) {
    const frame = this.add.rectangle(0, 0, 22, 22, color('ink'), 0.85).setOrigin(0);
    frame.setStrokeStyle(1, color('stone'));
    return {
      frame,
      icon: this.add.image(0, 0, 'items', 0).setOrigin(0),
      number: addText(this, 0, 0, '', 'gold'),
      count: addText(this, 0, 0, '', 'white').setOrigin(1, 0)
    };
  }

  layout() {
    const { width, height } = view;
    const middle = Math.round(width / 2);
    this.clock.setPosition(middle, MARGIN);
    this.fps.setPosition(width - MARGIN, MARGIN);
    this.prompt.setPosition(middle, height - 40);
    this.level.setPosition(MARGIN, height - 22);
    this.points.setPosition(MARGIN, height - 34);
    this.expBack.setPosition(MARGIN, height - 11);
    this.expBar.setPosition(MARGIN + 1, height - 10);
    this.bossName.setPosition(middle, 22);
    this.bossBack.setPosition(middle - BOSS_WIDTH / 2 - 1, 34);
    this.bossBar.setPosition(middle - BOSS_WIDTH / 2, 35);
    this.bossMarks.forEach((mark) => mark.setPosition(middle, 34));
    this.title.setPosition(middle, 48);
    this.spell.shade.setPosition(middle + this.slots.length * 13 + 9, height - 29);
    [...this.slots, this.spell].forEach(({ frame, icon, number, count }, i) => {
      const x = middle - this.slots.length * 13 + i * 26 + (i === this.slots.length ? 8 : 0);
      const y = height - 30;
      frame.setPosition(x, y);
      icon.setPosition(x + 3, y + 3);
      number.setPosition(x + 2, y + 1);
      count.setPosition(x + 22, y + 13);
    });
  }

  drawSlots() {
    const { quickSlots, inventory, player } = session.state;
    const worn = Object.values(player.equipment);
    this.slots.forEach(({ frame, icon, count }, i) => {
      const id = quickSlots[i];
      const amount = id ? countItem(inventory, id) + Number(worn.includes(id)) : 0;
      icon.setVisible(Boolean(id)).setAlpha(amount > 0 ? 1 : 0.35);
      if (id) icon.setFrame(items[id].icon);
      // A bow shows its arrows, other weapons need no number.
      const { weapon } = items[id] ?? {};
      const shown = weapon?.ammo ? countItem(inventory, weapon.ammo) : amount;
      count.setText(id && (!weapon || weapon.ammo) ? String(shown) : '');
      frame.setStrokeStyle(1, color(id && worn.includes(id) ? 'gold' : 'stone'));
    });
  }

  update(time) {
    const { state } = session;
    if (!state) return;
    const { stats, level, exp, points } = state.player;
    const { max } = playerStats();
    for (const { stat, bar, value } of this.bars) {
      // After death the state already holds the next life, so show an empty health bar.
      const shown = stat === 'health' && session.dead ? 0 : stats[stat];
      bar.width = Math.ceil((shown / max[stat]) * BAR_WIDTH);
      const low = shown < balance.survival.warnBelow && stat !== 'stamina';
      if (stat === 'temperature') bar.setFillStyle(color(this.warmthColor(shown)));
      const alarming = low || (stat === 'temperature' && shown > balance.temperature.hot);
      bar.setAlpha(alarming && Math.floor(time / 300) % 2 === 0 ? 0.4 : 1);
      const text = String(Math.ceil(shown));
      if (value.text !== text) value.setText(text);
    }
    this.setText(this.level, `Lv ${level}`);
    this.setText(this.points, this.pointsText(points, skillPoints(state.player, balance.skills)));
    const progress = level >= balance.progression.levelCap ? 1 : exp / expToNext(level, balance.progression);
    this.expBar.width = Math.floor(progress * 80);
    const active = Object.entries(state.player.effects);
    const effects = active.filter(([name]) => !balance.effects[name].good).map(([name]) => balance.effects[name].name);
    const boons = active.filter(([name]) => balance.effects[name].good);
    this.setText(this.boons, boons.map(([name, left]) => `[${balance.effects[name].name} ${clockText(left)}]`).join(' '));
    if (stats.hunger === 0) effects.push('Starving');
    if (stats.thirst === 0) effects.push('Dehydrated');
    if (stats.temperature < balance.temperature.cold) {
      effects.push(stats.temperature < balance.temperature.freezing ? 'Freezing' : 'Cold');
    }
    if (stats.temperature > balance.temperature.hot) effects.push('Overheated');
    if (stats.exhausted) effects.push('Exhausted');
    this.setText(this.status, effects.map((name) => `[${name}]`).join(' '));
    const { minutes } = state.world;
    this.setText(this.clock, `Day ${dayOf(minutes)}  ${timeText(minutes)}`);
    this.placeNotices();
    this.showSpell();
    this.showBoss();
  }

  pointsText(points, skills) {
    const parts = [...(points ? [`${points} points`] : []), ...(skills ? [`${skills} skill${skills > 1 ? 's' : ''}`] : [])];
    return parts.length ? `[${keyLabel('character')}] ${parts.join(', ')}` : '';
  }

  warmthColor(value) {
    const { cold, hot } = balance.temperature;
    return value < cold ? 'ice' : value > hot ? 'ember' : 'moss_light';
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
    const top = this.boss ? 48 : 22; // below the bar of a boss
    this.notices.forEach((label, i) => label.setPosition(view.width - MARGIN, top + i * 12));
  }

  showTitle(name) {
    this.title.setText(name).setAlpha(1);
    this.tweens.killTweensOf(this.title);
    this.tweens.add({ targets: this.title, alpha: 0, delay: 2500, duration: 800 });
  }
}

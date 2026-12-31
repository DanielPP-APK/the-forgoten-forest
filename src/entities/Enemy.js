import Phaser from 'phaser';
import assets from '../data/assets.json';
import balance from '../data/balance.json';
import enemies from '../data/enemies.json';
import { DEPTH } from '../config.js';
import { EventBus } from '../core/EventBus.js';
import { eliteOf } from '../systems/eliteRules.js';

/** One reusable enemy. Its numbers come from enemies.json, its decisions from entities/ai. */
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene) {
    super(scene, 0, 0, 'enemy_slime');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.shadow = scene.add.image(0, 0, 'fx_shadow').setDepth(DEPTH.shadow);
    this.setDepth(DEPTH.entities);
    this.retire();
  }

  /** Bring it into the world. `spawnKey` links it to a spawn point, or is null. */
  spawn(type, x, y, spawnKey = null, elite = false) {
    return this.setup(type, elite ? eliteOf(enemies[type], balance.elites) : enemies[type], x, y, spawnKey, elite);
  }

  /** Start afresh with the given numbers. */
  setup(type, def, x, y, spawnKey = null, elite = false) {
    Object.assign(this, {
      type, def, spawnKey,
      elite: elite ? def.elite : null, // its special ability
      enraged: null, // its normal numbers, while it rages
      shield: null, // the direction a shield points in
      blind: 0, // seconds since it last saw the player
      hp: def.health,
      home: { x, y },
      state: 'idle',
      timer: 0.5 + Math.random() * 2,
      aim: 0,
      left: Math.random() < 0.5, // art is drawn facing right
      upright: Math.random() < 0.5, // facing up or down, not to a side
      up: false,
      hold: 0, // seconds until it may turn again
      struck: false, // whether the current attack already hit
      provoked: 0,
      avoid: 0, avoidSide: 1,
      flash: 0,
      knock: { x: 0, y: 0, left: 0 },
      memory: {} // scratch space for its behavior
    });
    const detail = assets.sheets[def.sheet].detail ?? 1; // pixels of the picture for each pixel of the world
    this.setTexture(def.sheet).setOrigin(0.5, 1).setScale((def.scale ?? 1) / detail).setAlpha(1);
    this.untint();
    this.enableBody(true, x, y, true, true);
    const [width, height] = [def.body.width * detail, def.body.height * detail];
    this.body.setSize(width, height, false);
    this.body.setOffset((this.width - width) / 2, this.height - height);
    this.shadow.setVisible(true).setScale(def.shadow ?? def.scale ?? 1);
    this.animate('idle');
    return this;
  }

  /** Take it out of the world until it is needed again. */
  retire() {
    this.disableBody(true, true);
    this.shadow.setVisible(false);
    this.state = 'retired';
  }

  get alive() {
    return this.state !== 'retired' && this.state !== 'dying';
  }

  /** Can nothing hold it in place? */
  get steadfast() {
    return false;
  }

  get middleY() {
    return this.y - this.def.height / 2;
  }

  enter(state, seconds) {
    this.state = state;
    this.timer = seconds;
  }

  untint() {
    this.clearTint();
  }

  enrage(def) {
    this.enraged = this.def;
    this.def = def;
  }

  calm() {
    this.def = this.enraged;
    this.enraged = null;
    this.memory.used = false;
  }

  /** Does its shield catch a blow that travels in this direction? */
  blocks(angle) {
    const { guard } = this.def;
    if (!guard || this.shield === null || (this.state !== 'chase' && this.state !== 'alert')) return false;
    return Math.cos(angle + Math.PI - this.shield) > Math.cos((guard.arc * Math.PI) / 360);
  }

  /** @returns true if this killed it */
  takeHit(amount, angle, force) {
    this.hp -= amount;
    this.flash = 0.09;
    this.provoked = 4;
    this.setTintFill(0xf6f1de);
    // Nothing stops a charge or a leap once it has started.
    if (this.state !== 'strike') {
      force *= this.def.knockback ?? 1;
      this.knock = { x: Math.cos(angle) * force, y: Math.sin(angle) * force, left: 0.12 };
    }
    if (this.hp > 0) {
      EventBus.emit('enemy:hit', { enemy: this });
      return false;
    }
    this.enter('dying', 0.45);
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.setFlipX(this.left).play(`${this.def.sheet}_die`); // drawn from the side only
    EventBus.emit('enemy:died', { enemy: this, type: this.type, x: this.x, y: this.y });
    return true;
  }

  /** The side of it that we see. */
  get view() {
    if (this.upright) return this.up ? 'up' : 'down';
    return this.left ? 'left' : 'right';
  }

  faceAngle(angle) {
    // In a crowd every push changes its path, so a walker keeps its view for a moment.
    if (this.hold > 0 && this.state !== 'windup' && this.state !== 'alert') return;
    const before = this.view;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    if (Math.abs(dx) > 0.15) this.left = dx < 0; // going straight up or down, it keeps its side
    if (Math.abs(dy) > 0.15) this.up = dy < 0;
    // On a diagonal it keeps the view it has, so it does not flicker between two.
    this.upright = Math.abs(dy) > Math.abs(dx) * (this.upright ? 0.8 : 1.25);
    if (this.view !== before) this.hold = 0.25;
  }

  animate(action) {
    const { sheet } = this.def;
    const { rows } = assets.directional[sheet];
    const { view } = this;
    const side = rows.length === 1 ? rows[0] : view === 'left' ? 'right' : view;
    this.setFlipX(rows.length === 1 ? this.left : view === 'left');
    this.play(`${sheet}_${action}_${side}`, true);
  }

  /** Runs every frame, whatever it is doing. */
  tick(seconds) {
    this.provoked = Math.max(0, this.provoked - seconds);
    this.hold = Math.max(0, this.hold - seconds);
    if (this.flash > 0) {
      this.flash -= seconds;
      if (this.flash <= 0) this.untint();
    }
  }

  syncShadow() {
    this.shadow.setPosition(this.x, this.y - 1);
  }
}

import Phaser from 'phaser';
import enemies from '../data/enemies.json';
import { DEPTH } from '../config.js';
import { EventBus } from '../core/EventBus.js';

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
  spawn(type, x, y, spawnKey = null) {
    const def = enemies[type];
    Object.assign(this, {
      type, def, spawnKey,
      hp: def.health,
      home: { x, y },
      state: 'idle',
      timer: 0.5 + Math.random() * 2,
      aim: 0,
      facing: 'down',
      struck: false, // whether the current attack already hit
      provoked: 0,
      avoid: 0, avoidSide: 1,
      flash: 0,
      knock: { x: 0, y: 0, left: 0 },
      memory: {} // scratch space for its behavior
    });
    this.setTexture(def.sheet).setOrigin(0.5, 1).setScale(def.scale ?? 1).setAlpha(1).clearTint();
    this.enableBody(true, x, y, true, true);
    this.body.setSize(def.body.width, def.body.height, false);
    this.body.setOffset((this.width - def.body.width) / 2, this.height - def.body.height);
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

  get middleY() {
    return this.y - this.def.height / 2;
  }

  enter(state, seconds) {
    this.state = state;
    this.timer = seconds;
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
    this.play(`${this.def.sheet}_die`);
    EventBus.emit('enemy:died', { enemy: this, type: this.type, x: this.x, y: this.y });
    return true;
  }

  faceAngle(angle) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    if (Math.abs(dx) > Math.abs(dy) * 0.9) this.facing = dx > 0 ? 'right' : 'left';
    else this.facing = dy > 0 ? 'down' : 'up';
  }

  animate(action) {
    const { sheet, directions } = this.def;
    const side = directions === 1 ? 'any' : this.facing === 'left' ? 'right' : this.facing;
    this.setFlipX(this.facing === 'left');
    this.play(`${sheet}_${action}_${side}`, true);
  }

  /** Runs every frame, whatever it is doing. */
  tick(seconds) {
    this.provoked = Math.max(0, this.provoked - seconds);
    if (this.flash > 0) {
      this.flash -= seconds;
      if (this.flash <= 0) this.clearTint();
    }
  }

  syncShadow() {
    this.shadow.setPosition(this.x, this.y - 1);
  }
}

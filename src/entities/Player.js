import Phaser from 'phaser';
import assets from '../data/assets.json';
import balance from '../data/balance.json';
import { DEPTH } from '../config.js';
import { playerStats } from '../core/playerStats.js';
import { session } from '../core/session.js';
import { facingFor, velocityFor } from '../systems/movement.js';

const { walkSpeed, runSpeed, body } = balance.player;

const DETAIL = assets.sheets.player.detail; // pixels of the picture for each pixel of the world

/** The player character. Its position is the point between its feet. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, saved) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.saved = saved;
    this.facing = saved.facing;
    this.running = false;
    this.action = null; // { name, left, done, moveFactor }
    this.knock = { x: 0, y: 0, left: 0 };
    this.setOrigin(0.5, 1).setDepth(DEPTH.entities).setScale(1 / DETAIL);
    // The body is measured in pixels of the picture.
    const [width, height] = [body.width * DETAIL, body.height * DETAIL];
    this.body.setSize(width, height, false);
    this.body.setOffset((this.width - width) / 2, this.height - height);
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(x, y, 'fx_shadow').setDepth(DEPTH.shadow);
    this.animate('idle');
  }

  /** True while an action such as gathering holds the player in place. */
  get busy() {
    return this.action !== null || session.dead;
  }

  /** @param {import('../core/Input.js').Input} input */
  control(input, deltaMs) {
    if (session.dead) return;
    if (this.action) {
      this.action.left -= deltaMs;
      if (this.action.left <= 0) {
        const { done } = this.action;
        this.action = null;
        done?.();
      }
    }
    if (this.knock.left > 0) {
      this.knock.left -= deltaMs / 1000;
      this.setVelocity(this.knock.x, this.knock.y);
      return;
    }

    const { speed } = playerStats();
    if (this.action) {
      const slow = velocityFor(input.direction(), walkSpeed * (1 + speed) * this.action.moveFactor);
      this.setVelocity(slow.x, slow.y);
      return;
    }

    const direction = input.direction();
    const moving = direction.x !== 0 || direction.y !== 0;
    this.running = moving && input.isDown('run') && !this.saved.stats.exhausted;
    const velocity = velocityFor(direction, (this.running ? runSpeed : walkSpeed) * (1 + speed));

    this.setVelocity(velocity.x, velocity.y);
    this.facing = facingFor(direction, this.facing);
    this.animate(!moving ? 'idle' : this.running ? 'run' : 'walk');
  }

  /** Do something for a while, then call `done`. A moveFactor above 0 allows slow walking. */
  act(name, duration, done = null, moveFactor = 0) {
    this.action = { name, left: duration, done, moveFactor };
    this.running = false;
    this.setVelocity(0, 0);
    this.anims.stop();
    this.animate(name);
  }

  face(x, y) {
    const dx = x - this.body.center.x;
    const dy = y - this.body.center.y;
    if (Math.abs(dx) > Math.abs(dy)) this.facing = dx > 0 ? 'right' : 'left';
    else this.facing = dy > 0 ? 'down' : 'up';
  }

  /** Pushed back by a blow. Interrupts gathering, but not a swing already under way. */
  stagger(angle, force) {
    if (this.action?.moveFactor === 0) this.action = null;
    this.knock = { x: Math.cos(angle) * force, y: Math.sin(angle) * force, left: 0.12 };
    if (!this.action) this.animate('hurt');
  }

  die() {
    this.action = null;
    this.running = false;
    this.setVelocity(0, 0).setAlpha(1).clearTint();
    this.play('player_die');
  }

  animate(action) {
    // Art is drawn facing right; left is its mirror image.
    const side = this.facing === 'left' ? 'right' : this.facing;
    this.setFlipX(this.facing === 'left');
    this.play(`player_${action}_${side}`, true);
  }

  /** Call after physics has moved the body. */
  afterPhysics() {
    this.shadow.setPosition(this.x, this.y - 1);
    if (session.dead) return; // the saved position already points at the respawn place
    this.saved.x = this.x;
    this.saved.y = this.y;
    this.saved.facing = this.facing;
  }
}

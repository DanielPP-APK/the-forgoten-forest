import Phaser from 'phaser';
import balance from '../data/balance.json';
import { DEPTH } from '../config.js';
import { session } from '../core/session.js';
import { facingFor, velocityFor } from '../systems/movement.js';

const { walkSpeed, runSpeed, body } = balance.player;

/** The player character. Its position is the point between its feet. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, saved) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.saved = saved;
    this.facing = saved.facing;
    this.running = false;
    this.action = null; // { name, left, done }
    this.setOrigin(0.5, 1).setDepth(DEPTH.entities);
    this.body.setSize(body.width, body.height, false);
    this.body.setOffset((this.width - body.width) / 2, this.height - body.height);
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
      if (this.action.left > 0) return;
      const { done } = this.action;
      this.action = null;
      done();
    }

    const direction = input.direction();
    const moving = direction.x !== 0 || direction.y !== 0;
    this.running = moving && input.isDown('run') && !this.saved.stats.exhausted;
    const velocity = velocityFor(direction, this.running ? runSpeed : walkSpeed);

    this.setVelocity(velocity.x, velocity.y);
    this.facing = facingFor(direction, this.facing);
    this.animate(!moving ? 'idle' : this.running ? 'run' : 'walk');
  }

  /** Stand still and do something for a while, then call `done`. */
  act(name, duration, done) {
    this.action = { name, left: duration, done };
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

  die() {
    this.action = null;
    this.running = false;
    this.setVelocity(0, 0);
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

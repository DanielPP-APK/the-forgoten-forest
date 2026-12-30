import Phaser from 'phaser';
import balance from '../data/balance.json';
import { DEPTH } from '../config.js';
import { facingFor, velocityFor } from '../systems/movement.js';

const { walkSpeed, runSpeed, body } = balance.player;

/** The player character. Its position is the point between its feet. */
export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.facing = 'down';
    this.setOrigin(0.5, 1).setDepth(DEPTH.entities);
    this.body.setSize(body.width, body.height, false);
    this.body.setOffset((this.width - body.width) / 2, this.height - body.height);
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(x, y, 'fx_shadow').setDepth(DEPTH.shadow);
    this.animate('idle');
  }

  /** @param {import('../core/Input.js').Input} input */
  control(input) {
    const direction = input.direction();
    const moving = direction.x !== 0 || direction.y !== 0;
    const running = moving && input.isDown('run');
    const velocity = velocityFor(direction, running ? runSpeed : walkSpeed);

    this.setVelocity(velocity.x, velocity.y);
    this.facing = facingFor(direction, this.facing);
    this.animate(!moving ? 'idle' : running ? 'run' : 'walk');
  }

  animate(action) {
    // Art is drawn facing right; left is its mirror image.
    const side = this.facing === 'left' ? 'right' : this.facing;
    this.setFlipX(this.facing === 'left');
    this.play(`player_${action}_${side}`, true);
  }

  /** Call after physics has moved the body. */
  syncShadow() {
    this.shadow.setPosition(this.x, this.y - 1);
  }
}

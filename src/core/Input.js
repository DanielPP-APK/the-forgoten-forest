import Phaser from 'phaser';
import controls from '../data/controls.json';

/** Turns physical keys into named actions, so game code never mentions a specific key. */
export class Input {
  constructor(scene, bindings = controls.bindings) {
    this.keys = {};
    for (const [action, codes] of Object.entries(bindings)) {
      this.keys[action] = codes.map((code) => scene.input.keyboard.addKey(code));
    }
    // Releases that happen while a menu is open never arrive, so forget held keys.
    const forget = () => scene.input.keyboard.resetKeys();
    const { RESUME, SHUTDOWN } = Phaser.Scenes.Events;
    scene.events.on(RESUME, forget);
    scene.events.once(SHUTDOWN, () => scene.events.off(RESUME, forget));
  }

  isDown(action) {
    return this.keys[action].some((key) => key.isDown);
  }

  /** True once per press. */
  justPressed(action) {
    return this.keys[action].filter((key) => Phaser.Input.Keyboard.JustDown(key)).length > 0;
  }

  /** Raw direction, each axis -1, 0 or 1. Opposite keys cancel out. */
  direction() {
    return {
      x: Number(this.isDown('right')) - Number(this.isDown('left')),
      y: Number(this.isDown('down')) - Number(this.isDown('up'))
    };
  }
}

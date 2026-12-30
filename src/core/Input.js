import controls from '../data/controls.json';

/** Turns physical keys into named actions, so game code never mentions a specific key. */
export class Input {
  constructor(scene, bindings = controls.bindings) {
    this.keys = {};
    for (const [action, codes] of Object.entries(bindings)) {
      this.keys[action] = codes.map((code) => scene.input.keyboard.addKey(code));
    }
  }

  isDown(action) {
    return this.keys[action].some((key) => key.isDown);
  }

  /** Raw direction, each axis -1, 0 or 1. Opposite keys cancel out. */
  direction() {
    return {
      x: Number(this.isDown('right')) - Number(this.isDown('left')),
      y: Number(this.isDown('down')) - Number(this.isDown('up'))
    };
  }
}

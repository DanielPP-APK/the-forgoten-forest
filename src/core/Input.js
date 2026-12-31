import Phaser from 'phaser';
import { bindings } from './bindings.js';
import { listen } from './EventBus.js';

/** Turns physical keys into named actions, so game code never mentions a specific key. */
export class Input {
  constructor(scene) {
    this.scene = scene;
    this.keys = {};
    this.mouseReady = false; // a click that closed a menu must not also swing a weapon
    this.readKeys();
    listen(scene, 'settings:changed', () => this.readKeys());
    // Releases that happen while a menu is open never arrive, so forget held keys.
    const forget = () => {
      scene.input.keyboard.resetKeys();
      this.mouseReady = false;
    };
    const { RESUME, SHUTDOWN } = Phaser.Scenes.Events;
    scene.events.on(RESUME, forget);
    scene.events.once(SHUTDOWN, () => scene.events.off(RESUME, forget));
  }

  readKeys() {
    const { keyboard } = this.scene.input;
    keyboard.removeAllKeys();
    for (const [action, codes] of Object.entries(bindings())) this.keys[action] = codes.map((code) => keyboard.addKey(code));
  }

  isDown(action) {
    return this.keys[action].some((key) => key.isDown);
  }

  /** True once per press. */
  justPressed(action) {
    return this.keys[action].filter((key) => Phaser.Input.Keyboard.JustDown(key)).length > 0;
  }

  /** Is a mouse button held? Button is "left" or "right". */
  mouse(button) {
    const pointer = this.scene.input.activePointer;
    const left = pointer.leftButtonDown();
    const right = pointer.rightButtonDown();
    if (!left && !right) this.mouseReady = true;
    return this.mouseReady && (button === 'left' ? left : right);
  }

  /** The point in the world under the mouse. */
  aim() {
    const { activePointer } = this.scene.input;
    return this.scene.cameras.main.getWorldPoint(activePointer.x, activePointer.y);
  }

  /** Raw direction, each axis -1, 0 or 1. Opposite keys cancel out. */
  direction() {
    return {
      x: Number(this.isDown('right')) - Number(this.isDown('left')),
      y: Number(this.isDown('down')) - Number(this.isDown('up'))
    };
  }
}

import Phaser from 'phaser';
import controls from '../data/controls.json';

const { KeyCodes } = Phaser.Input.Keyboard;

/** The actions a pressed key stands for. */
export function actionsFor(keyCode) {
  return Object.entries(controls.bindings)
    .filter(([, keys]) => keys.some((key) => KeyCodes[key] === keyCode))
    .map(([action]) => action);
}

/** Text for a key, for prompts such as "[E] Drink". */
export const keyLabel = (action) => controls.bindings[action][0];

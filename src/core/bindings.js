import Phaser from 'phaser';
import controls from '../data/controls.json';
import { settings } from './settings.js';
import { keyName, withKeys } from './settingsRules.js';

const { KeyCodes } = Phaser.Input.Keyboard;

/** The keys of every action, with the player's own choices. */
export const bindings = () => withKeys(controls.bindings, settings.keys);

/** The actions a pressed key stands for. */
export function actionsFor(keyCode) {
  return Object.entries(bindings())
    .filter(([, keys]) => keys.some((key) => KeyCodes[key] === keyCode))
    .map(([action]) => action);
}

/** The name of a pressed key, as used in controls.json. */
export const keyFor = (keyCode) => Object.keys(KeyCodes).find((name) => KeyCodes[name] === keyCode);

/** Text for a key, for prompts such as "[E] Drink". */
export const keyLabel = (action) => keyName(bindings()[action][0]);

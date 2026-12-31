import controls from '../data/controls.json';
import data from '../data/settings.json';
import { EventBus } from './EventBus.js';
import { cleanSettings } from './settingsRules.js';

const KEY = 'forgotten-forest:settings'; // apart from the saves, so loading a game never changes them
export const CHANGEABLE = Object.keys(data.controls);

function read() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY));
  } catch {
    return null; // blocked or damaged
  }
}

export const settings = cleanSettings(read(), data.defaults, controls.bindings, CHANGEABLE);

/** Change some settings, remember them, and tell everyone. */
export function changeSettings(change) {
  Object.assign(settings, change);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Blocked storage: the settings still work until the page is closed.
  }
  EventBus.emit('settings:changed');
}

/** Shake the camera, unless the player turned that off. */
export function shake(scene, ms, strength) {
  if (settings.shake) scene.cameras.main.shake(ms, strength / scene.cameras.main.zoom);
}

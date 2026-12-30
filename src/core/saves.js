import items from '../data/items.json';
import zones from '../data/zones.json';
import { SaveManager } from './SaveManager.js';

// Some browsers throw on the mere mention of localStorage when it is blocked.
const storage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key)
};

export const saves = new SaveManager(storage, { items, zones: zones.zones });
export const AUTO = 'auto';
export const MANUAL = ['1', '2', '3'];

/** The most recent save that can be loaded, or undefined. */
export function newestSave() {
  return [AUTO, ...MANUAL]
    .map((slot) => saves.load(slot))
    .filter(({ status }) => status === 'ok')
    .sort((a, b) => b.savedAt - a.savedAt)[0];
}

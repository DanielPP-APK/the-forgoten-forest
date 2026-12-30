import balance from '../data/balance.json';
import items from '../data/items.json';
import zones from '../data/zones.json';
import { AUTO, saves } from './saves.js';
import { notice, session } from './session.js';
import { createState } from './state.js';

/** Enter the world with a state. Also used after death and after loading. */
export function play(scene, state) {
  session.state = state;
  session.dead = false;
  scene.scene.stop('Title');
  scene.scene.stop('Hud');
  scene.scene.launch('Zone', { zoneId: state.player.zone });
}

/** Go to another zone. Call it from the Zone scene. `at` names an arrival point on the new map. */
export function travel(scene, zoneId, at) {
  session.state.player.zone = zoneId; // the new zone sets the position from `at`
  scene.scene.stop('Hud');
  scene.scene.restart({ zoneId, at });
}

export const newGame = (scene) => play(scene, createState(balance, items, zones.start));

export function saveTo(slot) {
  const saved = saves.save(slot, session.state);
  if (!saved) notice('Could not save. Browser storage is full or blocked.', 'bad');
  return saved;
}

export function quitToTitle(scene) {
  saveTo(AUTO);
  session.state = null;
  scene.scene.stop('Hud');
  scene.scene.stop('Zone');
  scene.scene.launch('Title');
}

// Pure rules for treasure hunts and the hidden dungeons. What was dug up is listed in the
// zone's `opened`, like gates and chests, so a hunt needs nothing of its own in the save.
import { isActive } from './questRules.js';

/** Every dig spot, in the order of the pictures in sketches.png: [{ id, zone, hunt, step, ... }]. */
export const spotsOf = (hunts) =>
  Object.entries(hunts).flatMap(([hunt, { spots }]) => spots.map((spot, step) => ({ ...spot, hunt, step })));

export const isDug = (state, { id, zone }) => Boolean(state.world.zones[zone]?.opened.includes(id));

/** The spot a hunt is looking for now, or null when everything was found or the hunt has not begun. */
export function wantedSpot(hunts, state, hunt) {
  const { quest, spots } = hunts[hunt];
  return isActive(state, quest) ? spots.find((spot) => !isDug(state, spot)) ?? null : null;
}

/** Which spot does the map of a hunt show: 0 or 1? */
export function mapStep(hunts, state, hunt) {
  const { spots } = hunts[hunt];
  const next = spots.findIndex((spot) => !isDug(state, spot));
  return next < 0 ? spots.length - 1 : next;
}

/** What digging here gives: "found", "close", "near" or "nothing". */
export function digResult(distance, { hit, veryClose, near }) {
  if (distance <= hit) return 'found';
  if (distance <= veryClose) return 'close';
  return distance <= near ? 'near' : 'nothing';
}

/** Does the player have this anywhere: worn, in the bag, in a chest or in a grave? */
export function owns({ player, inventory, world }, id) {
  const stores = [
    inventory, ...world.graves.map(({ items }) => items),
    ...Object.values(world.zones).flatMap(({ placed }) => placed.map(({ items = [] }) => items))
  ];
  return Object.values(player.equipment).includes(id) || stores.some((slots) => slots.some((slot) => slot?.id === id));
}

/** There is only one of each mythical item. Whoever has it finds something else instead. */
export const withoutRepeats = (things, state, instead) =>
  things.map((thing) => (instead[thing.id] && owns(state, thing.id) ? { ...thing, id: instead[thing.id] } : thing));

/** Has everything that guards a room been killed? `spawns` holds the kill times of the zone. */
export const isCleared = (keys, spawns) => keys.length > 0 && keys.every((key) => key in spawns);

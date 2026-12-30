import { addItem } from './inventoryRules.js';

// Worn items are kept as ids in player.equipment and are not in the bag.
export const emptyEquipment = () => ({
  main: null, off: null, head: null, body: null, legs: null, feet: null, acc1: null, acc2: null
});

/** Where an item is worn: a slot name, "acc" for either accessory slot, or null. */
export const wornAt = (item) => item.weapon?.hand ?? item.equip ?? null;

export const wearing = (equipment, id) => Object.keys(equipment).find((slot) => equipment[slot] === id) ?? null;

export function slotFor(item, equipment) {
  const place = wornAt(item);
  if (place !== 'acc') return place;
  return equipment.acc1 && !equipment.acc2 ? 'acc2' : 'acc1';
}

/** Put on the item in a bag slot. Whatever was worn there takes its place in the bag. */
export function equip(inventory, equipment, index, items) {
  const { id } = inventory[index];
  const slot = slotFor(items[id], equipment);
  if (!slot || wearing(equipment, id)) return false;
  const old = equipment[slot];
  equipment[slot] = id;
  inventory[index] = old ? { id: old, qty: 1 } : null; // things you wear never stack
  return true;
}

/** Back into the bag. Returns false if the bag is full. */
export function unequip(inventory, equipment, slot, items) {
  if (!equipment[slot] || addItem(inventory, equipment[slot], 1, items) > 0) return false;
  equipment[slot] = null;
  return true;
}

import items from '../data/items.json';
import { EventBus, listen } from '../core/EventBus.js';
import { playSound } from '../core/sfx.js';
import { notice } from '../core/session.js';
import { equip, unequip } from './equipmentRules.js';

/** Puts gear on and takes it off when the bag or a quick slot asks for it. */
export class EquipmentSystem {
  constructor({ scene, state }) {
    this.state = state;
    listen(scene, 'gear:on', ({ index }) => this.putOn(index));
    listen(scene, 'gear:off', ({ slot }) => this.takeOff(slot));
  }

  putOn(index) {
    const { inventory, player } = this.state;
    const item = items[inventory[index].id];
    if (!equip(inventory, player.equipment, index, items)) {
      notice('You already wear one of these', 'warn');
      return;
    }
    this.changed(`Equipped: ${item.name}`);
  }

  takeOff(slot) {
    const { inventory, player } = this.state;
    const item = items[player.equipment[slot]];
    if (unequip(inventory, player.equipment, slot, items)) this.changed(`Put away: ${item.name}`);
    else notice('Your bag is full', 'warn');
  }

  changed(text) {
    playSound('equip');
    notice(text);
    EventBus.emit('inventory:changed');
  }
}

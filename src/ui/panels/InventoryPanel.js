import items from '../../data/items.json';
import { keyLabel } from '../../core/bindings.js';
import { EventBus } from '../../core/EventBus.js';
import { playerStats } from '../../core/playerStats.js';
import { session } from '../../core/session.js';
import { wearing, wornAt } from '../../systems/equipmentRules.js';
import { isUsable, sortSlots } from '../../systems/inventoryRules.js';
import { effectLines, kindOf, rarityColor } from '../itemText.js';
import { Panel } from '../Panel.js';

const COLUMNS = 6;
const CELL = 26;
const BAG = 100; // left edge of the bag
const INFO = 266; // left edge of the details

// Where each worn slot sits, its name, and the item whose faint icon marks it when empty.
const GEAR = {
  head: [1, 0, 'Head', 'hide_cap'],
  main: [0, 1, 'Main hand', 'club'],
  body: [1, 1, 'Body', 'hide_coat'],
  off: [2, 1, 'Off hand', 'bow'],
  legs: [1, 2, 'Legs', 'hide_trousers'],
  acc1: [0, 3, 'Accessory', 'fang_necklace'],
  feet: [1, 3, 'Feet', 'hide_boots'],
  acc2: [2, 3, 'Accessory', 'tusk_charm']
};

export class InventoryPanel extends Panel {
  hotkey = 'inventory';
  selected = 0; // a bag index, or the name of a worn slot
  discarding = false;

  build() {
    const { inventory, quickSlots } = session.state;
    const used = inventory.filter(Boolean).length;
    this.window(488, 184, 'Equipment');
    this.text(BAG, 5, `Bag ${used}/${inventory.length}`, 'gold');

    this.text(INFO, 5, `Gold ${session.state.player.gold}`, 'gold');

    // The bag comes first, so it has the focus when the screen opens.
    inventory.forEach((slot, i) => {
      const x = BAG + (i % COLUMNS) * CELL;
      const y = 27 + Math.floor(i / COLUMNS) * CELL;
      this.cell(x, y, i, slot?.id);
      if (!slot) return;
      const count = String(slot.qty);
      if (slot.qty > 1) this.text(x + 22 - count.length * 6, y + 13, count, 'white');
      const quick = quickSlots.indexOf(slot.id);
      if (quick >= 0) this.text(x + 2, y + 1, String(quick + 1), 'gold');
    });
    this.button(BAG, 154, 70, 'Sort', () => {
      sortSlots(inventory, items);
      EventBus.emit('inventory:changed');
    });
    this.gear();
    this.details();
  }

  gear() {
    const { equipment } = session.state.player;
    for (const [slot, [column, row, , ghost]] of Object.entries(GEAR)) {
      const x = 12 + column * CELL;
      const y = 27 + row * CELL;
      this.cell(x, y, slot, equipment[slot]);
      if (!equipment[slot]) this.icon(x + 3, y + 2, items[ghost].icon, 0.18);
    }
    this.text(12, 140, `Armor ${playerStats().armor}`, 'fog');
  }

  cell(x, y, key, id) {
    const item = items[id];
    const border = item?.rarity ? rarityColor(item) : 'stone_dark';
    this.box(x, y, 22, 22, key === this.selected ? 'slate' : 'slate_dark', border);
    if (item) this.icon(x + 3, y + 2, item.icon);
    this.choice(x, y, 22, 22, () => this.select(key), {
      cell: key,
      onSecondary: () => {
        this.select(key);
        this.use();
      }
    });
  }

  focus(index) {
    super.focus(index);
    const { cell } = this.choices[this.focused] ?? {};
    if (cell !== undefined) this.select(cell);
  }

  select(cell) {
    if (cell !== this.selected) this.discarding = false;
    this.selected = cell;
    this.redraw();
  }

  get isGear() {
    return typeof this.selected === 'string';
  }

  get selectedId() {
    const { player, inventory } = session.state;
    return this.isGear ? player.equipment[this.selected] : inventory[this.selected]?.id;
  }

  details() {
    const id = this.selectedId;
    this.box(INFO, 27, 210, 144, 'black', 'stone_dark');
    const left = INFO + 8;
    if (!id) {
      this.text(left, 35, this.isGear ? `${GEAR[this.selected][2]}: empty` : 'Nothing here.', 'stone_light');
      return;
    }
    const item = items[id];
    this.icon(left, 34, item.icon);
    this.text(left + 22, 34, item.name, rarityColor(item));
    this.text(left + 22, 45, kindOf(item), 'stone_light');
    this.text(left, 60, item.description, 'bone', 194);
    effectLines(id).forEach((line, i) => this.text(left, 84 + i * 11, line, 'moss_light'));

    if (this.isGear) {
      this.button(left, 146, 90, 'Take off', () => this.use());
      return;
    }
    const verb = wornAt(item) ? 'Equip' : item.place || item.use === 'campfire' ? 'Place' : item.use === 'map' ? 'Read' : 'Use';
    const can = wornAt(item) ? !wearing(session.state.player.equipment, id) : isUsable(item);
    if (isUsable(item)) this.text(left, 131, `Keys ${[1, 2, 3, 4, 5, 6].map((i) => keyLabel(`slot${i}`)).join(' ')}: set quick slot`, 'stone_light');
    this.button(left, 146, 90, verb, () => this.use(), can);
    this.button(left + 104, 146, 90, this.discarding ? 'Sure?' : 'Discard', () => this.discard(), item.category !== 'quest');
  }

  use() {
    const id = this.selectedId;
    if (!id) return;
    const item = items[id];
    if (this.isGear) {
      EventBus.emit('gear:off', { slot: this.selected });
    } else if (wornAt(item)) {
      EventBus.emit('gear:on', { index: this.selected });
    } else if (isUsable(item)) {
      // Things to build need a place in the world, so go back to it.
      if (item.place || item.use === 'campfire') this.menu.close();
      EventBus.emit('item:use', { id });
    }
  }

  discard() {
    if (this.discarding) {
      session.state.inventory[this.selected] = null;
      EventBus.emit('inventory:changed');
    }
    this.discarding = !this.discarding;
    this.redraw();
  }

  key(action) {
    const id = this.selectedId;
    if (!action.startsWith('slot') || !id || !isUsable(items[id])) return;
    const { quickSlots } = session.state;
    const target = Number(action.slice(4)) - 1;
    const current = quickSlots.indexOf(id);
    // Swap, so no item sits in two quick slots and nothing silently disappears.
    if (current >= 0) quickSlots[current] = quickSlots[target];
    quickSlots[target] = id;
    EventBus.emit('inventory:changed');
  }
}

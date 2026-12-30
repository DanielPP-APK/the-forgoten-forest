import items from '../../data/items.json';
import { EventBus } from '../../core/EventBus.js';
import { session } from '../../core/session.js';
import { countItem, isUsable, sortSlots } from '../../systems/inventoryRules.js';
import { Panel } from '../Panel.js';

const COLUMNS = 6;
const CELL = 26;
const NAMES = { hunger: 'Food', thirst: 'Water', health: 'Health' };

export class InventoryPanel extends Panel {
  hotkey = 'inventory';
  selected = 0;
  discarding = false;

  build() {
    const { inventory, quickSlots, player } = session.state;
    const held = Object.values(player.equipment);
    const used = inventory.filter(Boolean).length;
    this.window(400, 170, `Bag ${used}/${inventory.length}`);

    inventory.forEach((slot, i) => {
      const x = 12 + (i % COLUMNS) * CELL;
      const y = 27 + Math.floor(i / COLUMNS) * CELL;
      this.box(x, y, 22, 22, i === this.selected ? 'slate' : 'slate_dark', 'stone_dark');
      if (slot) {
        this.icon(x + 3, y + 2, items[slot.id].icon);
        const count = String(slot.qty);
        if (slot.qty > 1) this.text(x + 22 - count.length * 6, y + 13, count, 'white');
        if (held.includes(slot.id)) this.text(x + 2, y + 13, 'E', 'moss_light');
        const quick = quickSlots.indexOf(slot.id);
        if (quick >= 0) this.text(x + 2, y + 1, String(quick + 1), 'gold');
      }
      this.choice(x, y, 22, 22, () => this.select(i), {
        slot: i,
        onSecondary: () => {
          this.select(i);
          this.use();
        }
      });
    });
    this.button(12, 140, 70, 'Sort', () => {
      sortSlots(inventory, items);
      EventBus.emit('inventory:changed');
    });
    this.details();
  }

  focus(index) {
    super.focus(index);
    const slot = this.choices[this.focused]?.slot;
    if (slot !== undefined) this.select(slot);
  }

  select(slot) {
    if (slot !== this.selected) this.discarding = false;
    this.selected = slot;
    this.redraw();
  }

  details() {
    const slot = session.state.inventory[this.selected];
    this.box(178, 27, 210, 130, 'black', 'stone_dark');
    if (!slot) {
      this.text(186, 35, 'Nothing here.', 'stone_light');
      return;
    }
    const item = items[slot.id];
    this.icon(186, 34, item.icon);
    this.text(208, 34, item.name, 'gold');
    this.text(208, 45, item.category, 'stone_light');
    this.text(186, 58, item.description, 'bone', 194);
    if (item.restore) {
      const effects = Object.entries(item.restore).map(([name, amount]) => `${NAMES[name]} +${amount}`);
      this.text(186, 88, effects.join('  '), 'moss_light');
    }
    if (item.weapon) {
      const { damage, hand } = item.weapon;
      this.text(186, 88, `Damage ${damage}   ${hand === 'main' ? 'Left' : 'Right'} mouse button`, 'moss_light');
    }
    const usable = isUsable(item);
    const held = Object.values(session.state.player.equipment).includes(slot.id);
    const verb = !item.weapon ? 'Use' : held ? 'Put away' : 'Equip';
    if (usable) this.text(186, 108, 'Keys 1-6: set quick slot', 'stone_light');
    this.button(186, 132, 90, verb, () => this.use(), usable);
    this.button(290, 132, 90, this.discarding ? 'Sure?' : 'Discard', () => this.discard());
  }

  use() {
    const slot = session.state.inventory[this.selected];
    const item = slot && items[slot.id];
    if (!item || !isUsable(item)) return;
    // Fires need a place in the world, so go back to it.
    if (item.use === 'campfire') this.menu.close();
    EventBus.emit('item:use', { id: slot.id });
  }

  discard() {
    if (this.discarding) {
      const { inventory, player } = session.state;
      const { id } = inventory[this.selected];
      inventory[this.selected] = null;
      for (const [hand, held] of Object.entries(player.equipment)) {
        if (held === id && countItem(inventory, id) === 0) player.equipment[hand] = null;
      }
      EventBus.emit('inventory:changed');
    }
    this.discarding = !this.discarding;
    this.redraw();
  }

  key(action) {
    if (!action.startsWith('slot')) return;
    const slot = session.state.inventory[this.selected];
    if (!slot || !isUsable(items[slot.id])) return;
    const { quickSlots } = session.state;
    const target = Number(action.slice(4)) - 1;
    const current = quickSlots.indexOf(slot.id);
    // Swap, so no item sits in two quick slots and nothing silently disappears.
    if (current >= 0) quickSlots[current] = quickSlots[target];
    quickSlots[target] = slot.id;
    EventBus.emit('inventory:changed');
  }
}

import items from '../../data/items.json';
import { EventBus } from '../../core/EventBus.js';
import { playSound } from '../../core/sfx.js';
import { notice, session } from '../../core/session.js';
import { moveItem } from '../../systems/inventoryRules.js';
import { rarityColor } from '../itemText.js';
import { Panel } from '../Panel.js';

const COLUMNS = 6;
const CELL = 26;

export class ChestPanel extends Panel {
  build() {
    const chest = this.data.thing.items;
    const { inventory } = session.state;
    this.window(352, 210, 'Storage Chest');
    this.grid(12, 'Chest', chest, inventory);
    this.grid(186, 'Your bag', inventory, chest);
    this.button(12, 150, 74, 'Take all', () => this.moveAll(chest, inventory, () => true));
    this.button(94, 150, 74, 'Pack up', () => {
      if (!chest.some(Boolean)) this.menu.close();
      EventBus.emit('placed:pack', this.data.thing);
    });
    this.button(186, 150, 154, 'Store resources', () =>
      this.moveAll(inventory, chest, ({ id }) => items[id].category === 'resource')
    );
    const slot = this.choices[this.focused]?.slot;
    if (slot) this.text(12, 177, `${items[slot.id].name} x${slot.qty}`, rarityColor(items[slot.id]));
    this.text(12, 191, 'Click: move the stack.  Right click: move one.', 'stone_light');
  }

  grid(left, title, slots, other) {
    const used = slots.filter(Boolean).length;
    this.text(left, 25, `${title} ${used}/${slots.length}`, 'fog');
    slots.forEach((slot, i) => {
      const x = left + (i % COLUMNS) * CELL;
      const y = 38 + Math.floor(i / COLUMNS) * CELL;
      this.box(x, y, 22, 22, 'slate_dark', 'stone_dark');
      if (slot) {
        this.icon(x + 3, y + 2, items[slot.id].icon);
        const count = String(slot.qty);
        if (slot.qty > 1) this.text(x + 22 - count.length * 6, y + 13, count, 'white');
      }
      this.choice(x, y, 22, 22, () => this.move1(slots, i, other), {
        slot, onSecondary: () => this.move1(slots, i, other, 1)
      });
    });
  }

  move1(from, index, to, qty) {
    if (!from[index]) return;
    if (moveItem(from, index, to, items, qty) === 0) notice('There is no room', 'warn');
    else this.changed();
  }

  moveAll(from, to, wanted) {
    let moved = 0;
    from.forEach((slot, i) => {
      if (slot && wanted(slot)) moved += moveItem(from, i, to, items);
    });
    if (moved > 0) this.changed();
    else notice('Nothing to move, or no room', 'warn');
  }

  changed() {
    playSound('pickup');
    EventBus.emit('inventory:changed');
    this.redraw();
  }
}

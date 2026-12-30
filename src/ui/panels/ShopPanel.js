import balance from '../../data/balance.json';
import items from '../../data/items.json';
import shops from '../../data/shops.json';
import { keyLabel } from '../../core/bindings.js';
import { EventBus } from '../../core/EventBus.js';
import { playSound } from '../../core/sfx.js';
import { assignQuickSlot, notice, session } from '../../core/session.js';
import { dayOf } from '../../systems/clockRules.js';
import { buyOne, buyPrice, canSell, sellOne, sellPrice, shopToday } from '../../systems/shopRules.js';
import { effectLines, rarityColor } from '../itemText.js';
import { Panel } from '../Panel.js';

const COLUMNS = 6;
const CELL = 26;
const ROWS = 4;
const MESSAGES = {
  gold: 'You do not have enough gold', full: 'Your bag is full', none: 'Sold out',
  refused: 'They have no use for this', broke: 'They have no gold left today'
};

/** The merchant's goods on the left, your bag on the right. */
export class ShopPanel extends Panel {
  build() {
    const { state } = session;
    const { shop, name } = this.data;
    this.today = shopToday(state, shop, shops[shop], dayOf(state.world.minutes));
    this.window(352, 236, `Trade with ${name}`);
    this.text(12, 25, `${name}: ${this.today.gold} gold`, 'gold');
    this.text(186, 25, `You: ${state.player.gold} gold`, 'gold');

    const stock = Object.entries(this.today.stock).map(([id, qty]) => ({ id, qty }));
    this.grid(12, stock.slice(0, COLUMNS * ROWS), COLUMNS * ROWS, (id, all) => this.trade('buy', id, all), () => 1);
    this.grid(186, state.inventory, state.inventory.length, (id, all) => this.trade('sell', id, all), (id) =>
      canSell(items[id], shops[shop]) ? 1 : 0.3
    );
    this.details();
  }

  grid(left, slots, cells, onTrade, alpha) {
    for (let i = 0; i < cells; i++) {
      const slot = slots[i];
      const x = left + (i % COLUMNS) * CELL;
      const y = 38 + Math.floor(i / COLUMNS) * CELL;
      this.box(x, y, 22, 22, 'slate_dark', 'stone_dark');
      if (slot) {
        this.icon(x + 3, y + 2, items[slot.id].icon, alpha(slot.id));
        const count = String(slot.qty);
        if (slot.qty > 1) this.text(x + 22 - count.length * 6, y + 13, count, 'white');
      }
      const all = () => slot && onTrade(slot.id, slot.qty);
      this.choice(x, y, 22, 22, () => slot && onTrade(slot.id, 1), { slot, side: left, all, onSecondary: all });
    }
  }

  details() {
    const { slot, side } = this.choices[this.focused] ?? {};
    this.box(12, 146, 328, 62, 'black', 'stone_dark');
    this.text(12, 217, `Click or ${keyLabel('interact')}: one.  Right click or ${keyLabel('switch')}: the stack.`, 'stone_light');
    if (!slot) return;
    const item = items[slot.id];
    this.text(20, 153, item.name, rarityColor(item));
    const buying = side === 12;
    const price = buying ? buyPrice(item) : sellPrice(item, balance.shops);
    const label = !buying && !canSell(item, shops[this.data.shop]) ? MESSAGES.refused : `${buying ? 'Buy' : 'Sell'} for ${price} gold`;
    this.text(332 - label.length * 6, 153, label, buying && price > session.state.player.gold ? 'crimson' : 'gold');
    this.text(20, 165, item.description, 'bone', 312);
    this.text(20, 193, effectLines(slot.id).join('   '), 'moss_light');
  }

  key(action) {
    if (action === 'switch') this.choices[this.focused]?.all?.();
  }

  trade(kind, id, count) {
    const { state } = session;
    let result = 'none';
    let traded = 0;
    while (traded < count) {
      result = kind === 'buy'
        ? buyOne(state, this.today, id, items)
        : sellOne(state, this.today, id, shops[this.data.shop], items, balance.shops);
      if (result !== 'ok') break;
      traded += 1;
    }
    if (result !== 'ok') notice(MESSAGES[kind === 'sell' && result === 'gold' ? 'broke' : result], 'warn');
    if (traded === 0) return;
    playSound('coins');
    if (kind === 'buy') {
      assignQuickSlot(id);
      EventBus.emit('item:gained', { id });
    }
    EventBus.emit('inventory:changed');
    this.redraw();
  }
}

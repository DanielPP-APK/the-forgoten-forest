// Pure rules for buying and selling. state.shops holds { day, gold, stock: { id: qty } } per shop.
import { exchange, removeItem } from './inventoryRules.js';

export const buyPrice = (item) => item.price;
export const sellPrice = (item, rules) => Math.max(1, Math.floor(item.price * rules.sellFactor));

/** The shop as it is today. Goods and gold are filled up again on a new day. */
export function shopToday(state, id, shop, day) {
  if (state.shops[id]?.day !== day) {
    state.shops[id] = { day, gold: shop.gold, stock: { ...shop.stock } };
  }
  return state.shops[id];
}

export const canSell = (item, shop) => Boolean(item.price) && shop.buys.includes(item.category);

/** Buy one. Returns "ok", "gold" (too expensive), "none" or "full". */
export function buyOne(state, today, id, items) {
  const price = buyPrice(items[id]);
  if (!today.stock[id]) return 'none';
  if (state.player.gold < price) return 'gold';
  if (exchange(state.inventory, {}, [{ id, qty: 1 }], items) !== 'ok') return 'full';
  state.player.gold -= price;
  today.gold += price;
  today.stock[id] -= 1;
  if (today.stock[id] === 0) delete today.stock[id];
  return 'ok';
}

/** Sell one. The shop keeps it on its shelf for the day. Returns "ok", "refused", "gold" or "none". */
export function sellOne(state, today, id, shop, items, rules) {
  if (!canSell(items[id], shop)) return 'refused';
  const price = sellPrice(items[id], rules);
  if (today.gold < price) return 'gold';
  if (!removeItem(state.inventory, id, 1)) return 'none';
  state.player.gold += price;
  today.gold -= price;
  today.stock[id] = (today.stock[id] ?? 0) + 1;
  return 'ok';
}

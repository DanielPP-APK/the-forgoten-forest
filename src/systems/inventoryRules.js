// Pure functions over an array of slots. A slot is null or { id, qty }.

/** Add as many as fit, filling existing stacks first. Returns how many did not fit. */
export function addItem(slots, id, qty, items) {
  const { stack } = items[id];
  let left = qty;
  for (const slot of slots) {
    if (left === 0) break;
    if (slot?.id !== id) continue;
    const moved = Math.min(left, stack - slot.qty);
    slot.qty += moved;
    left -= moved;
  }
  for (let i = 0; i < slots.length && left > 0; i++) {
    if (slots[i]) continue;
    const moved = Math.min(left, stack);
    slots[i] = { id, qty: moved };
    left -= moved;
  }
  return left;
}

export function countItem(slots, id) {
  return slots.reduce((total, slot) => total + (slot?.id === id ? slot.qty : 0), 0);
}

/** Remove exactly qty, or nothing at all. Takes from the last stacks first. */
export function removeItem(slots, id, qty) {
  if (countItem(slots, id) < qty) return false;
  let left = qty;
  for (let i = slots.length - 1; i >= 0 && left > 0; i--) {
    if (slots[i]?.id !== id) continue;
    const taken = Math.min(left, slots[i].qty);
    slots[i].qty -= taken;
    left -= taken;
    if (slots[i].qty === 0) slots[i] = null;
  }
  return true;
}

/** Merge stacks and order them as items.json lists them. */
export function sortSlots(slots, items) {
  const totals = new Map();
  for (const slot of slots) if (slot) totals.set(slot.id, (totals.get(slot.id) ?? 0) + slot.qty);
  slots.fill(null);
  for (const id of Object.keys(items)) if (totals.has(id)) addItem(slots, id, totals.get(id), items);
}

export function canCraft(slots, recipe) {
  return Object.entries(recipe.needs).every(([id, qty]) => countItem(slots, id) >= qty);
}

/** Craft once. */
export const craft = (slots, { needs, output }, items) => exchange(slots, needs, [output], items);

/**
 * Give { id: qty } and get [{ id, qty }]. Returns "ok", "missing" or "full", and changes
 * nothing unless everything is there and everything fits.
 */
export function exchange(slots, needs, gets, items) {
  if (!canCraft(slots, { needs })) return 'missing';
  const trial = slots.map((slot) => slot && { ...slot });
  for (const [id, qty] of Object.entries(needs)) removeItem(trial, id, qty);
  if (gets.some(({ id, qty }) => addItem(trial, id, qty, items) > 0)) return 'full';
  trial.forEach((slot, i) => (slots[i] = slot));
  return 'ok';
}

/** Would all of these fit in at once? */
export function fits(slots, things, items) {
  const trial = slots.map((slot) => slot && { ...slot });
  return things.every(({ id, qty }) => addItem(trial, id, qty, items) === 0);
}

/** Turn a list of possible yields into actual amounts. */
export function rollYields(yields, random = Math.random) {
  return yields
    .filter(({ chance = 1 }) => random() < chance)
    .map(({ id, min, max }) => ({ id, qty: min + Math.floor(random() * (max - min + 1)) }));
}

/** Can this be used from a quick slot? */
export const isUsable = (item) => Boolean(item.use || item.restore || item.weapon || item.place || item.glow);

/** Move up to qty from one slot into another list of slots. Returns how many moved. */
export function moveItem(from, index, to, items, qty = Infinity) {
  const slot = from[index];
  if (!slot) return 0;
  const wanted = Math.min(qty, slot.qty);
  const moved = wanted - addItem(to, slot.id, wanted, items);
  slot.qty -= moved;
  if (slot.qty === 0) from[index] = null;
  return moved;
}

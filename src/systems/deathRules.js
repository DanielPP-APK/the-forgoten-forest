/**
 * Everything death changes, applied to the saved state at once. Quitting on the
 * death screen therefore can't undo a death or lose the grave.
 *
 * `outside` is set in the lair of a boss: { zone, x, y } of the place in front of it. Graves and
 * waking up belong there, so nobody has to fight to get their things back.
 */
export function applyDeath(state, items, max, rules, outside = null) {
  const { player, world } = state;
  if (outside) Object.assign(player, outside);
  const dropped = [];
  state.inventory.forEach((slot, i) => {
    if (!slot || items[slot.id].category !== 'resource') return;
    dropped.push(slot);
    state.inventory[i] = null;
  });

  if (dropped.length > 0) {
    world.graves.push({ zone: player.zone, x: Math.round(player.x), y: Math.round(player.y), items: dropped });
    world.graves.splice(0, world.graves.length - rules.maxGraves);
  }

  const goldLost = Math.floor(player.gold * rules.goldLoss);
  player.gold -= goldLost;
  Object.assign(player.stats, {
    health: max.health,
    stamina: max.stamina,
    hunger: Math.max(rules.minHunger, player.stats.hunger),
    thirst: Math.max(rules.minThirst, player.stats.thirst),
    temperature: rules.temperature,
    staminaDelay: 0,
    exhausted: false
  });
  player.effects = {};
  world.torchUntil = 0;
  if (world.respawn) Object.assign(player, world.respawn);
  else if (!outside) Object.assign(player, { x: null, y: null }); // the zone's own start point
  return { dropped: dropped.length > 0, goldLost };
}

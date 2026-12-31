/**
 * Stage 8 added a fifth attribute, spells and bosses. Points that were spent before Intellect
 * existed can be taken back once, for free.
 */
export function addMagic(state) {
  const { player } = state;
  const spent = Object.values(player.attributes).reduce((sum, value) => sum + value, 0);
  player.attributes.intellect = 0;
  player.freeReset = spent > 0;
  player.spell = null;
  state.bosses = {};
  return state;
}

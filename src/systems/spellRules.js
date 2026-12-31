// Pure rules for magic. Which spells someone knows follows from their Intellect and from the
// bosses they have beaten, so it is never saved.
import { isBeaten } from './bossRules.js';

export const knowsSpell = (state, { needs }) =>
  (needs.intellect ?? 0) <= state.player.attributes.intellect && (!needs.boss || isBeaten(state, needs.boss));

export const knownSpells = (state, spells) => Object.keys(spells).filter((id) => knowsSpell(state, spells[id]));

/** The spell that is ready to cast, or null when none is known. */
export function chosenSpell(state, spells) {
  const known = knownSpells(state, spells);
  return known.includes(state.player.spell) ? state.player.spell : known[0] ?? null;
}

export function nextSpell(state, spells) {
  const known = knownSpells(state, spells);
  if (known.length === 0) return null;
  return known[(known.indexOf(chosenSpell(state, spells)) + 1) % known.length];
}

export const spellPower = (amount, { magic }) => Math.round(amount * (1 + magic));
export const spellWait = (cooldown, { haste }, { hasteCap }) => cooldown * (1 - Math.min(hasteCap, haste));

/** Does something keep this player from casting? */
export const isSilenced = ({ player }, effects) => Object.keys(player.effects).some((name) => effects[name]?.silences);

/** How much of a blow gets through a ward. The ward loses what it takes. */
export function soak(ward, amount) {
  const taken = Math.min(ward.left, amount);
  ward.left -= taken;
  return amount - taken;
}

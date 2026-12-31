// Turns item data into the short lines shown in menus.
import balance from '../data/balance.json';
import items from '../data/items.json';
import { session } from '../core/session.js';
import { slotFor } from '../systems/equipmentRules.js';

const RARITIES = {
  common: { color: 'fog', letter: 'C' },
  uncommon: { color: 'moss_light', letter: 'U' },
  rare: { color: 'rarity_blue', letter: 'R' },
  epic: { color: 'orchid', letter: 'E' },
  legendary: { color: 'flame', letter: 'L' },
  mythical: { color: 'crimson', letter: 'M' }
};
const percent = (value) => `+${Math.round(value * 100)}%`;
const STATS = {
  armor: (value) => `Armor +${value}`,
  warmth: (value) => `Warmth +${value}`,
  health: (value) => `Health +${value}`,
  stamina: (value) => `Stamina +${value}`,
  speed: (value) => `Speed ${percent(value)}`,
  crit: (value) => `Critical ${percent(value)}`,
  melee: (value) => `Melee ${percent(value)}`,
  ranged: (value) => `Bow ${percent(value)}`,
  magic: (value) => `Magic ${percent(value)}`,
  haste: (value) => `Spells ready ${Math.round(value * 100)}% sooner`
};
const BARS = { hunger: 'Food', thirst: 'Water', health: 'Health', stamina: 'Stamina' };

export const rarityColor = ({ rarity = 'common' }) => RARITIES[rarity].color;

/** For example "(U) uncommon weapon". The letter helps players who can't tell the colors apart. */
export const kindOf = ({ rarity = 'common', category }) => `(${RARITIES[rarity].letter}) ${rarity} ${category}`;

function difference(item, value, read) {
  const { equipment } = session.state.player;
  const worn = items[equipment[slotFor(item, equipment)]];
  if (!worn || worn === item) return '';
  const change = value - read(worn);
  return change === 0 ? ' (same)' : ` (${change > 0 ? '+' : ''}${change})`;
}

/** What a good effect does, for example "Stoneskin: Armor +20 for 90s". */
function giftText({ name, stats, staminaBonus, seconds }) {
  if (stats) return `${name}: ${Object.entries(stats).map(([stat, value]) => STATS[stat](value)).join(', ')} for ${seconds}s`;
  if (staminaBonus) return `${name}: faster stamina for ${seconds}s`;
  return `${name}: heals over time`;
}

/** What an item does, at most three short lines. */
export function effectLines(id) {
  const item = items[id];
  const lines = [];
  if (item.weapon) {
    const { damage, hand } = item.weapon;
    const change = difference(item, damage, (worn) => worn.weapon?.damage ?? 0);
    lines.push(`Damage ${damage}${change}`, `${hand === 'main' ? 'Left' : 'Right'} mouse button`);
  }
  if (item.stats) {
    const texts = Object.entries(item.stats).map(([name, value]) => STATS[name](value));
    if (item.stats.armor && item.equip !== 'acc') {
      texts[0] += difference(item, item.stats.armor, (worn) => worn.stats?.armor ?? 0);
    }
    lines.push(...texts);
  }
  if (item.glow) lines.push('Light that never goes out');
  if (item.restore) {
    lines.push(Object.entries(item.restore).map(([name, amount]) => `${BARS[name]} +${amount}`).join('  '));
  }
  if (item.gives) lines.push(giftText(balance.effects[item.gives]));
  if (item.cures) lines.push(`Stops: ${item.cures.map((name) => balance.effects[name].name.toLowerCase()).join(', ')}`);
  if (item.risk) lines.push(`${Math.round(item.risk.chance * 100)}% chance to feel sick`);
  return lines;
}

import attributes from '../../data/attributes.json';
import balance from '../../data/balance.json';
import bosses from '../../data/bosses.json';
import spells from '../../data/spells.json';
import { keyLabel } from '../../core/bindings.js';
import { playerStats } from '../../core/playerStats.js';
import { session } from '../../core/session.js';
import { playSound } from '../../core/sfx.js';
import { chosenSpell, knowsSpell, spellPower, spellWait } from '../../systems/spellRules.js';
import { Panel } from '../Panel.js';

const ROW = 46;

/** All spells, how to get them, and which one is ready to cast. */
export class SpellPanel extends Panel {
  hotkey = 'character';

  build() {
    const { state } = session;
    const chosen = chosenSpell(state, spells);
    this.window(400, 54 + Object.keys(spells).length * ROW, 'Spells');
    this.text(12, 25, `${keyLabel('cast')} casts toward the cursor, ${keyLabel('spell')} turns to the next spell.`, 'stone_light');
    Object.entries(spells).forEach(([id, spell], i) => {
      const y = 41 + i * ROW;
      const known = knowsSpell(state, spell);
      this.box(12, y, 376, ROW - 4, id === chosen ? 'slate' : 'slate_dark', id === chosen ? 'gold' : 'stone_dark');
      this.icon(18, y + 13, spell.icon, known ? 1 : 0.35);
      this.text(42, y + 6, spell.name, known ? 'white' : 'stone_light');
      if (id === chosen) this.text(330, y + 6, 'In use', 'gold');
      this.text(42, y + 17, spell.text, known ? 'bone' : 'stone_light', 338);
      if (known) this.text(150, y + 6, this.numbers(spell), 'moss_light');
      else this.text(150, y + 6, this.needs(spell), 'gold');
      this.choice(12, y, 376, ROW - 4, known ? () => this.pick(id) : null);
    });
  }

  numbers({ damage, absorb, stamina, cooldown }) {
    const stats = playerStats();
    const wait = Math.round(spellWait(cooldown, stats, balance.magic) * 10) / 10;
    const strength = damage ? `${spellPower(damage, stats)} dmg, ` : absorb ? `takes ${spellPower(absorb, stats)}, ` : '';
    return `${strength}${stamina} ST, ${wait}s`;
  }

  needs({ needs }) {
    return needs.boss ? `Held by ${bosses[needs.boss].name}` : `Needs ${attributes.intellect.name} ${needs.intellect}`;
  }

  pick(id) {
    session.state.player.spell = id;
    playSound('pickup');
    this.redraw();
  }
}

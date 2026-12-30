import attributes from '../../data/attributes.json';
import balance from '../../data/balance.json';
import { keyLabel } from '../../core/bindings.js';
import { heldItem, playerStats } from '../../core/playerStats.js';
import { playSound } from '../../core/sfx.js';
import { session } from '../../core/session.js';
import { expToNext, spendPoint } from '../../systems/progressionRules.js';
import { skillPoints } from '../../systems/skillRules.js';
import { Panel } from '../Panel.js';

const percent = (value) => `${Math.round(value * 1000) / 10}%`;

export class CharacterPanel extends Panel {
  hotkey = 'character';

  build() {
    const { player } = session.state;
    const { level, exp, points } = player;
    this.window(420, 176, `Level ${level}`);
    const capped = level >= balance.progression.levelCap;
    this.text(12, 25, capped ? 'Highest level reached' : `EXP ${exp} / ${expToNext(level, balance.progression)}`, 'fog');
    this.text(12, 38, `Points to spend: ${points}`, points > 0 ? 'gold' : 'stone_light');

    Object.entries(attributes).forEach(([id, { name, text }], i) => {
      const y = 54 + i * 29;
      const value = player.attributes[id];
      const can = points > 0 && value < balance.progression.attributeCap;
      this.box(12, y, 262, 25, 'slate_dark', 'stone_dark');
      this.text(18, y + 4, `${name} ${value}`, 'white');
      this.text(18, y + 14, text, 'stone_light');
      this.button(250, y + 4, 20, '+', () => {
        if (spendPoint(player, id, balance.progression)) playSound('pickup');
        this.redraw();
      }, can);
    });
    const skills = skillPoints(player, balance.skills);
    this.button(174, 25, 100, skills > 0 ? `Skills (${skills}) [${keyLabel('switch')}]` : `Skills [${keyLabel('switch')}]`, () => this.menu.push('skills'));
    this.summary();
  }

  key(action) {
    if (action === 'switch') this.menu.push('skills');
  }

  summary() {
    const stats = playerStats();
    const melee = heldItem('main')?.weapon ?? balance.combat.fists;
    const bow = heldItem('off')?.weapon;
    const rows = [
      ['Health', stats.max.health],
      ['Stamina', stats.max.stamina],
      ['Melee', Math.round(melee.damage * (1 + stats.melee))],
      ['Bow', bow ? Math.round(bow.damage * (1 + stats.ranged)) : 'none'],
      ['Critical', percent(stats.crit)],
      ['Armor', stats.armor],
      ['Speed', `${stats.speed < 0 ? '' : '+'}${percent(stats.speed)}`]
    ];
    this.box(284, 25, 124, 141, 'black', 'stone_dark');
    rows.forEach(([label, value], i) => {
      this.text(292, 34 + i * 16, label, 'fog');
      const text = String(value);
      this.text(400 - text.length * 6, 34 + i * 16, text, 'bone');
    });
  }
}

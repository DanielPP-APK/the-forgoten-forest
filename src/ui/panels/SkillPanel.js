import balance from '../../data/balance.json';
import skills from '../../data/skills.json';
import { playSound } from '../../core/sfx.js';
import { notice, session } from '../../core/session.js';
import { learn, missingFor, skillPoints, skillStatus } from '../../systems/skillRules.js';
import { Panel } from '../Panel.js';

const TREES = [['survival', 'Survival'], ['combat', 'Combat'], ['crafting', 'Crafting']];
const COLUMN = 140;
const ROW = 22;
const DETAILS = 190;
const TINTS = { known: 'moss_light', ok: 'white', points: 'stone_light', locked: 'stone' };

/** Three trees of six skills. Later rows need earlier ones. */
export class SkillPanel extends Panel {
  hotkey = 'character';

  build() {
    const { player } = session.state;
    const left = skillPoints(player, balance.skills);
    this.window(12 + TREES.length * COLUMN + 8, 254, 'Skills');
    this.text(12, 25, `Skill points: ${left}`, left > 0 ? 'gold' : 'stone_light');
    this.text(152, 25, `One more every ${balance.skills.levelsPerPoint} levels. Choices are final.`, 'stone_light');
    TREES.forEach(([tree, title], column) => {
      const x = 12 + column * COLUMN;
      this.text(x + 4, 40, title, 'gold');
      Object.keys(skills).filter((id) => skills[id].tree === tree).forEach((id, row) => {
        const y = 52 + row * ROW;
        const status = skillStatus(player, id, skills, balance.skills);
        this.box(x, y, COLUMN - 8, ROW - 3, status === 'known' ? 'slate' : 'slate_dark', status === 'known' ? 'moss' : 'stone_dark');
        this.text(x + 6, y + 6, skills[id].name, TINTS[status]);
        if (status === 'known') this.text(x + COLUMN - 26, y + 6, 'OK', 'moss_light');
        this.choice(x, y, COLUMN - 8, ROW - 3, () => this.pick(id), { skill: id });
      });
    });
    this.details(player);
  }

  details(player) {
    const { skill } = this.choices[this.focused] ?? {};
    this.box(12, DETAILS, TREES.length * COLUMN - 8, 52, 'black', 'stone_dark');
    if (!skill) return;
    this.text(20, DETAILS + 7, skills[skill].name, 'white');
    this.text(20, DETAILS + 19, skills[skill].text, 'bone', 395);
    const missing = missingFor(player, skill, skills, balance.skills);
    const hint = {
      known: ['You know this', 'moss_light'],
      locked: [`Learn ${missing} more in this tree first`, 'gold'],
      points: ['You have no skill points left', 'stone_light'],
      ok: ['Click or press E to learn', 'gold']
    }[skillStatus(player, skill, skills, balance.skills)];
    this.text(20, DETAILS + 40, ...hint);
  }

  pick(id) {
    const { player } = session.state;
    if (skillStatus(player, id, skills, balance.skills) !== 'ok') return;
    this.menu.push('confirm', {
      text: `Learn ${skills[id].name}? You can't take it back.`, yes: 'Learn',
      action: () => {
        if (!learn(player, id, skills, balance.skills)) return;
        playSound('levelup');
        notice(`Learned: ${skills[id].name}`, 'good');
        this.redraw();
      }
    });
  }
}

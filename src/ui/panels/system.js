import { newGame, play, quitToTitle, saveTo } from '../../core/flow.js';
import { AUTO, MANUAL, newestSave, saves } from '../../core/saves.js';
import { session } from '../../core/session.js';
import { dayOf, timeText } from '../../systems/clockRules.js';
import { Panel } from '../Panel.js';

/** A window that is just a column of buttons. */
class ButtonList extends Panel {
  list(title, buttons) {
    const top = title ? 25 : 10;
    this.window(150, top + buttons.length * 22 + 5, title);
    buttons.forEach(([label, action], i) => this.button(15, top + i * 22, 120, label, action));
  }
}

export class TitlePanel extends ButtonList {
  closable = false;

  build() {
    const newest = newestSave();
    const any = [AUTO, ...MANUAL].some((slot) => saves.load(slot).status !== 'empty');
    const start = () => {
      this.menu.closeAll();
      newGame(this.menu);
    };
    const buttons = [['New Game', () => {
      if (saves.load(AUTO).status !== 'ok') return start();
      return this.menu.push('confirm', {
        text: 'A new game will replace your autosave. Games in slots 1 to 3 are kept.',
        yes: 'Start', action: start
      });
    }]];
    if (newest) {
      buttons.unshift(['Continue', () => {
        this.menu.closeAll();
        play(this.menu, newest.state);
      }]);
    }
    if (any) buttons.push(['Load Game', () => this.menu.push('saves', { mode: 'load' })]);
    buttons.push(['Settings', () => this.menu.push('settings')]);
    this.list(null, buttons);
    this.root.y += 40;
  }
}

export class PausePanel extends ButtonList {
  build() {
    this.list('Paused', [
      ['Resume', () => this.menu.close()],
      ['Save Game', () => this.menu.push('saves', { mode: 'save' })],
      ['Load Game', () => this.menu.push('saves', { mode: 'load' })],
      ['Settings', () => this.menu.push('settings')],
      ['Save and Quit', () => {
        this.menu.closeAll();
        quitToTitle(this.menu);
      }]
    ]);
  }
}

export class ConfirmPanel extends Panel {
  build() {
    this.window(240, 84, 'Are you sure?');
    this.text(10, 25, this.data.text, 'bone', 220);
    this.button(125, 60, 100, 'Cancel', () => this.menu.close());
    this.button(15, 60, 100, this.data.yes, () => {
      this.menu.close();
      this.data.action();
    });
  }
}

export class DeathPanel extends Panel {
  closable = false;

  build() {
    this.window(260, 104, session.state.player.name ? 'The forest tries to take your name' : 'The forest takes your name');
    const bed = session.state.world.respawn;
    const lines = [`You wake ${bed ? 'at your shelter' : this.data.lair ? 'outside, at the entrance' : 'where you began'}.`];
    if (this.data.dropped) lines.push(`${this.data.lair ? 'Your grave stands at the entrance' : 'A grave marks where you fell'}. It holds the resources you carried.`);
    if (this.data.goldLost > 0) lines.push(`You lost ${this.data.goldLost} gold.`);
    this.text(10, 25, lines.join('\n'), 'bone', 240);
    this.button(80, 78, 100, 'Wake up', () => {
      this.menu.closeAll();
      play(this.menu, session.state);
    });
  }
}

const STATUS = {
  empty: 'Empty',
  damaged: 'Damaged save',
  newer: 'Made by a newer version of the game'
};

/** Saving and loading share one list. Mode is "save" or "load". */
export class SavesPanel extends Panel {
  build() {
    const saving = this.data.mode === 'save';
    const slots = saving ? MANUAL : [AUTO, ...MANUAL];
    this.window(400, 32 + slots.length * 30, this.failed ?? (saving ? 'Save Game' : 'Load Game'));
    slots.forEach((slot, i) => this.row(slot, 25 + i * 30, saving));
  }

  row(slot, y, saving) {
    const save = saves.load(slot);
    const usable = saving || save.status === 'ok';
    this.box(10, y, 300, 24, usable ? 'slate' : 'slate_dark', 'stone_dark');
    const name = save.state?.player.name;
    this.text(16, y + 3, (slot === AUTO ? 'Autosave' : `Slot ${slot}`) + (name ? `: ${name}` : ''), usable ? 'white' : 'fog');
    this.text(16, y + 13, this.describe(save), save.status === 'damaged' ? 'crimson' : 'fog');
    this.choice(10, y, 300, 24, usable ? () => (saving ? this.save(slot, save) : this.load(save)) : null);

    if (save.status === 'damaged' && save.hasBackup) {
      this.button(256, y + 3, 50, 'Repair', () => {
        saves.restoreBackup(slot);
        this.redraw();
      });
    }
    if (save.status === 'empty') return;
    this.button(320, y + 3, 70, 'Delete', () => this.menu.push('confirm', {
      text: 'This save will be gone for good.', yes: 'Delete', action: () => saves.remove(slot)
    }));
  }

  describe({ status, state, savedAt, hasBackup }) {
    if (status === 'damaged' && hasBackup) return 'Damaged. An older copy can be restored.';
    if (status !== 'ok') return STATUS[status];
    const minutes = Math.floor(state.playSeconds / 60);
    const when = new Date(savedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    return `Day ${dayOf(state.world.minutes)} ${timeText(state.world.minutes)}, ${minutes} min, ${when}`;
  }

  save(slot, existing) {
    const write = () => {
      this.failed = saveTo(slot) ? undefined : 'Not saved: browser storage is full or blocked';
      this.redraw();
    };
    if (existing.status === 'empty') write();
    else this.menu.push('confirm', { text: `Replace the game in slot ${slot}?`, yes: 'Replace', action: write });
  }

  load({ state }) {
    const go = () => {
      this.menu.closeAll();
      play(this.menu, state);
    };
    if (!session.state) go();
    else this.menu.push('confirm', { text: 'Progress since your last save will be lost.', yes: 'Load', action: go });
  }
}

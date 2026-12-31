import ending from '../../data/ending.json';
import zones from '../../data/zones.json';
import { AUTO } from '../../core/saves.js';
import { saveTo } from '../../core/flow.js';
import { session } from '../../core/session.js';
import { playMusic } from '../../core/music.js';
import { playSound } from '../../core/sfx.js';
import { view } from '../../core/view.js';
import { dayOf } from '../../systems/clockRules.js';
import { NAME_LENGTH, isName, typeName, withName } from '../../systems/nameRules.js';
import { Panel } from '../Panel.js';

const WIDTH = 340;
const FADE_MS = 900;
const PAGES = [...ending.before, 'name', ...ending.after, 'last'];

/** The end of the story, on a black screen. In the middle of it the player types their name. */
export class EndingPanel extends Panel {
  closable = false;
  stays = true;
  page = 0;
  typing = '';

  constructor(menu, data) {
    super(menu, data);
    playMusic('ending');
    this.fadeIn();
  }

  fadeIn() {
    this.shown = { part: 0 };
    this.menu.tweens.add({ targets: this.shown, part: 1, duration: FADE_MS, onUpdate: () => this.showPart() });
    this.readyAt = this.menu.time.now + FADE_MS * 0.7; // clicks from the fight must not turn a page
  }

  /** Only the first page fades in from the world. After that the screen stays black behind the words. */
  showPart() {
    this.root.list.forEach((item, i) => item.setAlpha(i === 0 && this.page > 0 ? 1 : this.shown.part));
  }

  build() {
    const { width, height } = view;
    this.root.setPosition(0, 0);
    this.box(-1, -1, width + 2, height + 2, 'black'); // at odd sizes, the edge of the world would show
    this.middle = Math.round(width / 2);
    this.center = Math.round(height / 2);
    const page = PAGES[this.page];
    if (page === 'name') this.askName();
    else if (page === 'last') this.last();
    else {
      this.paragraph(withName(page, session.state.player.name), this.center - 20);
      this.button(this.middle - 50, this.center + 70, 100, 'Next', () => this.next());
    }
  }

  drawFocus() {
    super.drawFocus();
    this.showPart();
  }

  /** Text in the middle of the screen, around a height. */
  paragraph(text, y, tint = 'bone') {
    const label = this.text(0, 0, text, tint, WIDTH).setCenterAlign();
    label.setPosition(this.middle - Math.round(label.width / 2), y - Math.round(label.height / 2));
    return label;
  }

  askName() {
    this.paragraph(ending.ask, this.center - 50, 'gold');
    this.box(this.middle - 90, this.center - 26, 180, 28, 'ink', 'stone');
    const cursor = this.typing.length < NAME_LENGTH ? '_' : '';
    const shown = this.text(0, this.center - 19, this.typing + cursor, 'white').setScale(2);
    shown.setX(this.middle - Math.round(((this.typing + cursor).length * 12) / 2));
    this.paragraph(`Type your name, at most ${NAME_LENGTH} letters`, this.center + 14, 'stone_light');
    this.button(this.middle - 60, this.center + 70, 120, 'This is my name', () => this.askAgain(), isName(this.typing.trim()));
  }

  /** Every key goes into the name, even those that mean something else in the game. */
  typed({ key }) {
    if (PAGES[this.page] !== 'name' || key === 'Enter') return false;
    const before = this.typing;
    if (key.length === 1 || key === 'Backspace') this.typing = typeName(before, key);
    if (this.typing !== before) this.redraw();
    return true;
  }

  askAgain() {
    const name = this.typing.trim();
    this.menu.push('confirm', {
      text: `${name}. Is that right? It will stay your name.`, yes: 'Yes',
      action: () => {
        session.state.player.name = name;
        saveTo(AUTO);
        playSound('levelup');
        this.next();
      }
    });
  }

  last() {
    const { player, playSeconds, world } = session.state;
    this.paragraph(withName(ending.last, player.name), this.center - 60, 'gold');
    const minutes = Math.floor(playSeconds / 60);
    this.paragraph(`Day ${dayOf(world.minutes)}   Level ${player.level}   ${Math.floor(minutes / 60)} h ${minutes % 60} min`, this.center - 25);
    this.paragraph(ending.thanks, this.center + 15);
    this.button(this.middle - 50, this.center + 70, 100, 'Walk on', () => this.next());
  }

  next() {
    if (this.menu.time.now < this.readyAt) return;
    this.page += 1;
    if (this.page >= PAGES.length) {
      playMusic(zones.zones[session.state.player.zone].music);
      this.menu.close();
      return;
    }
    this.focused = 0;
    this.fadeIn();
    this.redraw();
  }
}

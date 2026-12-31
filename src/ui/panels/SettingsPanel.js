import controls from '../../data/controls.json';
import data from '../../data/settings.json';
import { bindings, keyFor, keyLabel } from '../../core/bindings.js';
import { CHANGEABLE, changeSettings, settings } from '../../core/settings.js';
import { keyName, rebind } from '../../core/settingsRules.js';
import { playSound } from '../../core/sfx.js';
import { Panel } from '../Panel.js';

const WIDTH = 384;
const HEIGHT = 244;
const TABS = ['Audio', 'Controls', 'Display'];
const ROWS = 10; // in each of the two columns of keys
const STEPS = 10; // of a slider
const percent = (value) => `${Math.round(value * 100)}%`;

/** Everything here applies at once and is kept apart from the saves. */
export class SettingsPanel extends Panel {
  tab = 0;
  waiting = null; // the action that gets the next key
  message = null;

  constructor(menu, data) {
    super(menu, data);
    this.onFullscreen = () => this.redraw();
    document.addEventListener('fullscreenchange', this.onFullscreen);
  }

  destroy() {
    document.removeEventListener('fullscreenchange', this.onFullscreen);
    super.destroy();
  }

  build() {
    this.window(WIDTH, HEIGHT, `Settings   [${keyLabel('switch')}] next tab`);
    TABS.forEach((name, i) => {
      this.button(12 + i * 92, 24, 86, name, () => this.open(i));
      if (i === this.tab) this.box(12 + i * 92, 42, 86, 1, 'gold');
    });
    [this.audio, this.controls, this.display][this.tab].call(this);
    this.button(WIDTH - 72, HEIGHT - 24, 60, 'Back', () => this.menu.close());
  }

  open(tab) {
    Object.assign(this, { tab, waiting: null, message: null, focused: tab });
    this.redraw();
  }

  key(action) {
    if (action === 'switch') this.open((this.tab + 1) % TABS.length);
  }

  audio() {
    this.slider(60, 'Everything', 'master');
    this.slider(84, 'Music', 'music');
    this.slider(108, 'Sounds', 'effects');
    this.text(12, 140, 'Click a bar, or choose it and press left or right.', 'stone_light');
  }

  display() {
    this.slider(60, 'Brightness', 'brightness');
    this.text(12, 79, 'Makes nights and dark places easier to see.', 'stone_light');
    this.toggle(96, 'Full screen', Boolean(document.fullscreenElement), () => this.toggleFullscreen());
    this.toggle(118, 'Screen shake', settings.shake, () => this.flip('shake'));
    this.toggle(140, 'Show FPS', settings.fps, () => this.flip('fps'));
    this.toggle(162, 'Low effects', settings.lowEffects, () => this.flip('lowEffects'));
    this.text(12, 184, 'For slow computers: simple light, no small effects.', 'stone_light');
    if (this.message) this.text(12, HEIGHT - 19, this.message.text, this.message.tone);
  }

  slider(y, label, name) {
    const [x, width] = [130, 180];
    this.text(12, y + 4, label);
    this.box(x, y, width, 15, 'black', 'stone_dark');
    this.box(x + 2, y + 2, Math.max(1, Math.round((width - 4) * settings[name])), 11, 'slate');
    this.text(x + width + 10, y + 4, percent(settings[name]), 'gold');
    const set = (value) => {
      changeSettings({ [name]: Math.max(0, Math.min(1, Math.round(value * STEPS) / STEPS)) });
      playSound('click');
      this.redraw();
    };
    this.choice(x, y, width, 15, null, { onSide: (dx) => set(settings[name] + dx / STEPS), onPoint: set });
  }

  toggle(y, label, on, action) {
    this.text(12, y + 5, label);
    this.button(130, y, 60, on ? 'On' : 'Off', action);
  }

  flip(name) {
    changeSettings({ [name]: !settings[name] });
    this.redraw();
  }

  /** Browsers only allow this right after a click or key press, so it can't be remembered. */
  async toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        navigator.keyboard?.lock?.(['Escape']).catch(() => {}); // where possible, Esc still opens the menu
      }
    } catch {
      if (this.menu.top !== this) return;
      this.message = { text: 'Your browser did not allow that. Try F11.', tone: 'crimson' };
      this.redraw();
    }
  }

  controls() {
    Object.entries(data.controls).forEach(([action, name], i) => {
      const x = 12 + Math.floor(i / ROWS) * 184;
      const y = 48 + (i % ROWS) * 16;
      const waiting = this.waiting === action;
      this.text(x, y + 4, name, waiting ? 'gold' : 'bone');
      this.box(x + 100, y, 74, 14, waiting ? 'black' : 'slate', 'stone_dark');
      this.text(x + 106, y + 4, waiting ? 'Press...' : keyLabel(action), waiting ? 'gold' : 'white');
      this.choice(x + 100, y, 74, 14, () => this.ask(action));
    });
    const { text, tone } = this.message ?? { text: 'Arrow keys, Enter and Esc always work.', tone: 'stone_light' };
    this.text(12, HEIGHT - 31, text, tone, 214);
    this.button(WIDTH - 144, HEIGHT - 24, 66, 'Reset', () => this.reset());
  }

  ask(action) {
    this.waiting = action;
    this.message = { text: `Press a key for "${data.controls[action]}", or Esc to keep it.`, tone: 'gold' };
    this.redraw();
  }

  reset() {
    this.waiting = null;
    changeSettings({ keys: {} });
    this.message = { text: 'All keys are back to normal.', tone: 'moss_light' };
    this.redraw();
  }

  /** While a key is being chosen, every key means itself. */
  typed({ keyCode, repeat }) {
    if (!this.waiting) return false;
    if (repeat) return true; // still the key press that began this
    const action = this.waiting;
    const key = keyFor(keyCode);
    if (key !== bindings().cancel[0]) this.assign(action, key);
    else this.message = null;
    this.waiting = null;
    this.redraw();
    return true;
  }

  assign(action, key) {
    const result = rebind(controls.bindings, settings.keys, action, key, CHANGEABLE);
    if (!result) {
      this.message = { text: `${key ? keyName(key) : 'That key'} can't be used. "${data.controls[action]}" stays the same.`, tone: 'crimson' };
      playSound('back');
      return;
    }
    changeSettings({ keys: result.keys });
    playSound('equip');
    const { swapped } = result;
    this.message = swapped
      ? { text: `${keyName(key)} was "${data.controls[swapped]}", which is now ${keyLabel(swapped)}.`, tone: 'gold' }
      : { text: `"${data.controls[action]}" is now ${keyName(key)}.`, tone: 'moss_light' };
  }
}

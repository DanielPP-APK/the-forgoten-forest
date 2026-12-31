import { playSound } from '../core/sfx.js';
import { view } from '../core/view.js';
import { addText, color } from './theme.js';



/**
 * Base for every menu. A panel describes itself in build(); it is redrawn whenever
 * something changes. Everything that can be chosen works by mouse and keyboard.
 */
export class Panel {
  closable = true;
  /** Does it stay in view while another panel is open above it? */
  stays = false;
  /** Action that closes the panel again, besides Esc. */
  hotkey = null;

  constructor(menu, data = {}) {
    this.menu = menu;
    this.data = data;
    this.focused = 0;
    this.root = menu.add.container();
    this.redraw();
  }

  /** Redraw before the next frame. Never at once, because a click may be in progress. */
  redraw() {
    this.dirty = true;
  }

  flush() {
    if (!this.dirty) return;
    this.dirty = false;
    this.root.removeAll(true);
    this.choices = [];
    this.build();
    this.focused = Math.max(0, Math.min(this.focused, this.choices.length - 1));
    this.drawFocus();
  }

  destroy() {
    this.root.destroy();
  }

  // Drawing -------------------------------------------------------------------------

  /** A centred window. Later positions are relative to its top left corner. */
  window(width, height, title) {
    const { width: screenWidth, height: screenHeight } = view;
    this.root.setPosition(Math.round((screenWidth - width) / 2), Math.round((screenHeight - height) / 2));
    this.box(0, 0, width, height, 'ink', 'stone');
    if (!title) return;
    this.box(0, 0, width, 17, 'slate_dark', 'stone');
    this.text(8, 5, title, 'gold');
  }

  box(x, y, width, height, fill, border) {
    const box = this.menu.add.rectangle(x, y, width, height, color(fill)).setOrigin(0);
    this.root.add(box);
    if (!border) return;
    for (const [bx, by, bw, bh] of [
      [x, y, width, 1], [x, y + height - 1, width, 1], [x, y, 1, height], [x + width - 1, y, 1, height]
    ]) {
      this.root.add(this.menu.add.rectangle(bx, by, bw, bh, color(border)).setOrigin(0));
    }
  }

  text(x, y, text, tint = 'bone', maxWidth = 0) {
    const label = addText(this.menu, x, y, text, tint);
    if (maxWidth) label.setMaxWidth(maxWidth);
    this.root.add(label);
    return label;
  }

  icon(x, y, frame, alpha = 1) {
    this.root.add(this.menu.add.image(x, y, 'items', frame).setOrigin(0).setAlpha(alpha));
  }

  // Choices -------------------------------------------------------------------------

  /** Make an area selectable. `extra` may hold onSecondary (right click), onSide (left and right keys) and onPoint (where it was clicked, 0 to 1). */
  choice(x, y, width, height, onConfirm, extra = {}) {
    this.choices.push({ x, y, width, height, onConfirm, ...extra });
  }

  button(x, y, width, label, onConfirm, enabled = true) {
    this.box(x, y, width, 17, enabled ? 'slate' : 'slate_dark', 'stone_dark');
    this.text(x + Math.round((width - label.length * 6) / 2), y + 5, label, enabled ? 'white' : 'stone');
    this.choice(x, y, width, 17, enabled ? onConfirm : null);
  }

  focus(index) {
    if (index === this.focused) return;
    this.focused = index;
    this.redraw();
  }

  drawFocus() {
    const choice = this.choices[this.focused];
    if (!choice) return;
    const outline = this.menu.add.graphics().lineStyle(1, color('gold'));
    outline.strokeRect(choice.x - 0.5, choice.y - 0.5, choice.width + 1, choice.height + 1);
    this.root.add(outline);
  }

  /**
   * The choice under the mouse, or -1. Checked against the layout itself, because Phaser
   * needs a frame or two before newly drawn objects accept clicks.
   */
  choiceAt(pointer) {
    this.flush();
    const px = pointer.x / view.sharpness - this.root.x;
    const py = pointer.y / view.sharpness - this.root.y;
    return this.choices.findLastIndex(
      ({ x, y, width, height }) => px >= x && py >= y && px < x + width && py < y + height
    );
  }

  hover(pointer) {
    const index = this.choiceAt(pointer);
    if (index >= 0) this.focus(index);
    return index >= 0;
  }

  click(pointer) {
    const index = this.choiceAt(pointer);
    if (index < 0) return;
    const { onConfirm, onSecondary, onPoint, x, width } = this.choices[index];
    this.focus(index);
    if (onPoint) {
      onPoint((pointer.x / view.sharpness - this.root.x - x) / width);
      return;
    }
    if (onConfirm) playSound('click');
    if (pointer.rightButtonDown()) onSecondary?.();
    else onConfirm?.();
  }

  /** Move the focus to the nearest choice in a direction. */
  move(dx, dy) {
    const from = this.choices[this.focused];
    if (!from) return;
    if (dx && from.onSide) {
      from.onSide(dx);
      return;
    }
    const middle = (choice) => [choice.x + choice.width / 2, choice.y + choice.height / 2];
    const [fromX, fromY] = middle(from);
    let best = -1;
    let bestScore = Infinity;
    this.choices.forEach((choice, i) => {
      const [x, y] = middle(choice);
      const along = (x - fromX) * dx + (y - fromY) * dy;
      const across = Math.abs((x - fromX) * dy) + Math.abs((y - fromY) * dx);
      if (along <= 1) return;
      const score = along + across * 2;
      if (score < bestScore) [best, bestScore] = [i, score];
    });
    if (best >= 0) this.focus(best);
  }

  confirm() {
    const { onConfirm } = this.choices[this.focused] ?? {};
    if (!onConfirm) return;
    playSound('click');
    onConfirm();
  }

  /** The mouse wheel: 1 is down, -1 is up. */
  wheel(_step) {}

  /** A panel that lets the player type gets every key first. True means that it was used. */
  typed(_event) {
    return false;
  }

  /** Other actions, such as quick slot keys. */
  key(_action) {}
}



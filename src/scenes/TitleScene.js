import Phaser from 'phaser';
import { EventBus } from '../core/EventBus.js';
import { playMusic } from '../core/music.js';
import { useView, view } from '../core/view.js';
import { makeTrees } from '../ui/titleArt.js';
import { addText } from '../ui/theme.js';

/** The backdrop of the main menu. The buttons are a panel in the Menu scene. */
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    useView(this);
    playMusic('title');
    this.draw();
    this.scale.on('resize', this.draw, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off('resize', this.draw, this));
    EventBus.emit('menu:open', { panel: 'title' });
  }

  draw() {
    this.children.removeAll(true);
    const { width, height } = view;
    makeTrees(this, width, height);
    addText(this, Math.round(width / 2), 44, 'FORGOTTEN FOREST', 'bone').setOrigin(0.5, 0).setScale(4);
    addText(this, Math.round(width / 2), 92, 'It remembers everyone but you.', 'fog').setOrigin(0.5, 0);
  }
}

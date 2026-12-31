import Phaser from 'phaser';
import { actionsFor } from '../core/bindings.js';
import { EventBus } from '../core/EventBus.js';
import { session } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { useView, view } from '../core/view.js';
import { CharacterPanel } from '../ui/panels/CharacterPanel.js';
import { ChestPanel } from '../ui/panels/ChestPanel.js';
import { CraftingPanel } from '../ui/panels/CraftingPanel.js';
import { EndingPanel } from '../ui/panels/EndingPanel.js';
import { InventoryPanel } from '../ui/panels/InventoryPanel.js';
import { MapPanel } from '../ui/panels/MapPanel.js';
import { SettingsPanel } from '../ui/panels/SettingsPanel.js';
import { QuestPanel } from '../ui/panels/QuestPanel.js';
import { ShelterPanel } from '../ui/panels/ShelterPanel.js';
import { ShopPanel } from '../ui/panels/ShopPanel.js';
import { SkillPanel } from '../ui/panels/SkillPanel.js';
import { SpellPanel } from '../ui/panels/SpellPanel.js';
import { TalkPanel } from '../ui/panels/TalkPanel.js';
import { ConfirmPanel, DeathPanel, PausePanel, SavesPanel, TitlePanel } from '../ui/panels/system.js';
import { color } from '../ui/theme.js';

const PANELS = {
  title: TitlePanel,
  pause: PausePanel,
  saves: SavesPanel,
  confirm: ConfirmPanel,
  settings: SettingsPanel,
  death: DeathPanel,
  ending: EndingPanel,
  inventory: InventoryPanel,
  map: MapPanel,
  crafting: CraftingPanel,
  character: CharacterPanel,
  chest: ChestPanel,
  shelter: ShelterPanel,
  quests: QuestPanel,
  shop: ShopPanel,
  skills: SkillPanel,
  spells: SpellPanel,
  talk: TalkPanel
};
const OPENERS = { inventory: 'inventory', crafting: 'crafting', character: 'character', quests: 'quests', cancel: 'pause' };
const MOVES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** Always running, above everything. Shows a stack of panels and pauses the world under them. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    useView(this);
    this.stack = [];
    this.handled = new WeakSet();
    this.shade = this.add.rectangle(-1, -1, 1, 1, color('black'), 0.55).setOrigin(0).setVisible(false);
    this.input.mouse.disableContextMenu();
    this.input.on('pointermove', (pointer) => {
      this.input.setDefaultCursor(!this.top ? 'crosshair' : this.top.hover(pointer) ? 'pointer' : 'default');
    });
    this.input.on('pointerdown', (pointer) => this.top?.click(pointer));
    this.input.on('wheel', (_pointer, _over, _dx, dy) => this.top?.wheel(Math.sign(dy)));
    this.input.keyboard.on('keydown', (event) => this.onKey(event));
    this.scale.on('resize', () => this.top?.redraw());
    // This scene lives as long as the game, so these are never removed.
    EventBus.on('menu:open', ({ panel, data }) => this.push(panel, data));
    EventBus.on('inventory:changed', () => this.top?.redraw());
  }

  get top() {
    return this.stack.at(-1);
  }

  push(name, data) {
    this.top?.root.setVisible(this.top.stays);
    this.stack.push(new PANELS[name](this, data));
    if (this.scene.isActive('Zone')) this.scene.pause('Zone');
  }

  close() {
    this.stack.pop().destroy();
    if (this.top) {
      this.top.root.setVisible(true);
      this.top.redraw();
    } else if (session.state) {
      this.scene.resume('Zone');
    }
  }

  /** For leaving the current game or menu entirely. The caller starts what comes next. */
  closeAll() {
    this.stack.splice(0).forEach((panel) => panel.destroy());
  }

  onKey(event) {
    // With several keys in one frame, Phaser hands over the first ones again for each later one.
    if (this.handled.has(event)) return;
    this.handled.add(event);
    const actions = actionsFor(event.keyCode);
    if (!this.top) {
      const opener = actions.map((action) => OPENERS[action]).find(Boolean);
      if (opener && !event.repeat && session.state && !session.dead && this.scene.isActive('Zone')) {
        playSound('click');
        this.push(opener);
      }
      return;
    }
    if (this.top.typed(event)) return;
    this.top.flush(); // choices must exist before a very quick key press uses them
    for (const action of actions) {
      if (!this.top) return;
      if (MOVES[action]) this.top.move(...MOVES[action]);
      else if (event.repeat) continue;
      else if (action === 'confirm' || action === 'interact') this.top.confirm();
      else if (this.top.closable && (action === 'cancel' || action === this.top.hotkey)) {
        playSound('back');
        this.close();
      }
      else this.top.key(action);
    }
  }

  update() {
    const { width, height } = view;
    this.shade.setVisible(Boolean(this.top && session.state)).setSize(width + 2, height + 2);
    this.top?.flush();
  }
}

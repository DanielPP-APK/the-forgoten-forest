import items from '../../data/items.json';
import recipes from '../../data/recipes.json';
import { keyLabel } from '../../core/bindings.js';
import { EventBus } from '../../core/EventBus.js';
import { playerStats } from '../../core/playerStats.js';
import { playSound } from '../../core/sfx.js';
import { assignQuickSlot, notice, session } from '../../core/session.js';
import { addItem, canCraft, countItem, craft } from '../../systems/inventoryRules.js';
import { effectLines, rarityColor } from '../itemText.js';
import { Panel } from '../Panel.js';

const TABS = [
  { id: 'hand', label: 'By hand' },
  { id: 'workbench', label: 'Workbench', missing: 'Stand near a workbench' },
  { id: 'metal', label: 'Metal', station: 'workbench', missing: 'Stand near a workbench' },
  { id: 'epic', label: 'Epic', station: 'workbench', missing: 'Stand near a workbench' },
  { id: 'campfire', label: 'Campfire', missing: 'Stand near a burning campfire' },
  { id: 'brews', label: 'Brews', station: 'campfire', missing: 'Stand near a burning campfire' }
];
const ROW = 18;
const TAB = 67;
const listFor = (tab) => Object.values(recipes).filter(({ station = 'hand', list = station }) => list === tab);
const HEIGHT = 58 + ROW * Math.max(9, ...TABS.map(({ id }) => listFor(id).length));

export class CraftingPanel extends Panel {
  hotkey = 'crafting';
  tab = this.data.tab ?? 'hand';
  selected = 0;

  build() {
    const { inventory } = session.state;
    this.list = listFor(this.tab);
    const { station = this.tab } = TABS.find(({ id }) => id === this.tab);
    this.near = this.tab === 'hand' || session.nearStations().has(station);
    this.window(424, HEIGHT, `Crafting   [${keyLabel('switch')}] next list`);

    // The recipes come first, so the first one has the focus when the screen opens.
    this.list.forEach((recipe, i) => {
      const y = 48 + i * ROW;
      const ready = this.near && canCraft(inventory, recipe);
      const item = items[recipe.output.id];
      this.box(12, y, 170, ROW - 1, i === this.selected ? 'slate' : 'slate_dark');
      this.icon(14, y, item.icon, ready ? 1 : 0.5);
      this.text(35, y + 5, item.name, ready ? 'white' : 'stone_light');
      if (ready) this.text(164, y + 5, 'OK', 'moss_light');
      this.choice(12, y, 170, ROW - 1, () => this.make(i), { recipe: i });
    });
    TABS.forEach(({ id, label }, i) => {
      this.button(12 + i * TAB, 24, TAB - 4, label, () => this.show(id));
      if (id === this.tab) this.box(12 + i * TAB, 41, TAB - 4, 2, 'gold');
    });
    this.details(this.list[this.selected], inventory);
  }

  focus(index) {
    super.focus(index);
    const { recipe } = this.choices[this.focused] ?? {};
    if (recipe !== undefined) this.selected = recipe;
  }

  show(tab) {
    this.tab = tab;
    this.selected = 0;
    this.focused = 0;
    this.redraw();
  }

  key(action) {
    if (action !== 'switch') return;
    const next = (TABS.findIndex(({ id }) => id === this.tab) + 1) % TABS.length;
    this.show(TABS[next].id);
  }

  details({ output, needs }, inventory) {
    const item = items[output.id];
    this.box(194, 48, 218, HEIGHT - 60, 'black', 'stone_dark');
    this.icon(202, 55, item.icon);
    this.text(224, 59, output.qty > 1 ? `${item.name} x${output.qty}` : item.name, rarityColor(item));
    this.text(202, 76, item.description, 'bone', 202);
    const lines = effectLines(output.id);
    lines.forEach((line, i) => this.text(202, 100 + i * 11, line, 'moss_light'));
    const top = 106 + lines.length * 11;
    Object.entries(needs).forEach(([id, qty], i) => {
      const have = countItem(inventory, id);
      this.text(202, top + i * 11, `${items[id].name} ${have}/${qty}`, have >= qty ? 'moss_light' : 'crimson');
    });

    const { missing } = TABS.find(({ id }) => id === this.tab);
    const bottom = HEIGHT - 34;
    if (!this.near) this.text(202, bottom - 13, missing, 'gold');
    this.button(202, bottom, 96, 'Craft', () => this.make(this.selected), this.near && canCraft(inventory, { needs }));
    const { thing, fire } = this.data;
    if (thing && ['workbench', 'metal', 'epic'].includes(this.tab)) this.button(308, bottom, 96, 'Pack up', () => this.leave('placed:pack', thing));
    if (fire && ['campfire', 'brews'].includes(this.tab)) this.button(308, bottom, 96, 'Add wood', () => EventBus.emit('campfire:feed', fire));
  }

  leave(event, data) {
    this.menu.close();
    EventBus.emit(event, data);
  }

  make(index) {
    this.selected = index;
    this.redraw();
    if (!this.near) {
      notice(TABS.find(({ id }) => id === this.tab).missing, 'warn');
      return;
    }
    const recipe = this.list[index];
    const result = craft(session.state.inventory, recipe, items);
    if (result === 'missing') notice('You lack the materials', 'warn');
    if (result === 'full') notice('Your bag is full', 'warn');
    if (result !== 'ok') return;
    const { id } = recipe.output;
    if (Math.random() < playerStats().thrifty) {
      for (const [need, qty] of Object.entries(recipe.needs)) addItem(session.state.inventory, need, qty, items);
      notice('Thrifty: nothing was used up', 'good');
    }
    assignQuickSlot(id);
    playSound('craft');
    notice(`Made: ${items[id].name}`, 'good');
    EventBus.emit('item:gained', { id });
    EventBus.emit('inventory:changed');
  }
}

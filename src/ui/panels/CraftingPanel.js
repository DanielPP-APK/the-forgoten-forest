import items from '../../data/items.json';
import recipes from '../../data/recipes.json';
import { EventBus } from '../../core/EventBus.js';
import { playSound } from '../../core/sfx.js';
import { assignQuickSlot, notice, session } from '../../core/session.js';
import { canCraft, countItem, craft } from '../../systems/inventoryRules.js';
import { Panel } from '../Panel.js';

const LIST = Object.values(recipes);

export class CraftingPanel extends Panel {
  hotkey = 'crafting';
  selected = 0;

  build() {
    const { inventory } = session.state;
    this.window(400, Math.max(170, 34 + LIST.length * 24), 'Crafting');
    LIST.forEach((recipe, i) => {
      const y = 27 + i * 24;
      const ready = canCraft(inventory, recipe);
      const item = items[recipe.output.id];
      this.box(12, y, 150, 20, i === this.selected ? 'slate' : 'slate_dark', 'stone_dark');
      this.icon(15, y + 2, item.icon, ready ? 1 : 0.5);
      this.text(36, y + 6, item.name, ready ? 'white' : 'stone_light');
      if (ready) this.text(134, y + 6, 'OK', 'moss_light');
      this.choice(12, y, 150, 20, () => this.make(i), { recipe: i });
    });
    this.details(LIST[this.selected], inventory);
  }

  focus(index) {
    super.focus(index);
    const { recipe } = this.choices[this.focused] ?? {};
    if (recipe !== undefined) this.selected = recipe;
  }

  details({ output, needs }, inventory) {
    const item = items[output.id];
    this.box(178, 27, 210, 130, 'black', 'stone_dark');
    this.icon(186, 34, item.icon);
    this.text(208, 38, output.qty > 1 ? `${item.name} x${output.qty}` : item.name, 'gold');
    this.text(186, 56, item.description, 'bone', 194);
    Object.entries(needs).forEach(([id, qty], i) => {
      const have = countItem(inventory, id);
      this.text(186, 90 + i * 12, `${items[id].name} ${have}/${qty}`, have >= qty ? 'moss_light' : 'crimson');
    });
    this.button(238, 132, 90, 'Craft', () => this.make(this.selected), canCraft(inventory, { needs }));
  }

  make(index) {
    this.selected = index;
    const recipe = LIST[index];
    const result = craft(session.state.inventory, recipe, items);
    const { name } = items[recipe.output.id];
    if (result === 'missing') notice('You lack the materials', 'warn');
    if (result === 'full') notice('Your bag is full', 'warn');
    if (result === 'ok') {
      assignQuickSlot(recipe.output.id);
      playSound('craft');
      notice(`Made: ${name}`, 'good');
      EventBus.emit('item:gained', { id: recipe.output.id });
      EventBus.emit('inventory:changed');
    }
    this.redraw();
  }
}

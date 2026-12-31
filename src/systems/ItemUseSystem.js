import balance from '../data/balance.json';
import items from '../data/items.json';
import zones from '../data/zones.json';
import { EventBus, listen } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { playSound } from '../core/sfx.js';
import { notice, session, swapItem, takeItem } from '../core/session.js';
import { wearing, wornAt } from './equipmentRules.js';
import { countItem } from './inventoryRules.js';
import { restore } from './vitals.js';

/** Eating, lighting torches and starting to place things, from quick slots or the bag. */
export class ItemUseSystem {
  constructor(context) {
    const { scene, state, controls, player, lights } = context;
    this.context = context;
    Object.assign(this, { state, controls, player });
    this.drain = (zones.zones[context.zoneId].torchDrain ?? 1) - 1; // in wet air a torch burns faster
    this.light = { x: 0, y: 0, radius: 0, flicker: true };
    lights.add(this.light);
    listen(scene, 'item:use', ({ id }) => this.use(id));
  }

  update(seconds) {
    this.state.quickSlots.forEach((id, i) => {
      if (this.controls.justPressed(`slot${i + 1}`) && id) this.use(id);
    });

    const { world } = this.state;
    if (this.drain && world.torchUntil > 0) world.torchUntil -= this.drain * seconds * balance.clock.gameMinutesPerSecond;
    const lit = world.torchUntil > world.minutes;
    if (!lit && world.torchUntil !== 0) {
      world.torchUntil = 0;
      notice('Your torch burns out', 'warn');
    }
    this.light.x = this.player.x;
    this.light.y = this.player.y - 10;
    const torch = lit && !this.context.snuffed ? balance.light.torchRadius : 0;
    this.light.radius = Math.max(torch, items[this.state.player.equipment.off]?.glow ?? 0);
  }

  use(id) {
    if (session.dead || this.player.busy) return;
    const item = items[id];
    const worn = wearing(this.state.player.equipment, id);
    if (worn) {
      EventBus.emit('gear:off', { slot: worn });
    } else if (countItem(this.state.inventory, id) === 0) {
      notice(`No ${item.name} left`, 'warn');
    } else if (wornAt(item)) {
      EventBus.emit('gear:on', { index: this.state.inventory.findIndex((slot) => slot?.id === id) });
    } else if (item.place) {
      EventBus.emit('item:place', { id });
    } else if (item.restore) {
      this.consume(id, item);
    } else if (item.use === 'torch') {
      this.lightTorch();
    } else if (item.use === 'map') {
      EventBus.emit('menu:open', { panel: 'map', data: { item: id } });
    } else if (item.use === 'campfire') {
      EventBus.emit('item:place-campfire');
    }
  }

  consume(id, item) {
    const { stats, effects } = this.state.player;
    const { max, food, potency } = playerStats();
    const bonus = { food, tool: potency, potion: potency }[item.category] ?? 0;
    const amounts = Object.fromEntries(Object.entries(item.restore).map(([name, amount]) => [name, Math.round(amount * (1 + bonus))]));
    const cured = (item.cures ?? []).filter((name) => effects[name]);
    // Look before eating, so a full bag can't swallow the drink and keep the bottle.
    const useful = restore({ ...stats }, amounts, max);
    const fresh = item.gives && !effects[item.gives];
    if (!useful && !fresh && cured.length === 0) {
      notice('You do not need that now');
      return;
    }
    if (item.leaves ? !swapItem(id, item.leaves) : !takeItem(id, 1)) return;
    restore(stats, amounts, max);
    cured.forEach((name) => delete effects[name]);
    playSound(item.category === 'food' ? 'eat' : 'drink');
    const verb = { food: 'You eat', drink: 'You drink', potion: 'You drink' }[item.category] ?? 'Used';
    notice(`${verb}: ${item.name}`);
    if (item.gives) EventBus.emit('effect:add', { effect: item.gives, longer: item.category === 'potion' ? potency : 0 });
    if (item.risk) EventBus.emit('effect:add', item.risk);
  }

  lightTorch() {
    const { world } = this.state;
    if (world.torchUntil > world.minutes) {
      notice('Your torch is still burning');
      return;
    }
    takeItem('torch', 1);
    world.torchUntil = world.minutes + balance.torch.burnMinutes * (1 + playerStats().burn);
    notice('You light a torch', 'good');
  }
}

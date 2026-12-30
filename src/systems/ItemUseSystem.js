import balance from '../data/balance.json';
import items from '../data/items.json';
import { EventBus, listen } from '../core/EventBus.js';
import { notice, session, takeItem } from '../core/session.js';
import { countItem } from './inventoryRules.js';
import { restore } from './vitals.js';

/** Eating, lighting torches and starting to place things, from quick slots or the bag. */
export class ItemUseSystem {
  constructor({ scene, state, controls, player, lights }) {
    Object.assign(this, { state, controls, player });
    this.light = { x: 0, y: 0, radius: 0, flicker: true };
    lights.add(this.light);
    listen(scene, 'item:use', ({ id }) => this.use(id));
  }

  update() {
    this.state.quickSlots.forEach((id, i) => {
      if (this.controls.justPressed(`slot${i + 1}`) && id) this.use(id);
    });

    const { world } = this.state;
    const lit = world.torchUntil > world.minutes;
    if (!lit && world.torchUntil > 0) {
      world.torchUntil = 0;
      notice('Your torch burns out', 'warn');
    }
    this.light.x = this.player.x;
    this.light.y = this.player.y - 10;
    this.light.radius = lit ? balance.light.torchRadius : 0;
  }

  use(id) {
    if (session.dead || this.player.busy) return;
    const item = items[id];
    if (countItem(this.state.inventory, id) === 0) {
      notice(`No ${item.name} left`, 'warn');
    } else if (item.restore) {
      this.eat(id, item);
    } else if (item.use === 'torch') {
      this.lightTorch();
    } else if (item.use === 'campfire') {
      EventBus.emit('item:place-campfire');
    }
  }

  eat(id, item) {
    if (!restore(this.state.player.stats, item.restore, balance.player.maxStats)) {
      notice('You do not need that now');
      return;
    }
    takeItem(id, 1);
    notice(`You eat: ${item.name}`);
  }

  lightTorch() {
    const { world } = this.state;
    if (world.torchUntil > world.minutes) {
      notice('Your torch is still burning');
      return;
    }
    takeItem('torch', 1);
    world.torchUntil = world.minutes + balance.torch.burnMinutes;
    notice('You light a torch', 'good');
  }
}

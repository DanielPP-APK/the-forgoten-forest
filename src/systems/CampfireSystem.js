import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { EventBus, listen } from '../core/EventBus.js';
import { playerStats } from '../core/playerStats.js';
import { notice, takeItem } from '../core/session.js';
import { zoneMemory } from '../core/state.js';

// One tile ahead, so a new fire is always within reach.
const AHEAD = { down: [0, 16], up: [0, -16], left: [-16, 0], right: [16, 0] };
const rules = balance.campfire;

/** Places campfires, burns their fuel and gives them light. */
export class CampfireSystem {
  constructor(context) {
    Object.assign(this, context);
    this.fires = zoneMemory(this.state, this.zoneId).campfires;
    this.views = new Map();
    this.fires.forEach((fire) => this.addView(fire));

    this.providers.push(() => this.fires.map((fire) => this.targetFor(fire)));
    listen(this.scene, 'item:place-campfire', () => this.place());
    this.stations.push(() => this.fires.filter((fire) => this.isLit(fire)).map(({ x, y }) => ({ station: 'campfire', x, y })));
    listen(this.scene, 'campfire:feed', (fire) => this.feed(fire));
    listen(this.scene, 'interact:campfire', (fire) => {
      if (this.isLit(fire)) EventBus.emit('menu:open', { panel: 'crafting', data: { tab: 'campfire', fire } });
      else this.feed(fire);
    });
  }

  isLit(fire) {
    return fire.until > this.state.world.minutes;
  }

  targetFor(fire) {
    const hours = Math.max(0, Math.ceil((fire.until - this.state.world.minutes) / 60));
    return {
      x: fire.x - 8, y: fire.y - 8, width: 16, height: 16, event: 'interact:campfire', data: fire,
      label: this.isLit(fire) ? `Cook or add wood (${hours}h left)` : 'Relight with wood'
    };
  }

  place() {
    if (zones.zones[this.zoneId].outside) {
      notice('Nothing you build would last here', 'warn');
      return;
    }
    const [dx, dy] = AHEAD[this.player.facing];
    const { center } = this.player.body;
    const tileX = Math.floor((center.x + dx) / 16);
    const tileY = Math.floor((center.y + dy) / 16);
    const x = tileX * 16 + 8;
    const y = tileY * 16 + 8;
    const blocked =
      !this.layers.ground.getTileAt(tileX, tileY) ||
      this.layers.solid.getTileAt(tileX, tileY) ||
      this.fires.some((fire) => fire.x === x && fire.y === y);
    if (blocked) {
      notice('There is no room for a fire here', 'warn');
      return;
    }
    if (!takeItem('campfire', 1)) return;
    const fire = { x, y, until: this.state.world.minutes + rules.burnMinutes * (1 + playerStats().burn) };
    this.fires.push(fire);
    this.addView(fire);
    EventBus.emit('campfire:placed', fire);
  }

  feed(fire) {
    const { minutes } = this.state.world;
    const left = Math.max(0, fire.until - minutes);
    const more = rules.woodMinutes * (1 + playerStats().burn);
    if (left + more > rules.maxMinutes) {
      notice('The fire is already burning high');
      return;
    }
    if (!takeItem('wood', 1)) {
      notice('You need wood', 'warn');
      return;
    }
    fire.until = minutes + left + more;
    notice(`The fire will last ${Math.ceil((left + more) / 60)} hours`, 'good');
  }

  addView(fire) {
    const sprite = this.scene.add.sprite(fire.x, fire.y, 'campfire', 4).setDepth(DEPTH.objects);
    const light = { x: fire.x, y: fire.y, radius: 0, flicker: true, glow: true };
    this.lights.add(light);
    this.views.set(fire, { sprite, light });
  }

  update() {
    const { minutes } = this.state.world;
    for (let i = this.fires.length - 1; i >= 0; i--) {
      const fire = this.fires[i];
      const { sprite, light } = this.views.get(fire);
      if (this.isLit(fire)) {
        sprite.play('campfire_lit', true);
        // The light shrinks as the last hour of fuel burns away: a visible warning.
        const strength = Math.min(1, 0.45 + (0.55 * (fire.until - minutes)) / 60);
        light.radius = balance.light.campfireRadius * strength;
        continue;
      }
      sprite.stop().setFrame(4);
      light.radius = 0;
      if (minutes > fire.until + rules.ashMinutes) {
        sprite.destroy();
        this.lights.delete(light);
        this.views.delete(fire);
        this.fires.splice(i, 1);
      }
    }
  }
}

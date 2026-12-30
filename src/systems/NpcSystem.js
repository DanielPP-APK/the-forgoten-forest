import npcs from '../data/npcs.json';
import quests from '../data/quests.json';
import { DEPTH } from '../config.js';
import { blockTile } from '../core/blockTile.js';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf } from '../core/mapObjects.js';
import { addText, color } from '../ui/theme.js';
import { questsAt } from './questRules.js';

/** Villagers. In Tiled, a point of type "npc" named after an entry in npcs.json. */
export class NpcSystem {
  constructor({ scene, state, map, layers, providers }) {
    this.state = state;
    this.people = objectsOf(map, 'npc').filter(({ name }) => npcs[name]).map(({ name, x, y }) => {
      const tileX = Math.floor(x / 16);
      const tileY = Math.floor(y / 16);
      blockTile(map, layers, tileX, tileY);
      const foot = { x: tileX * 16 + 8, y: tileY * 16 + 15 };
      scene.add.image(foot.x, foot.y - 1, 'fx_shadow').setDepth(DEPTH.shadow);
      scene.add.sprite(foot.x, foot.y, 'npcs').setOrigin(0.5, 1).setDepth(DEPTH.objects).play(`npc_${name}`);
      const sign = addText(scene, foot.x + 1, foot.y - 23, '').setOrigin(0.5, 1).setScale(2).setDepth(DEPTH.marker);
      return { name, x: tileX * 16, y: tileY * 16, sign };
    });
    this.nextCheck = 0;
    providers.push(() => this.people.map((person) => ({
      x: person.x, y: person.y, width: 16, height: 16,
      label: `Talk to ${npcs[person.name].name}`, event: 'interact:npc', data: person
    })));
    listen(scene, 'interact:npc', ({ name }) => EventBus.emit('menu:open', { panel: 'talk', data: { npc: name } }));
    listen(scene, 'quest:updated', () => (this.nextCheck = 0));
  }

  /** "!" has something to offer, "?" is waiting for what you bring. */
  update(seconds) {
    this.nextCheck -= seconds;
    if (this.nextCheck > 0) return;
    this.nextCheck = 0.5;
    for (const { name, sign } of this.people) {
      const { ready, offers } = questsAt(quests, this.state, name);
      sign.setText(ready.length ? '?' : offers.length ? '!' : '').setTint(color(ready.length ? 'moss_light' : 'gold'));
    }
  }
}

import balance from '../data/balance.json';
import gates from '../data/gates.json';
import zones from '../data/zones.json';
import { EventBus, listen } from '../core/EventBus.js';
import { objectsOf, property } from '../core/mapObjects.js';
import { notice } from '../core/session.js';
import { playSound } from '../core/sfx.js';
import { zoneMemory } from '../core/state.js';
import { isCleared } from './treasureRules.js';

const { vents: rules, lampRadius } = balance.dungeons;
const CHECK_SECONDS = 0.5;

/**
 * What makes the hidden dungeons different. In Tiled:
 *   point "vent"      a hole that breathes out poison every few seconds
 *   point "beacon"    a cold lamp the player can light. A gate with `lamps` in gates.json opens once they all burn
 *   `room` on a point of type "enemies"   a gate with the same `room` opens once all of them are dead
 */
export class DungeonSystem {
  constructor({ scene, state, zoneId, map, layers, lights, providers, player }) {
    Object.assign(this, { layers, lights, player });
    this.memory = zoneMemory(state, zoneId);
    const [tileset] = map.tilesets;
    const [lit] = Object.entries(tileset.tileProperties).find(([, { name }]) => name === 'lantern');
    this.litTile = Number(lit) + tileset.firstgid;

    this.vents = objectsOf(map, 'vent').map(({ x, y }, i) => ({ x, y, wait: 1 + (i % 3) * 0.8 }));
    this.beacons = objectsOf(map, 'beacon').map(({ name, x, y }) => ({ name, x, y }));
    this.beacons.filter(({ name }) => this.memory.opened.includes(name)).forEach((beacon) => this.burn(beacon));
    this.gates = objectsOf(map, 'gate').map(({ name }) => ({ name, ...gates[name] })).filter(({ lamps, room }) => lamps || room);
    this.rooms = {};
    for (const object of objectsOf(map, 'enemies')) {
      const room = property(object, 'room');
      // The same keys as in EnemySystem.
      if (room) (this.rooms[room] ??= []).push(...Array.from({ length: property(object, 'count') ?? 1 }, (_, i) => `${object.id}:${i}`));
    }
    this.hint = zones.zones[zoneId].hint;
    this.hintIn = 3;
    this.nextCheck = 0;
    providers.push(() => this.beacons.filter(({ name }) => !this.memory.opened.includes(name)).map((beacon) => ({
      x: beacon.x - 8, y: beacon.y - 8, width: 16, height: 16, label: 'Light the lamp', event: 'interact:beacon', data: beacon
    })));
    listen(scene, 'interact:beacon', (beacon) => this.light(beacon));
  }

  light(beacon) {
    this.memory.opened.push(beacon.name);
    this.burn(beacon);
    playSound('ember');
    const { lamps } = this.gates.find((gate) => gate.lamps?.includes(beacon.name));
    const left = lamps.filter((name) => !this.memory.opened.includes(name)).length;
    if (left > 0) notice(`The lamp catches. ${left} more ${left === 1 ? 'is' : 'are'} still cold.`);
  }

  burn({ x, y }) {
    this.layers.solid.getTileAtWorldXY(x, y).index = this.litTile;
    this.lights.add({ x, y, radius: lampRadius, flicker: true, dim: 0.85 });
  }

  isSolved({ lamps, room }) {
    const { opened, spawns } = this.memory;
    return lamps ? lamps.every((name) => opened.includes(name)) : isCleared(this.rooms[room], spawns);
  }

  update(seconds) {
    if (this.hint && this.hintIn > 0) {
      this.hintIn -= seconds;
      if (this.hintIn <= 0) notice(this.hint, 'warn');
    }
    for (const vent of this.vents) this.breathe(vent, seconds);
    this.nextCheck -= seconds;
    if (this.nextCheck > 0) return;
    this.nextCheck = CHECK_SECONDS;
    for (const gate of this.gates) {
      if (!this.memory.opened.includes(gate.name) && this.isSolved(gate)) EventBus.emit('gate:open', { name: gate.name });
    }
  }

  breathe(vent, seconds) {
    vent.wait -= seconds;
    if (vent.wait > 0) return;
    vent.wait = rules.every;
    if (Math.hypot(vent.x - this.player.x, vent.y - this.player.y) > rules.awake) return;
    playSound('hiss');
    const { radius, warn, active, damage } = rules;
    EventBus.emit('hazard:add', { kind: 'circle', look: 'spore', x: vent.x, y: vent.y, radius, warn, active, damage, poisonChance: 1 });
  }
}

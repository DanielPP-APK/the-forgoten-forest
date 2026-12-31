import { makeRandom, writeGenerated } from '../art/canvas.mjs';
import { COLUMNS, ROWS, TILE, tileProperties } from '../art/tile-index.mjs';

/** Draws a zone tile by tile and writes it as a Tiled map. */
export class MapBuilder {
  constructor(width, height, seed) {
    Object.assign(this, { width, height, random: makeRandom(seed), reserved: new Set(), objects: [] });
    this.layers = Object.fromEntries(
      // Tiled numbers tiles from 1; 0 means empty.
      ['ground', 'detail', 'solid', 'above'].map((name) => [name, new Array(width * height).fill(0)])
    );
  }

  index(x, y) {
    return y * this.width + x;
  }

  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  /** Put a tile, or with null clear the place. */
  put(layer, x, y, tile) {
    if (this.inside(x, y)) this.layers[layer][this.index(x, y)] = tile === null ? 0 : tile + 1;
  }

  pick(first, count) {
    return first + Math.floor(this.random() * count);
  }

  /** Nothing random will be placed on reserved tiles. */
  reserve(x, y, width = 1, height = 1) {
    this.area(x, y, width, height, (i, j) => this.reserved.add(this.index(i, j)));
  }

  isReserved(x, y) {
    return !this.inside(x, y) || this.reserved.has(this.index(x, y));
  }

  area(x, y, width, height, visit) {
    for (let j = y; j < y + height; j++) for (let i = x; i < x + width; i++) visit(i, j);
  }

  all(visit) {
    this.area(0, 0, this.width, this.height, visit);
  }

  /** Ground everywhere, and a wall of tiles around the edge. */
  base(ground, edge) {
    this.all((x, y) => {
      this.put('ground', x, y, this.pick(ground, 4));
      const distance = Math.min(x, y, this.width - 1 - x, this.height - 1 - y);
      if (distance < 2 || (distance === 2 && this.random() < 0.5)) {
        this.put('solid', x, y, this.pick(edge, 2));
        this.reserve(x, y);
      }
    });
  }

  /** A path three tiles wide through a list of points. It also opens the edge of the map. */
  path(points) {
    for (let i = 1; i < points.length; i++) {
      const [fromX, fromY] = points[i - 1];
      const [toX, toY] = points[i];
      const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY));
      for (let step = 0; step <= steps; step++) {
        const t = step / steps;
        const bend = Math.sin(t * Math.PI * 2) * Math.min(2, steps / 10);
        const wide = Math.abs(toX - fromX) >= Math.abs(toY - fromY);
        const x = Math.round(fromX + (toX - fromX) * t + (wide ? 0 : bend));
        const y = Math.round(fromY + (toY - fromY) * t + (wide ? bend : 0));
        this.area(x - 1, y - 1, 3, 3, (a, b) => {
          if (!this.inside(a, b)) return;
          if ((a !== x || b !== y) && this.random() < 0.06) return;
          this.put('ground', a, b, this.pick(TILE.path, 2));
          this.put('solid', a, b, null);
          this.reserve(a, b);
        });
      }
    }
  }

  water(isWater) {
    this.all((x, y) => {
      if (!isWater(x, y)) return;
      this.put('solid', x, y, isWater(x, y - 1) ? TILE.water : TILE.waterBank);
      this.reserve(x - 1, y - 1, 3, 3);
    });
  }

  pond(cx, cy, rx, ry) {
    this.water((x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1);
  }

  /** An open place without trees. */
  clearing(cx, cy, radius, ground = null) {
    this.all((x, y) => {
      if (Math.hypot(x - cx, y - cy) > radius) return;
      this.reserve(x, y);
      if (ground !== null && this.random() < 0.85) this.put('ground', x, y, this.pick(ground, 2));
    });
  }

  /** Stone walls around a floor, with a doorway in the south wall. */
  ruin(left, top, width, height, door) {
    const right = left + width - 1;
    const bottom = top + height - 1;
    this.reserve(left - 1, top - 1, width + 2, height + 4);
    this.area(left, top, width, height, (x, y) => {
      const side = x === left || x === right;
      const end = y === top || y === bottom;
      this.put('ground', x, y, TILE.planks);
      if ((!side && !end) || (y === bottom && x === door)) return;
      // Walls that run up the screen show their top; walls that run across show their face.
      this.put('solid', x, y, side && y !== bottom ? TILE.wallTop : TILE.wall);
    });
  }

  /** Trees: one solid trunk under a canopy that hides whoever walks behind it. */
  trees(attempts, canopy, density = () => 1) {
    for (let i = 0; i < attempts; i++) {
      const x = this.pick(3, this.width - 6);
      const y = this.pick(5, this.height - 8);
      if (this.random() > density(x, y)) continue;
      let free = true;
      this.area(x - 1, y - 2, 3, 3, (a, b) => (free &&= !this.isReserved(a, b)));
      if (!free) continue;
      this.put('solid', x, y, TILE.trunk);
      this.area(0, 0, 3, 2, (a, b) => this.put('above', x - 1 + a, y - 2 + b, canopy + a + b * COLUMNS));
      this.reserve(x - 1, y - 2, 3, 3);
      this.reserve(x, y + 1);
    }
  }

  /** Fill free ground. Each entry is [chance, layer, tile]; the chances add up to at most 1. */
  scatter(entries) {
    this.all((x, y) => {
      if (this.isReserved(x, y)) return;
      let roll = this.random();
      for (const [chance, layer, tile] of entries) {
        roll -= chance;
        if (roll >= 0) continue;
        this.put(layer, x, y, tile);
        return;
      }
    });
  }

  /** Turn some rocks into copper, spread evenly over the given part of the map. */
  copper(count, where) {
    const rocks = [];
    this.all((x, y) => {
      if (this.layers.solid[this.index(x, y)] === TILE.rock + 1 && where(x, y)) rocks.push([x, y]);
    });
    for (let i = 0; i < count; i++) {
      this.put('solid', ...rocks[Math.floor(((i + 0.5) * rocks.length) / count)], TILE.copper);
    }
  }

  // Objects ---------------------------------------------------------------------------

  object(name, type, shape, properties = {}) {
    const kinds = { number: 'int', string: 'string', boolean: 'bool' };
    this.objects.push({
      id: this.objects.length + 1, name, type, visible: true, rotation: 0, ...shape,
      properties: Object.entries(properties).map(([key, value]) => ({ name: key, type: kinds[typeof value], value }))
    });
  }

  /** A place in the middle of a tile. */
  point(name, type, x, y, properties) {
    this.object(name, type, { point: true, x: x * 16 + 8, y: y * 16 + 8, width: 0, height: 0 }, properties);
  }

  rectangle(name, type, x, y, width, height, properties) {
    this.object(name, type, { x: x * 16, y: y * 16, width: width * 16, height: height * 16 }, properties);
  }

  enemies(enemy, count, x, y, night = false) {
    this.reserve(x - 1, y - 1, 3, 3);
    this.point(night ? `${enemy} (night)` : enemy, 'enemies', x, y, { enemy, count, night });
  }

  /** One enemy that is always an elite. */
  elite(enemy, x, y) {
    this.reserve(x - 1, y - 1, 3, 3);
    this.point(`${enemy} (elite)`, 'enemies', x, y, { enemy, count: 1, night: false, elite: true });
  }

  /** Enemies that keep a door locked until they are dead, see DungeonSystem. */
  guards(room, enemy, count, x, y, elite = false) {
    this.reserve(x - 1, y - 1, 3, 3);
    this.point(`${enemy} (room ${room})`, 'enemies', x, y, { enemy, count, night: false, elite, room });
  }

  /** Something solid that gives light. */
  lamp(x, y, tile, radius = 60) {
    this.put('solid', x, y, tile);
    this.reserve(x, y);
    this.point('lamp', 'lamp', x, y, { radius });
  }

  /** Where a boss waits, with the size of its arena in tiles. */
  boss(name, x, y, radius) {
    this.point(name, 'boss', x, y, { radius: radius * 16 });
  }

  /** Remove trees and rocks from finished ground, without using random numbers. */
  clear(x, y, width, height) {
    this.area(x, y, width, height, (i, j) => {
      if (this.layers.solid[this.index(i, j)] === TILE.trunk + 1) {
        this.area(i - 1, j - 2, 3, 2, (a, b) => this.put('above', a, b, null));
      }
      this.put('solid', i, j, null);
      this.put('detail', i, j, null);
    });
  }

  /** A chest with fixed contents, listed in src/data/caches.json. */
  cache(name, x, y) {
    this.put('solid', x, y, TILE.blocked);
    this.reserve(x - 1, y - 1, 3, 3);
    this.point(name, 'cache', x, y);
  }

  /** A dig spot from treasures.json. It changes nothing else on the map. */
  digSpot(name, x, y) {
    this.mustBeFree(name, x, y);
    this.point(name, 'dig', x, y);
  }

  /** Where someone climbs out of a hidden dungeon. */
  wayUp(name, x, y) {
    this.mustBeFree(name, x, y);
    this.point(name, 'arrival', x, y);
  }

  mustBeFree(name, x, y) {
    this.area(x - 1, y - 1, 3, 3, (i, j) => {
      if (this.layers.solid[this.index(i, j)] || this.layers.above[this.index(i, j)]) throw new Error(`${name} is not on free ground`);
    });
  }

  /** A villager from npcs.json. Call this last: it changes nothing else on the map. */
  npc(name, x, y) {
    const i = this.index(x, y);
    if (this.layers.solid[i] || this.layers.above[i]) throw new Error(`${name} would stand inside something`);
    this.point(name, 'npc', x, y);
  }

  write(file) {
    const { width, height, layers, objects } = this;
    const tileLayers = Object.entries(layers).map(([name, data], i) => ({
      id: i + 1, name, type: 'tilelayer', visible: true, opacity: 1, x: 0, y: 0, width, height, data
    }));
    const map = {
      type: 'map', version: '1.10', tiledversion: '1.10.2', compressionlevel: -1,
      orientation: 'orthogonal', renderorder: 'right-down', infinite: false,
      width, height, tilewidth: 16, tileheight: 16,
      nextlayerid: 6, nextobjectid: objects.length + 1,
      layers: [
        ...tileLayers,
        { id: 5, name: 'objects', type: 'objectgroup', draworder: 'topdown', visible: true, opacity: 1, x: 0, y: 0, objects }
      ],
      tilesets: [{
        firstgid: 1, name: 'tiles_forest', image: '../tiles/tiles_forest.png',
        imagewidth: COLUMNS * 16, imageheight: ROWS * 16, columns: COLUMNS, tilecount: COLUMNS * ROWS,
        tilewidth: 16, tileheight: 16, margin: 0, spacing: 0,
        tiles: tileProperties()
      }]
    };
    writeGenerated(file, JSON.stringify(map));
  }
}

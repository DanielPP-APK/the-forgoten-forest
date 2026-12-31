import { TILE } from '../art/tile-index.mjs';
import { MapBuilder } from './builder.mjs';

/** A map that starts as solid rock. Rooms and tunnels are dug out of it. */
export class UndergroundBuilder extends MapBuilder {
  constructor(width, height, seed, floor) {
    super(width, height, seed);
    this.floor = floor;
    this.dug = new Set();
    this.paths = [];
  }

  dig(x, y) {
    if (this.inside(x, y)) this.dug.add(this.index(x, y));
  }

  isDug(x, y) {
    return this.inside(x, y) && this.dug.has(this.index(x, y));
  }

  room(x, y, width, height) {
    this.area(x, y, width, height, (i, j) => this.dig(i, j));
  }

  /** A round cave with an uneven edge. */
  cavern(cx, cy, rx, ry) {
    const phase = this.random() * 6;
    this.all((x, y) => {
      const angle = Math.atan2(y - cy, x - cx);
      const edge = 1 + Math.sin(angle * 3 + phase) * 0.12 + Math.sin(angle * 5 + phase * 2) * 0.08;
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) < edge) this.dig(x, y);
    });
  }

  /** `half` 1 is three tiles wide. */
  tunnel(points, half = 1) {
    for (let i = 1; i < points.length; i++) {
      const [fromX, fromY] = points[i - 1];
      const [toX, toY] = points[i];
      const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY));
      for (let step = 0; step <= steps; step++) {
        const x = Math.round(fromX + ((toX - fromX) * step) / steps);
        const y = Math.round(fromY + ((toY - fromY) * step) / steps);
        this.room(x - half, y - half, half * 2 + 1, half * 2 + 1);
        this.paths.push([x - half, y - half, half * 2 + 1, half * 2 + 1]);
      }
    }
  }

  /** Nothing scattered after this lands in a tunnel, so none of them gets too narrow. */
  keepTunnelsFree() {
    this.paths.forEach((path) => this.reserve(...path));
  }

  /** Turn what was dug into tiles. Call this before placing anything. */
  carve({ top, topKinds = 1, face }) {
    this.all((x, y) => {
      const floor = this.pick(this.floor, 4);
      if (this.isDug(x, y)) {
        this.put('ground', x, y, floor);
        return;
      }
      // No floor under rock: nobody sees it, and drawing it costs time.
      this.put('solid', x, y, this.isDug(x, y + 1) ? face : this.pick(top, topKinds));
      this.reserve(x, y);
    });
  }
}

export const CAVE_ROCK = { top: TILE.caveTop, topKinds: 2, face: TILE.caveFace };
export const RUIN_WALL = { top: TILE.caveTop, topKinds: 2, face: TILE.wall };

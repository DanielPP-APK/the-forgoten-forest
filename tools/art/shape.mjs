/**
 * Shaded shapes with a dark outline, the look of everything that stands or moves.
 * Ramps are lists of color names from dark to light; light always comes from the top left.
 */

/** Draw one part on an empty grid, then put it on the cell with an outline around it. */
export function part(cell, draw, edge = 'ink') {
  const { width, height } = cell;
  const names = new Map();
  const set = (x, y, name) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    if (name === null) names.delete(y * width + x);
    else names.set(y * width + x, name);
  };
  const rect = (x, y, w, h, name) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, name);
  };
  draw({ width, height, set, rect });
  if (edge) {
    for (const spot of names.keys()) {
      const [x, y] = [spot % width, Math.floor(spot / width)];
      for (const [i, j] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (i >= 0 && i < width && !names.has(j * width + i)) cell.set(i, j, edge);
      }
    }
  }
  for (const [spot, name] of names) cell.set(spot % width, Math.floor(spot / width), name);
}

/** `light` runs from -1 (away from the light) to 1. */
const shade = (light, ramp) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(((light * 0.9 + 1) / 2) * (ramp.length - 1))))];

export function ball(cell, cx, cy, rx, ry, ramp) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const [dx, dy] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
      if (Math.hypot(dx, dy) <= 1) cell.set(x, y, shade(-dx * 0.55 - dy * 0.85, ramp));
    }
  }
}

/** A round stick from one point to another. It may get thinner on the way. */
export function line(cell, [ax, ay], [bx, by], from, ramp, to = from) {
  const [vx, vy] = [bx - ax, by - ay];
  const length = vx * vx + vy * vy || 1;
  const far = Math.max(from, to) + 1;
  for (let y = Math.floor(Math.min(ay, by) - far); y <= Math.max(ay, by) + far; y++) {
    for (let x = Math.floor(Math.min(ax, bx) - far); x <= Math.max(ax, bx) + far; x++) {
      const [px, py] = [x + 0.5 - ax, y + 0.5 - ay];
      const along = Math.max(0, Math.min(1, (px * vx + py * vy) / length));
      const radius = from + (to - from) * along;
      const [dx, dy] = [(px - vx * along) / radius, (py - vy * along) / radius];
      if (Math.hypot(dx, dy) <= 1) cell.set(x, y, shade(-dx * 0.55 - dy * 0.85, ramp));
    }
  }
}

/** Sticks joined end to end. */
export function chain(cell, points, from, ramp, to = from) {
  const width = (i) => from + ((to - from) * i) / (points.length - 1);
  for (let i = 1; i < points.length; i++) line(cell, points[i - 1], points[i], width(i - 1), ramp, width(i));
}

/** A block with a lit top and left side. `round` leaves out the corners. */
export function box(cell, x, y, width, height, [dark, main, light], round = false) {
  const [right, bottom] = [width - 1, height - 1];
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      if (round && (i === 0 || i === right) && (j === 0 || j === bottom)) continue;
      cell.set(x + i, y + j, i === right || j === bottom ? dark : i === 0 || j === 0 ? light : main);
    }
  }
}

/** Many single pixels of one color. */
export const dots = (cell, name, list) => list.forEach(([x, y]) => cell.set(x, y, name));

/** Many plain blocks: x, y, width, height, color. */
export const rects = (cell, list) => list.forEach(([x, y, width, height, name]) => cell.rect(x, y, width, height, name));

/** Round lumps from back to front that carry on over the sides, so the tile repeats without a seam. */
export function heap(cell, list, ramp, edge = 'ink', squash = 0.85) {
  for (const [cx, cy, r] of list) {
    for (const i of [-cell.width, 0, cell.width]) {
      for (const j of [-cell.height, 0, cell.height]) {
        ball(cell, cx + i, cy + j, r + 1, (r + 1) * squash, [edge]);
        ball(cell, cx + i, cy + j, r, r * squash, ramp);
      }
    }
  }
}

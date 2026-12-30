const ZONE = 'wilderness';
const tileOf = (pixels) => Math.floor(pixels / 16);
/** Where the rock and the rockfall now stand, in tiles. */
const inRock = (x, y) => x >= 90 && y >= 51 && y <= 61;

/**
 * Stage 7 opened a road to the caves in the east of the highlands. Whatever stood where the rock
 * is now moves a little to the west, onto the road.
 */
export function clearCaveRoad(state) {
  const { player, world } = state;
  const { placed = [], campfires = [] } = world.zones[ZONE] ?? {};
  const taken = new Set();
  const take = (x, y) => taken.add(`${x},${y}`).add(`${x + 1},${y}`);
  const stays = [
    ...placed.filter(({ x, y }) => !inRock(x + 1, y)),
    ...campfires.map(({ x, y }) => ({ x: tileOf(x), y: tileOf(y) })).filter(({ x, y }) => !inRock(x, y))
  ];
  stays.forEach(({ x, y }) => take(x, y));

  /** The nearest free place in the given rows of the road, two tiles wide. */
  const freeSpot = (rows) => {
    for (let x = 87; x >= 71; x--) {
      for (const y of rows) {
        if (taken.has(`${x},${y}`) || taken.has(`${x + 1},${y}`)) continue;
        take(x, y);
        return { x, y };
      }
    }
    return { x: 80, y: 56 };
  };
  const inPixels = ({ x, y }) => ({ x: x * 16 + 8, y: y * 16 + 8 });

  // Things go along the sides, so the middle of the road stays open.
  for (const thing of placed) if (inRock(thing.x + 1, thing.y)) Object.assign(thing, freeSpot([55, 57]));
  for (const fire of campfires) {
    if (inRock(tileOf(fire.x), tileOf(fire.y))) Object.assign(fire, inPixels(freeSpot([55, 57])));
  }
  const people = [
    ...world.graves.filter(({ zone }) => zone === ZONE),
    ...(player.zone === ZONE && player.x !== null ? [player] : []),
    ...(world.respawn?.zone === ZONE ? [world.respawn] : [])
  ];
  for (const place of people) {
    if (inRock(tileOf(place.x), tileOf(place.y))) Object.assign(place, inPixels(freeSpot([56])));
  }
  player.skills = [];
  return state;
}

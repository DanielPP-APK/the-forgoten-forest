/** The hidden dungeons, and the ground in front of each. */
const DUNGEONS = {
  cellar: { zone: 'forest', x: 616, y: 968 },
  mine: { zone: 'caves', x: 232, y: 744 },
  house: { zone: 'wilderness', x: 408, y: 952 }
};
/** In an unfinished dungeon only the emptied chests are remembered. Its doors, lamps and enemies start again. */
const KEEP = /_(store|prize)$/;

/** Version 9 had smaller hidden dungeons. Whoever was inside one wakes up in front of it, as the old floor may be rock now. */
export function leaveDungeons(state) {
  const { player, world } = state;
  if (DUNGEONS[player.zone]) Object.assign(player, DUNGEONS[player.zone]);
  for (const id of Object.keys(DUNGEONS)) {
    const memory = world.zones[id];
    if (!memory) continue;
    const finished = memory.opened.includes(`${id}_prize`);
    if (!finished) memory.opened = memory.opened.filter((name) => KEEP.test(name));
    Object.assign(memory, { nodes: {}, spawns: {} });
  }
  return state;
}

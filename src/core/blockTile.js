/** Put an invisible solid tile somewhere, so walking, arrows and enemies all respect what stands there. */
export function blockTile(map, layers, x, y) {
  const [tileset] = map.tilesets;
  const [id] = Object.entries(tileset.tileProperties).find(([, { name }]) => name === 'blocked');
  const tile = layers.solid.putTileAt(Number(id) + tileset.firstgid, x, y);
  tile.properties = { solid: true };
  tile.setCollision(true);
}

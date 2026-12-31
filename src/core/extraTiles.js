/**
 * Adds a sheet of tiles that the Tiled file doesn't name. Phaser has no way to do that, so this puts it in
 * the map's own lists. `offset` is where its numbers start, counted from the main sheet.
 */
export function addSheet(map, tileset, key, offset) {
  const first = tileset.firstgid + offset;
  const sheet = new tileset.constructor(key, first, 16, 16, 0, 0);
  sheet.setImage(map.scene.textures.get(key));
  const place = map.tilesets.push(sheet) - 1;
  sheet.texCoordinates.forEach(({ x, y }, i) => (map.tiles[first + i] = [x, y, place]));
  return sheet;
}

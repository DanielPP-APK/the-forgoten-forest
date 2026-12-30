/** Objects of one type on a Tiled map's objects layer. */
export const objectsOf = (map, type) => map.getObjectLayer('objects').objects.filter((object) => object.type === type);

/** The value of a custom property set in Tiled. */
export const property = (object, name) => object.properties?.find((entry) => entry.name === name)?.value;

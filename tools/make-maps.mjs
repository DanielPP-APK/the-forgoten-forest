// Writes the zone maps in Tiled JSON format. An existing map is kept unless you
// pass --force, so edits made in Tiled are safe.
import { buildForest } from './map/forest.mjs';
import { buildVillage } from './map/village.mjs';
import { buildWilderness } from './map/wilderness.mjs';

buildForest();
buildVillage();
buildWilderness();

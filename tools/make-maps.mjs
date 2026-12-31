// Writes the zone maps in Tiled JSON format. An existing map is kept unless you
// pass --force, so edits made in Tiled are safe.
import { buildCaves } from './map/caves.mjs';
import { buildForge } from './map/forge.mjs';
import { buildForest } from './map/forest.mjs';
import { buildGrove } from './map/grove.mjs';
import { buildNameless } from './map/nameless.mjs';
import { buildRuins } from './map/ruins.mjs';
import { buildVillage } from './map/village.mjs';
import { buildWilderness } from './map/wilderness.mjs';

buildForest();
buildVillage();
buildWilderness();
buildCaves();
buildRuins();
buildGrove();
buildForge();
buildNameless();

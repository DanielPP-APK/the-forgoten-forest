import items from '../../data/items.json';
import treasures from '../../data/treasures.json';
import zones from '../../data/zones.json';
import { keyLabel } from '../../core/bindings.js';
import { session } from '../../core/session.js';
import { isDug, mapStep, spotsOf } from '../../systems/treasureRules.js';
import { playSound } from '../../core/sfx.js';
import { Panel } from '../Panel.js';

const WIDTH = 264;
const { hunts } = treasures;
const SPOTS = spotsOf(hunts);

/** A treasure map: a drawing of the place, and a line from whoever hid the treasure. */
export class MapPanel extends Panel {
  constructor(menu, data) {
    super(menu, data);
    playSound('page');
  }

  build() {
    const { state } = session;
    const { item } = this.data;
    const hunt = Object.keys(hunts).find((id) => hunts[id].item === item);
    const step = mapStep(hunts, state, hunt);
    const spot = SPOTS.find((one) => one.hunt === hunt && one.step === step);
    this.window(WIDTH, 258, `${items[item].name}, part ${step + 1} of ${hunts[hunt].spots.length}`);
    this.root.add(this.menu.add.image(12, 24, 'sketches', SPOTS.indexOf(spot)).setOrigin(0).setScale(2));
    this.text(12, 198, `${zones.zones[spot.zone].name}. "${spot.clue}"`, 'bone', WIDTH - 24);
    const hint = isDug(state, spot) ? 'You have found the way down.' : `Near the X, press ${keyLabel('interact')} to dig.`;
    this.text(12, 242, hint, 'gold');
    this.button(WIDTH - 72, 237, 60, 'Close', () => this.menu.close());
  }
}

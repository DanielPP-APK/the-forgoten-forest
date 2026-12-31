import assets from '../data/assets.json';
import hands from '../data/hands.json';
import items from '../data/items.json';
import { DEPTH } from '../config.js';
import { listen } from '../core/EventBus.js';
import { heldItem } from '../core/playerStats.js';
import { session } from '../core/session.js';
import { addIcon } from '../ui/theme.js';
import { SWING_LIFE } from './FxSystem.js';

const { detail, frameWidth, frameHeight } = assets.sheets.player;

/** Where the hand grips each kind of icon, from 0 to 1. */
const GRIP = {
  blade: [0.12, 0.88], // also torches and tools: they point to the upper right
  bow: [0.35, 0.5],
  lantern: [0.5, 0.12]
};
const LANTERN_SIZE = 0.5; // next to its icon
const FORWARD = 0.6; // seen from the side, a blade is lowered so that it does not cover the face

/** Shows what the player holds: the weapon in one hand, and a bow, lantern or burning torch in the other. */
export class HeldSystem {
  constructor(context) {
    this.context = context;
    this.main = addIcon(context.scene, 0, 0).setVisible(false);
    this.off = addIcon(context.scene, 0, 0).setVisible(false);
    this.swing = { hand: null, left: 0 };
    // While something is swung or shot, FxSystem draws it.
    listen(context.scene, 'player:swing', ({ weapon }) => {
      this.swing = { hand: weapon.type === 'melee' ? 'main' : 'off', left: SWING_LIFE };
    });
  }

  update(seconds) {
    this.swing.left -= seconds;
    if (this.swing.left <= 0 && !this.context.player.action) this.swing.hand = null;
  }

  mainItem() {
    const { action } = this.context.player;
    if (action && this.swing.hand === 'off') return null; // shooting takes both hands
    if (action?.tool) return items[action.tool];
    return heldItem('main');
  }

  offItem() {
    const { player, state, snuffed } = this.context;
    const held = heldItem('off');
    if (held?.glow) return held;
    if (state.world.torchUntil > state.world.minutes && !snuffed) return items.torch;
    return player.action?.name === 'gather' ? null : held;
  }

  /** Follows the final position and picture of this frame. */
  afterPhysics() {
    const { player } = this.context;
    const side = player.facing === 'left' ? 'right' : player.facing;
    const { columns } = assets.directional[player.texture.key];
    const spot = hands[player.texture.key][side][Number(player.frame.name) % columns];
    const swung = this.swing.left > 0 ? this.swing.hand : null;
    const show = !session.dead && spot;
    this.place(this.main, show && swung !== 'main' ? this.mainItem() : null, spot?.slice(0, 2), side, false);
    this.place(this.off, show && swung !== 'off' ? this.offItem() : null, spot?.slice(2), side, true);
  }

  place(image, item, hand, side, isOff) {
    image.setVisible(Boolean(item));
    if (!item) return;
    const { player } = this.context;
    const kind = item.glow ? 'lantern' : item.weapon?.type === 'ranged' ? 'bow' : 'blade';
    const [gripX, gripY] = GRIP[kind];
    const mirror = player.flipX ? -1 : 1;
    // Seen from the front or the back, the other hand is on the left of the picture.
    const flip = player.flipX !== (isOff && side !== 'right');
    const behind = side === 'up' || (side === 'right' && isOff);
    const lowered = side === 'right' && kind === 'blade' && !isOff && !player.action;
    image
      .setFrame(item.icon)
      .setFlipX(flip)
      .setOrigin(flip ? 1 - gripX : gripX, gripY)
      .setScale((kind === 'lantern' ? LANTERN_SIZE : 1) / detail)
      .setRotation(lowered ? FORWARD * mirror : 0)
      .setPosition(
        player.x + ((hand[0] + 0.5 - frameWidth / 2) / detail) * mirror,
        player.y + (hand[1] + 0.5 - frameHeight) / detail
      )
      .setDepth(DEPTH.entities + (behind ? -0.5 : 0.5))
      .setAlpha(player.alpha);
  }
}

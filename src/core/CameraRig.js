import { view } from './view.js';

/**
 * Smooth follow without pixel jitter. The camera's lag is smoothed as a fraction,
 * but the scroll is always the target's whole canvas pixel plus a whole-pixel offset.
 */
export class CameraRig {
  constructor(camera, target, world, followSpeed) {
    Object.assign(this, { camera, target, world, followSpeed });
    this.focusX = target.x;
    this.focusY = target.y;
    this.update(0);
  }

  update(deltaMs) {
    const { camera, target, world } = this;
    const blend = 1 - Math.exp((-this.followSpeed * deltaMs) / 1000);
    this.focusX += (target.x - this.focusX) * blend;
    this.focusY += (target.y - this.focusY) * blend;
    camera.setScroll(
      scrollFor(target.x, this.focusX, view.width, world.width),
      scrollFor(target.y, this.focusY, view.height, world.height)
    );
  }
}

function scrollFor(position, focus, viewSize, worldSize) {
  // A map smaller than the view is centred.
  if (worldSize <= viewSize) return Math.round((worldSize - viewSize) / 2);
  const snap = (value) => Math.round(value * view.sharpness) / view.sharpness;
  const scroll = snap(position) + snap(focus - position) - Math.round(viewSize / 2);
  return Math.max(0, Math.min(worldSize - viewSize, scroll));
}

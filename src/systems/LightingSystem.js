import Phaser from 'phaser';
import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { listen } from '../core/EventBus.js';
import { settings } from '../core/settings.js';
import { view } from '../core/view.js';
import look from '../data/settings.json';
import { color } from '../ui/theme.js';
import { darknessAt } from './clockRules.js';

// The darkness is drawn at a quarter size, which is cheap on weak GPUs. With low effects, at an eighth.
const shrink = () => (settings.lowEffects ? 8 : 4);
const TEXTURE_RADIUS = 64;

/** Covers the world in darkness, at night or underground, and cuts holes where there is light. */
export class LightingSystem {
  constructor({ scene, state, player, lights, zoneId }) {
    Object.assign(this, { scene, state, player, lights });
    this.alwaysDark = Boolean(zones.zones[zoneId].dark);
    this.playerLight = { x: 0, y: 0, radius: balance.light.playerRadius, dim: 0.55 };
    lights.add(this.playerLight);

    this.brushes = []; // one per light in view, reused every frame
    this.glows = new Map();
    this.createCover();
    const resize = () => {
      this.cover.destroy();
      this.createCover();
    };
    scene.scale.on('resize', resize);
    listen(scene, 'settings:changed', resize);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.scale.off('resize', resize);
      this.brushes.forEach((brush) => brush.destroy());
    });
  }

  createCover() {
    const { width, height } = view;
    const size = shrink();
    this.shrink = size;
    this.cover = this.scene.add
      // One extra cell on every side, so smoothing never lets daylight in at the edges.
      .renderTexture(-size, -size, Math.ceil(width / size) + 2, Math.ceil(height / size) + 2)
      .setOrigin(0)
      .setScale(size)
      .setScrollFactor(0)
      .setDepth(DEPTH.darkness);
    this.cover.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  /** Runs after the camera has moved, so light never lags behind the world. */
  afterCamera() {
    const darkness = this.alwaysDark ? 1 : darknessAt(this.state.world.minutes, balance.clock);
    this.cover.setVisible(darkness > 0);
    this.playerLight.x = this.player.x;
    this.playerLight.y = this.player.y - 10;
    if (darkness > 0) this.cover.clear().fill(color('black'), darkness * balance.light.maxDarkness * (1 - settings.brightness * look.brightnessLift));

    const camera = this.scene.cameras.main;
    const now = this.scene.time.now;
    const holes = [];
    for (const light of this.lights) {
      const flicker = light.flicker && !settings.lowEffects ? 1 + Math.sin(now / 90) * 0.015 + Math.sin(now / 37) * 0.01 : 1;
      const radius = light.radius * flicker;
      const x = light.x - camera.scrollX;
      const y = light.y - camera.scrollY;
      const seen =
        radius > 0 && x > -radius && y > -radius && x < view.width + radius && y < view.height + radius;
      if (light.glow) this.updateGlow(light, seen ? radius : 0, darkness);
      if (!seen || darkness === 0) continue;
      const brush = (this.brushes[holes.length] ??= this.scene.make.image({ key: 'fx_light', add: false }));
      brush.setScale(radius / TEXTURE_RADIUS / this.shrink).setAlpha(light.dim ?? 1);
      holes.push(brush.setPosition(x / this.shrink + 1, y / this.shrink + 1));
    }
    // All at once: one pass for each light would be slow in places with many lamps.
    if (holes.length > 0) this.cover.erase(holes);
    for (const [light, glow] of this.glows) {
      if (this.lights.has(light)) continue;
      glow.destroy();
      this.glows.delete(light);
    }
  }

  /** Warm color over the ground around a fire. */
  updateGlow(light, radius, darkness) {
    let glow = this.glows.get(light);
    if (!glow) {
      glow = this.scene.add
        .image(light.x, light.y, 'fx_light')
        .setDepth(DEPTH.glow)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(color('ember'));
      this.glows.set(light, glow);
    }
    glow.setVisible(radius > 0 && darkness > 0);
    glow.setScale(radius / TEXTURE_RADIUS).setAlpha(0.22 * darkness);
  }
}

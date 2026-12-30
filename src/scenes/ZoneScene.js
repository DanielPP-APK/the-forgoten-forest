import Phaser from 'phaser';
import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { CameraRig } from '../core/CameraRig.js';
import { EventBus } from '../core/EventBus.js';
import { Input } from '../core/Input.js';
import { showMessage } from '../core/message.js';
import { Player } from '../entities/Player.js';

const LAYERS = ['ground', 'detail', 'solid', 'above'];

/** Runs any zone. The zone's map and tileset load on entry, not at startup. */
export class ZoneScene extends Phaser.Scene {
  constructor() {
    super('Zone');
  }

  init({ zoneId }) {
    this.zoneId = zoneId;
    this.zone = zones.zones[zoneId];
    this.failed = false;
  }

  preload() {
    this.load.on('loaderror', () => (this.failed = true));
    this.load.tilemapTiledJSON(this.zone.map.key, this.zone.map.file);
    this.load.image(this.zone.tileset.key, this.zone.tileset.file);
  }

  create() {
    if (this.failed) {
      showMessage(`Could not load ${this.zone.name}. Reload the page to try again.`);
      return;
    }

    const map = this.make.tilemap({ key: this.zone.map.key });
    const layers = this.createLayers(map);
    const spawn = map.findObject('objects', (object) => object.name === 'spawn');

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player, layers.solid);

    this.controls = new Input(this);
    this.rig = new CameraRig(
      this.cameras.main,
      this.player,
      { width: map.widthInPixels, height: map.heightInPixels },
      balance.camera.followSpeed
    );

    // Physics moves sprites in its own post-update, which was registered before this one.
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.afterPhysics, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.afterPhysics, this);
    });

    EventBus.emit('zone:entered', { id: this.zoneId, name: this.zone.name });
  }

  createLayers(map) {
    const tileset = map.addTilesetImage(this.zone.tileset.key, this.zone.tileset.key);
    const layers = {};
    for (const name of LAYERS) {
      layers[name] = map.createLayer(name, tileset).setDepth(DEPTH[name]);
    }
    layers.solid.setCollisionByProperty({ solid: true });
    return layers;
  }

  update() {
    this.player?.control(this.controls);
  }

  afterPhysics(_time, delta) {
    this.player.syncShadow();
    this.rig.update(delta);
  }
}

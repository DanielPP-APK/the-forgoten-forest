import Phaser from 'phaser';
import balance from '../data/balance.json';
import zones from '../data/zones.json';
import { DEPTH } from '../config.js';
import { CameraRig } from '../core/CameraRig.js';
import { createEdges } from '../core/edges.js';
import { EventBus } from '../core/EventBus.js';
import { saveTo } from '../core/flow.js';
import { Input } from '../core/Input.js';
import { showMessage } from '../core/message.js';
import { AUTO } from '../core/saves.js';
import { session } from '../core/session.js';
import { useView } from '../core/view.js';
import { Player } from '../entities/Player.js';
import { AmbienceSystem } from '../systems/AmbienceSystem.js';
import { AutosaveSystem } from '../systems/AutosaveSystem.js';
import { BossSystem } from '../systems/BossSystem.js';
import { CampfireSystem } from '../systems/CampfireSystem.js';
import { ClockSystem } from '../systems/ClockSystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { DeathSystem } from '../systems/DeathSystem.js';
import { DodgeSystem } from '../systems/DodgeSystem.js';
import { DungeonSystem } from '../systems/DungeonSystem.js';
import { EffectsSystem } from '../systems/EffectsSystem.js';
import { EliteSystem } from '../systems/EliteSystem.js';
import { EndingSystem } from '../systems/EndingSystem.js';
import { EnemySystem } from '../systems/EnemySystem.js';
import { EquipmentSystem } from '../systems/EquipmentSystem.js';
import { FxSystem } from '../systems/FxSystem.js';
import { HeldSystem } from '../systems/HeldSystem.js';
import { GateSystem } from '../systems/GateSystem.js';
import { GatheringSystem } from '../systems/GatheringSystem.js';
import { HazardSystem } from '../systems/HazardSystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { ItemUseSystem } from '../systems/ItemUseSystem.js';
import { LampSystem } from '../systems/LampSystem.js';
import { LightingSystem } from '../systems/LightingSystem.js';
import { LootSystem } from '../systems/LootSystem.js';
import { NpcSystem } from '../systems/NpcSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { PlaceableSystem } from '../systems/PlaceableSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { ProjectileSystem } from '../systems/ProjectileSystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { SleepSystem } from '../systems/SleepSystem.js';
import { SpellSystem } from '../systems/SpellSystem.js';
import { StepSystem } from '../systems/StepSystem.js';
import { SurvivalSystem } from '../systems/SurvivalSystem.js';
import { TemperatureSystem } from '../systems/TemperatureSystem.js';
import { TravelSystem } from '../systems/TravelSystem.js';
import { TreasureSystem } from '../systems/TreasureSystem.js';
import { WeatherSystem } from '../systems/WeatherSystem.js';

const LAYERS = ['ground', 'detail', 'solid', 'above'];
const SYSTEMS = [
  ClockSystem, EffectsSystem, SurvivalSystem, GatheringSystem, GateSystem, DungeonSystem, TreasureSystem, LampSystem, NpcSystem, CampfireSystem, PlaceableSystem, DeathSystem,
  InteractionSystem, EquipmentSystem, ItemUseSystem, SleepSystem, EnemySystem, EliteSystem, BossSystem, DodgeSystem, SpellSystem, CombatSystem, HazardSystem, ProjectileSystem, LootSystem,
  ProgressionSystem, QuestSystem, EndingSystem, FxSystem, HeldSystem, WeatherSystem, TemperatureSystem, TravelSystem, AutosaveSystem, AmbienceSystem, StepSystem, ParticleSystem
];

/** Runs any zone. The zone's map and tileset load on entry, not at startup. */
export class ZoneScene extends Phaser.Scene {
  constructor() {
    super('Zone');
  }

  /** `at` is the arrival point when coming from another zone. */
  init({ zoneId, at }) {
    this.zoneId = zoneId;
    this.at = at;
    this.zone = zones.zones[zoneId];
    this.failed = false;
    this.ready = false;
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

    useView(this);
    const { state } = session;
    const map = this.make.tilemap({ key: this.zone.map.key });
    const layers = this.createLayers(map);
    const start = map.findObject('objects', (object) => object.name === (this.at ?? 'spawn'));
    const at = this.at || state.player.x === null ? start : state.player;

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.player = new Player(this, at.x, at.y, state.player);
    this.physics.add.collider(this.player, layers.solid);
    this.controls = new Input(this);

    /** What every system may use. Systems share this, and never each other. */
    const context = {
      scene: this, state, zoneId: this.zoneId, map, layers,
      player: this.player, controls: this.controls,
      providers: [], // functions that list nearby things to interact with
      lights: new Set(), // { x, y, radius, flicker, glow, dim }
      stations: [], // functions that list crafting stations: { station, x, y }
      enemies: new Set(), // replaced by EnemySystem
      inCombat: () => false,
      ward: { left: 0, seconds: 0 }, // damage that Pale Ward still takes
      snuffed: false, // true while a boss keeps torches from burning
      sight: 1 // how far enemies see; WeatherSystem lowers it in fog
    };
    session.nearStations = () => this.nearStations(context.stations);
    this.systems = SYSTEMS.map((System) => new System(context));
    this.lighting = new LightingSystem(context);

    this.rig = new CameraRig(
      this.cameras.main,
      this.player,
      { width: map.widthInPixels, height: map.heightInPixels },
      balance.camera.followSpeed
    );

    // Physics moves sprites in its own post-update, which was registered before this one.
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.afterPhysics, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.ready = false;
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.afterPhysics, this);
    });

    this.ready = true;
    this.scene.launch('Hud');
    EventBus.emit('zone:entered', { id: this.zoneId, name: this.zone.name });
    if (!this.at) return;
    this.cameras.main.fadeIn(300);
    saveTo(AUTO);
  }

  nearStations(providers) {
    const { x, y } = this.player;
    const near = providers
      .flatMap((provider) => provider())
      .filter((place) => Math.hypot(place.x - x, place.y - y) < balance.stationReach);
    return new Set(near.map(({ station }) => station));
  }

  createLayers(map) {
    const tileset = map.addTilesetImage(this.zone.tileset.key, this.zone.tileset.key);
    const layers = {};
    for (const name of LAYERS) {
      layers[name] = map.createLayer(name, tileset).setDepth(DEPTH[name]);
    }
    layers.solid.setCollisionByProperty({ solid: true });
    createEdges(map, tileset, layers).setDepth(DEPTH.edges);
    return layers;
  }

  update(_time, delta) {
    if (!this.ready) return;
    this.player.control(this.controls, delta);
    for (const system of this.systems) system.update?.(delta / 1000);
  }

  afterPhysics(_time, delta) {
    this.player.afterPhysics();
    for (const system of this.systems) system.afterPhysics?.();
    this.rig.update(delta);
    for (const system of this.systems) system.afterCamera?.();
    this.lighting.afterCamera();
  }
}

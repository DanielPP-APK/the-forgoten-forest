import Phaser from 'phaser';

/** The one channel systems use to talk to each other. Names look like "zone:entered". */
export const EventBus = new Phaser.Events.EventEmitter();

/** Subscribe for as long as a scene runs, so restarted scenes never leave old listeners behind. */
export function listen(scene, event, handler) {
  EventBus.on(event, handler);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => EventBus.off(event, handler));
}

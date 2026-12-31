import Phaser from 'phaser';
import { initialSize, installScaling } from './core/Scaling.js';
import { initAudio } from './core/audio.js';
import { initMusic } from './core/music.js';
import { showMessage } from './core/message.js';
import { BootScene } from './scenes/BootScene.js';
import { HudScene } from './scenes/HudScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { ZoneScene } from './scenes/ZoneScene.js';

const { width, height } = initialSize();

try {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width,
    height,
    backgroundColor: '#0b0d12',
    pixelArt: true,
    roundPixels: true,
    banner: false,
    scale: { mode: Phaser.Scale.NONE },
    // Below 20 FPS the game slows down. Longer steps would let a runner pass through walls.
    fps: { min: 20 },
    physics: {
      default: 'arcade',
      // Step with the display, so movement is also smooth on 75, 120 and 144 Hz screens.
      arcade: { gravity: { x: 0, y: 0 }, fixedStep: false }
    },
    // Later scenes draw on top of earlier ones.
    scene: [BootScene, TitleScene, ZoneScene, HudScene, MenuScene]
  });
  game.events.once(Phaser.Core.Events.READY, () => {
    installScaling(game);
    initAudio(game);
    initMusic();
  });
  if (import.meta.env.DEV) {
    window.game = game; // for debugging in the browser console
    import('./core/debug.js');
  }
} catch (error) {
  console.error(error);
  showMessage('The game could not start. Please use a current desktop browser.');
}

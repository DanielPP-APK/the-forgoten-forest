import { EventBus } from './EventBus.js';
import { settings } from './settings.js';

/** The sound graph: effects and music each have a volume, and both go through the master volume. */
export const audio = { context: null, noise: null, effects: null, music: null };

/** Use Phaser's audio context, which already waits for the first click or key press. */
export function initAudio(game) {
  const context = game.sound.context ?? null;
  if (!context) return;
  audio.context = context;
  audio.noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = audio.noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const limit = context.createDynamicsCompressor(); // many sounds at once must not crackle
  limit.connect(context.destination);
  const bus = (to) => {
    const gain = context.createGain();
    gain.connect(to);
    return gain;
  };
  const master = bus(limit);
  audio.effects = bus(master);
  audio.music = bus(master);
  const apply = () => {
    // Squared, because ears hear loudness that way.
    for (const [node, name] of [[master, 'master'], [audio.effects, 'effects'], [audio.music, 'music']]) {
      node.gain.setTargetAtTime(settings[name] ** 2, context.currentTime, 0.03);
    }
  };
  for (const [node, name] of [[master, 'master'], [audio.effects, 'effects'], [audio.music, 'music']]) node.gain.value = settings[name] ** 2;
  EventBus.on('settings:changed', apply);
}

export const isAudible = () => audio.context?.state === 'running';

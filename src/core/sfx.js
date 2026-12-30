import data from '../data/sounds.json';

// Placeholder sounds made in code from sounds.json. Real files replace them in stage 9.
const MIN_GAP = 0.05; // seconds before the same sound may play again
const lastPlayed = {};
let context = null;
let noise = null;

/** Use Phaser's audio context, which already waits for the first click or key press. */
export function initSound(game) {
  context = game.sound.context ?? null;
  if (!context) return;
  noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
}

export function playSound(name) {
  const sound = data.sounds[name];
  if (!sound || context?.state !== 'running') return;
  const now = context.currentTime;
  if (now - (lastPlayed[name] ?? -1) < MIN_GAP) return;
  lastPlayed[name] = now;

  const end = now + sound.ms / 1000;
  const gain = context.createGain();
  gain.gain.setValueAtTime(sound.gain * data.volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  gain.connect(context.destination);

  let source;
  let pitch;
  if (sound.wave === 'noise') {
    source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    pitch = filter.frequency;
    source.connect(filter).connect(gain);
  } else {
    source = context.createOscillator();
    source.type = sound.wave;
    pitch = source.frequency;
    source.connect(gain);
  }
  pitch.setValueAtTime(sound.from, now);
  pitch.exponentialRampToValueAtTime(sound.to, end);
  source.start(now);
  source.stop(end);
  source.onended = () => gain.disconnect();
}

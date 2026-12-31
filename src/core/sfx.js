import data from '../data/sounds.json';
import { audio, isAudible } from './audio.js';

const MIN_GAP = 0.05; // seconds before the same sound may play again
const lastPlayed = {};

/** Every sound is made in code from sounds.json: one tone or noise, or several `parts`, each `at` its own moment. */
export function playSound(name, level = 1) {
  const sound = data.sounds[name];
  if (!sound || !isAudible()) return;
  const now = audio.context.currentTime;
  if (now - (lastPlayed[name] ?? -1) < MIN_GAP) return;
  lastPlayed[name] = now;
  // A slightly different pitch each time keeps repeated sounds from tiring the ear.
  const pitch = 1 + (Math.random() * 2 - 1) * (sound.vary ?? 0.04);
  for (const part of sound.parts ?? [sound]) playPart(part, now + (part.at ?? 0) / 1000, pitch, level * data.volume);
}

function playPart({ wave, from, to, ms, gain, attack = 3, width = 1 }, start, pitch, level) {
  const { context, noise, effects } = audio;
  const end = start + ms / 1000;
  const loudness = context.createGain();
  loudness.gain.setValueAtTime(0.0001, start);
  loudness.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * level), start + Math.min(attack, ms / 2) / 1000);
  loudness.gain.exponentialRampToValueAtTime(0.0001, end);
  loudness.connect(effects);

  let source;
  let tone;
  if (wave === 'noise') {
    source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = width;
    tone = filter.frequency;
    source.connect(filter).connect(loudness);
  } else {
    source = context.createOscillator();
    source.type = wave;
    tone = source.frequency;
    source.connect(loudness);
  }
  tone.setValueAtTime(from * pitch, start);
  tone.exponentialRampToValueAtTime(to * pitch, end);
  if (wave === 'noise') source.start(start, Math.random());
  else source.start(start);
  source.stop(end);
  source.onended = () => loudness.disconnect();
}

/** Sounds that go on: rain, wind, fire. Level 0 fades one out. */
const loops = new Map();

export function setLoop(name, level) {
  const running = loops.get(name);
  if (!isAudible() || (!running && level <= 0)) return;
  const { context, noise, effects } = audio;
  const now = context.currentTime;
  if (level <= 0) {
    running.gain.gain.setTargetAtTime(0, now, 0.6);
    running.sources.forEach((source) => source.stop(now + 4));
    running.sources[0].onended = () => running.gain.disconnect();
    loops.delete(name);
    return;
  }
  const loop = running ?? startLoop(data.loops[name], context, noise, effects);
  loops.set(name, loop);
  loop.gain.gain.setTargetAtTime(data.loops[name].gain * level * data.volume, now, 0.6);
}

function startLoop({ from, width, wobble }, context, noise, effects) {
  const source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = from;
  filter.Q.value = width;
  const gain = context.createGain();
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(effects);
  const sources = [source];
  if (wobble) {
    // Gusts: the pitch of the noise rises and falls slowly.
    const slow = context.createOscillator();
    slow.frequency.value = wobble.speed;
    const depth = context.createGain();
    depth.gain.value = wobble.depth;
    slow.connect(depth).connect(filter.frequency);
    sources.push(slow);
  }
  sources.forEach((one) => one.start());
  return { sources, gain };
}

export function stopLoops() {
  for (const name of [...loops.keys()]) setLoop(name, 0);
}

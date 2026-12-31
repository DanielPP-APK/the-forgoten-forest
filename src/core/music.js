import data from '../data/music.json';
import { audio, isAudible } from './audio.js';
import { scoreOf } from './musicRules.js';

const AHEAD = 0.7; // seconds of notes planned in advance, so a slow frame is never heard
const TICK_MS = 150;
const scores = {};
let wanted = null;
let playing = null; // { name, out, score, start, next }
let echo = null;

/** Change to a track of music.json, or to silence with null. The old one fades out under it. */
export function playMusic(name) {
  wanted = name;
}

/** The name of the track that can be heard, for debug.music(). */
export const nowPlaying = () => playing?.name ?? null;

/** The music lives outside of all scenes, so it goes on while zones load. */
export function initMusic() {
  if (!audio.context) return;
  echo = createEcho(audio.context);
  setInterval(tick, TICK_MS);
}

function createEcho(context) {
  const { seconds, feedback, tone, level } = data.echo;
  const input = context.createGain();
  const delay = context.createDelay(1);
  delay.delayTime.value = seconds;
  const back = context.createGain();
  back.gain.value = feedback;
  const soft = context.createBiquadFilter();
  soft.frequency.value = tone;
  const out = context.createGain();
  out.gain.value = level;
  input.connect(delay).connect(soft).connect(out).connect(audio.music);
  soft.connect(back).connect(delay);
  return input;
}

function tick() {
  if (!isAudible()) return;
  if (playing?.name !== (wanted ?? undefined)) change();
  if (!playing) return;
  const { notes, seconds } = playing.score;
  const until = audio.context.currentTime + AHEAD;
  while (true) {
    if (playing.next >= notes.length) {
      if (playing.start + seconds > until) return;
      playing.start += seconds;
      playing.next = 0;
    }
    const note = notes[playing.next];
    const at = playing.start + note.at;
    if (at > until) return;
    playing.next += 1;
    if (at >= audio.context.currentTime) play(note, at); // after a long pause, skip what was missed
  }
}

function change() {
  const { context, music } = audio;
  const now = context.currentTime;
  if (playing) {
    const { out, send } = playing;
    for (const node of [out, send]) node.gain.setTargetAtTime(0, now, data.fadeSeconds / 3);
    setTimeout(() => [out, send].forEach((node) => node.disconnect()), data.fadeSeconds * 2000);
  }
  const before = playing;
  playing = null;
  if (!wanted) return;
  const track = data.tracks[wanted];
  const [out, send] = [context.createGain(), context.createGain()];
  out.gain.value = track.gain;
  send.gain.value = track.gain;
  out.connect(music);
  send.connect(echo);
  scores[wanted] ??= scoreOf(track);
  playing = { name: wanted, out, send, score: scores[wanted], start: now + (before && !track.sudden ? data.fadeSeconds : 0.2), next: 0 };
}

function play({ pitch, length, instrument, gain }, at) {
  const { context, noise } = audio;
  const { waves = [], hiss, attack, decay, release = 0.1, filter, drop, echo: wet = 0, gain: own } = data.instruments[instrument];
  const loudness = context.createGain();
  const top = gain * own;
  const end = decay ? at + decay : at + Math.max(length, attack) + release;
  loudness.gain.setValueAtTime(0.0001, at);
  loudness.gain.linearRampToValueAtTime(top, at + attack);
  if (!decay) loudness.gain.setValueAtTime(top, at + Math.max(length, attack));
  loudness.gain.exponentialRampToValueAtTime(0.0001, end);
  loudness.connect(playing.out);
  if (wet) {
    const part = context.createGain();
    part.gain.value = wet;
    loudness.connect(part).connect(playing.send);
  }
  let into = loudness;
  if (filter) {
    into = context.createBiquadFilter();
    into.type = hiss ? 'bandpass' : 'lowpass';
    into.frequency.value = filter;
    into.connect(loudness);
  }
  const sources = waves.map(([type, ratio, level]) => {
    const source = context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(pitch * ratio, at);
    if (drop) source.frequency.exponentialRampToValueAtTime(pitch * ratio * drop, at + 0.12);
    const part = context.createGain();
    part.gain.value = level;
    source.connect(part).connect(into);
    return source;
  });
  if (hiss) {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.connect(into);
    sources.push(source);
  }
  for (const source of sources) {
    source.start(at);
    source.stop(end);
  }
  sources[0].onended = () => loudness.disconnect();
}

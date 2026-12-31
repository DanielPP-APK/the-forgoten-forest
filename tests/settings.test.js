import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { pitchOf, readBar, scoreOf } from '../src/core/musicRules.js';
import { cleanSettings, keyName, rebind, withKeys } from '../src/core/settingsRules.js';

const json = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [settings, { bindings }, music, sounds, { zones }] = ['settings', 'controls', 'music', 'sounds', 'zones'].map(json);
const changeable = Object.keys(settings.controls);
const clean = (raw) => cleanSettings(raw, settings.defaults, bindings, changeable);
const change = (keys, action, key) => rebind(bindings, keys, action, key, changeable);

test('settings survive missing, damaged and edited storage', () => {
  for (const raw of [null, undefined, 5, 'text', [], { keys: null }, { master: 'loud', shake: 1, keys: { up: 'F5', nothing: 'T' } }]) assert.deepEqual(clean(raw), settings.defaults);
  assert.deepEqual([clean({ master: 7 }).master, clean({ music: -1 }).music, clean({ fps: true }).fps], [1, 0, true]);
  assert.deepEqual(clean({ keys: { dodge: 'T' } }).keys, { dodge: 'T' });
  assert.deepEqual(clean({ keys: { dodge: 'E' } }).keys, {}, 'two actions on one key');
});

test('every action that is not fixed can be changed', () => {
  assert.deepEqual(Object.keys(bindings).filter((action) => !changeable.includes(action)).sort(), ['cancel', 'confirm']);
  assert.ok(Object.values(settings.controls).every((name) => name.length <= 14));
});

test('a used key is swapped, so nothing is ever left without one', () => {
  assert.deepEqual(change({}, 'dodge', 'T'), { keys: { dodge: 'T' }, swapped: null });
  const { keys, swapped } = change({}, 'interact', 'F');
  assert.deepEqual([keys, swapped], [{ interact: 'F', cast: 'E' }, 'cast']);
  assert.deepEqual(change(keys, 'interact', 'E'), { keys: {}, swapped: 'cast' }, 'and back again');
  for (const key of ['ESC', 'ENTER', 'UP', 'F5', 'CTRL', 'TAB', undefined]) assert.equal(change({}, 'dodge', key), null, key);
  assert.equal(change({}, 'cancel', 'T'), null);
  assert.deepEqual(withKeys(bindings, { up: 'I' }).up, ['I', 'UP'], 'the arrow keys stay');
  let some = {};
  const pool = ['T', 'E', 'W', 'SPACE', 'ONE', 'Z', 'Q', 'SHIFT'];
  for (let i = 0; i < 200; i++) {
    some = change(some, changeable[(i * 7) % changeable.length], pool[(i * 3) % pool.length]).keys;
    const all = Object.values(withKeys(bindings, some)).flat();
    assert.equal(new Set(all).size, all.length);
  }
  assert.deepEqual(['ONE', 'SPACE', 'E', 'NUMPAD_FIVE'].map(keyName), ['1', 'Space', 'E', 'Num 5']);
});

test('notes and bars are read correctly', () => {
  assert.equal(pitchOf('A4'), 440);
  assert.equal(Math.round(pitchOf('C4') * 100) / 100, 261.63);
  assert.equal(pitchOf('C#4'), pitchOf('Db4'));
  assert.throws(() => pitchOf('H2'));
  assert.deepEqual(readBar('A4:2 - 1+2:0.5', ['A3', 'A5']), [{ beat: 0, beats: 2, pitches: [440] }, { beat: 2, beats: 1, pitches: [] }, { beat: 3, beats: 0.5, pitches: [220, 880] }]);
});

test('every bar of every track is full, and every voice has an instrument', () => {
  assert.equal(Object.keys(music.tracks).length, 6);
  for (const [name, track] of Object.entries(music.tracks)) {
    for (const { instrument, bars, pattern } of track.voices) {
      assert.ok(music.instruments[instrument], instrument);
      if (bars) assert.equal(bars.length, track.chords.length, name);
      track.chords.forEach((chord, i) => {
        const beats = readBar(bars?.[i] ?? pattern, chord.split(' ')).reduce((sum, note) => sum + note.beats, 0);
        assert.equal(beats, track.beats, `${name}, ${instrument}, bar ${i + 1}`);
      });
    }
    const { notes, seconds } = scoreOf(track);
    assert.ok(notes.every(({ at, pitch, length }, i) => at >= (notes[i - 1]?.at ?? 0) && at < seconds && length > 0 && pitch > 25 && pitch < 2200), name);
    assert.ok(seconds > 20 && seconds < 150, `${name}: ${seconds}`);
    // Weak computers: never more than this many notes in half a second.
    for (const { at } of notes) assert.ok(notes.filter((note) => note.at >= at && note.at < at + 0.5).length <= 14, name);
  }
});

test('zones and code only use sounds and music that exist', () => {
  for (const [id, { music: track, ambience }] of Object.entries(zones)) {
    assert.ok(music.tracks[track], id);
    for (const loop of Object.keys(ambience.loops)) assert.ok(sounds.loops[loop], id);
    for (const call of [...(ambience.day ?? []), ...(ambience.night ?? [])]) assert.ok(sounds.sounds[call] && ambience.every, id);
  }
  for (const step of Object.keys(sounds.steps.tiles)) assert.ok(sounds.sounds[step], step);
  const files = fs.readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((file) => file.endsWith('.js'));
  for (const file of files) {
    const text = fs.readFileSync(new URL(`../src/${file.replaceAll('\\', '/')}`, import.meta.url), 'utf8');
    for (const [, name] of text.matchAll(/playSound\('(\w+)'/g)) assert.ok(sounds.sounds[name], `${file}: ${name}`);
    for (const [, name] of text.matchAll(/playMusic\('(\w+)'/g)) assert.ok(music.tracks[name], `${file}: ${name}`);
  }
  for (const [name, sound] of Object.entries(sounds.sounds)) {
    for (const { from, to, ms, gain } of sound.parts ?? [sound]) assert.ok(from > 0 && to > 0 && ms > 0 && gain > 0 && gain <= 1, name);
  }
});

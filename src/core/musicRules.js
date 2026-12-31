// Turns the tracks of music.json into a list of notes. Pure, so tests can check every bar.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "A4" is 440 Hz. "C#4" and "Bb3" work too. */
export function pitchOf(name) {
  const [, letter, sign, octave] = name.match(/^([A-G])([#b]?)(\d)$/) ?? [];
  if (!letter) throw new Error(`"${name}" is not a note`);
  const step = STEPS[letter] + { '#': 1, b: -1, '': 0 }[sign] + (Number(octave) + 1) * 12;
  return 440 * 2 ** ((step - 69) / 12);
}

/**
 * One bar: "A4:2 C5 -:0.5 1+3:0.5". A number after the colon is the length in beats, 1 if left out.
 * "-" is a rest, "+" plays notes together, and a plain number is a note of the chord, counted from the lowest.
 */
export function readBar(text, chord = []) {
  let beat = 0;
  return text.split(' ').map((token) => {
    const [names, length = '1'] = token.split(':');
    const beats = Number(length);
    const pitches = names === '-' ? [] : names.split('+').map((name) => pitchOf(/^\d$/.test(name) ? chord[name - 1] : name));
    beat += beats;
    return { beat: beat - beats, beats, pitches };
  });
}

/** All notes of a track in the order they are played, and how long one loop lasts. Times are in seconds. */
export function scoreOf({ bpm, beats, chords, rounds = 1, rest = 0, voices }) {
  const second = 60 / bpm;
  const bars = chords.map((chord) => chord.split(' '));
  const notes = [];
  for (let round = 0; round < rounds; round++) {
    for (const { instrument, gain = 1, bars: lines, pattern, rounds: plays } of voices) {
      if (plays && !plays.includes(round)) continue;
      bars.forEach((chord, i) => {
        for (const { beat, beats: length, pitches } of readBar(lines?.[i] ?? pattern, chord)) {
          const at = ((round * bars.length + i) * beats + beat) * second;
          for (const pitch of pitches) notes.push({ at, length: length * second, pitch, instrument, gain });
        }
      });
    }
  }
  return { notes: notes.sort((a, b) => a.at - b.at), seconds: rounds * bars.length * beats * second + rest };
}

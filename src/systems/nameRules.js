// Pure rules for the name of the player, which is null until the end of the story.

export const NAME_LENGTH = 12;

/** What the name becomes when a key is pressed. The game's font has no accents, so they are left out. */
export function typeName(name, key) {
  if (key === 'Backspace') return name.slice(0, -1);
  const letter = key.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!/^[A-Za-z0-9 '-]$/.test(letter) || name.length >= NAME_LENGTH) return name;
  if (/[ '-]$/.test(name || ' ') && !/[A-Za-z0-9]/.test(letter)) return name; // no two marks in a row
  return name + letter;
}

export const isName = (name) => typeof name === 'string' && name.length <= NAME_LENGTH && /^[A-Za-z0-9]/.test(name) && name === name.trim();

/** Fill in {name}. */
export const withName = (text, name) => text.replaceAll('{name}', name ?? 'stranger');

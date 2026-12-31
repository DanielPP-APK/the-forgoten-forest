// Pure rules for the settings. `keys` only holds what differs from controls.json: { action: key }.

/** Keys the player may choose. Ctrl, Alt, Tab and the F keys belong to the browser. */
const ALLOWED = /^([A-Z]|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|ZERO|SPACE|SHIFT|COMMA|PERIOD|NUMPAD_[A-Z]+)$/;

/** The player's key replaces the first one of an action. Others, such as the arrow keys, always stay. */
export const withKeys = (bindings, keys) =>
  Object.fromEntries(Object.entries(bindings).map(([action, [first, ...rest]]) => [action, [keys[action] ?? first, ...rest]]));

/**
 * Give an action another key. Whoever had that key gets the old one, so nothing ever ends up without a key.
 * Returns { keys, swapped } or null if the key can't be used. `changeable` lists the actions that may change.
 */
export function rebind(bindings, keys, action, key, changeable) {
  const now = withKeys(bindings, keys);
  const taken = Object.entries(now).some(([other, [first, ...rest]]) => rest.includes(key) || (first === key && !changeable.includes(other)));
  if (!ALLOWED.test(key) || taken || !changeable.includes(action)) return null;
  const swapped = changeable.find((other) => other !== action && now[other][0] === key) ?? null;
  const next = { ...keys, [action]: key };
  if (swapped) next[swapped] = now[action][0];
  for (const name of Object.keys(next)) if (next[name] === bindings[name][0]) delete next[name];
  return { keys: next, swapped };
}

/** Settings from storage may be old, damaged or edited. Whatever makes no sense becomes the default. */
export function cleanSettings(raw, defaults, bindings, changeable) {
  const clean = structuredClone(defaults);
  for (const [name, value] of Object.entries(defaults)) {
    const found = raw?.[name];
    if (typeof value === 'number' && Number.isFinite(found)) clean[name] = Math.max(0, Math.min(1, found));
    if (typeof value === 'boolean' && typeof found === 'boolean') clean[name] = found;
  }
  const keys = Object.fromEntries(Object.entries(raw?.keys ?? {}).filter(([action, key]) => changeable.includes(action) && ALLOWED.test(key)));
  const all = Object.values(withKeys(bindings, keys)).flat();
  if (new Set(all).size === all.length) clean.keys = keys;
  return clean;
}

const NAMES = {
  ONE: '1', TWO: '2', THREE: '3', FOUR: '4', FIVE: '5', SIX: '6', SEVEN: '7', EIGHT: '8', NINE: '9', ZERO: '0',
  SPACE: 'Space', SHIFT: 'Shift', ENTER: 'Enter', ESC: 'Esc', COMMA: ',', PERIOD: '.',
  UP: 'Up arrow', DOWN: 'Down arrow', LEFT: 'Left arrow', RIGHT: 'Right arrow'
};
export function keyName(key) {
  if (key.startsWith('NUMPAD_')) return `Num ${keyName(key.slice(7))}`;
  return NAMES[key] ?? key;
}

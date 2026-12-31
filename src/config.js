// Technical constants. Gameplay numbers belong in src/data/balance.json.

/** The visible world area flexes around 640x360 so whole-number scaling fits more screens. */
export const VIEW = { minWidth: 560, minHeight: 300, maxWidth: 720, maxHeight: 405 };

/** Draw order, lowest first. */
export const DEPTH = {
  ground: 0,
  detail: 1,
  solid: 2,
  edges: 3,
  objects: 5,
  shadow: 9,
  entities: 10,
  above: 100,
  weather: 150,
  darkness: 200,
  glow: 201,
  marker: 210
};

export const FONT = 'font_main';

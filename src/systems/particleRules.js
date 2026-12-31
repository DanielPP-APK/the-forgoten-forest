const between = ([least, most], random) => least + random() * (most - least);
const pick = (list, random) => list[Math.floor(random() * list.length)];

/** A new small picture of a kind from effects.json, at a place in the world. */
export function makeBit(kind, x, y, random = Math.random) {
  return {
    x, y, age: 0, kind,
    life: between(kind.life, random),
    speedX: between(kind.speedX, random),
    speedY: between(kind.speedY, random),
    turn: random() * Math.PI * 2,
    color: pick(kind.colors, random)
  };
}

/** Where it is after its age, how solid it looks, and which picture it shows. */
export function lookOf({ x, y, age, life, kind, speedX, speedY, turn }) {
  const part = Math.min(1, age / life);
  const { frames, fps, sway } = kind;
  // Without a speed of its own, the pictures run once over the whole life.
  const frame = fps === undefined ? Math.floor(part * frames.length) : fps === 0 ? Math.floor(turn) : Math.floor(age * fps + turn);
  return {
    x: x + speedX * age + Math.sin(age * 2.4 + turn) * sway,
    y: y + speedY * age,
    alpha: Math.min(1, age * 6, (1 - part) * 3),
    frame: frames[fps === undefined ? Math.min(frame, frames.length - 1) : frame % frames.length]
  };
}

// Pure rules for dangerous places on the ground. A hazard is plain data:
//   { kind, x, y, warn, active, damage, ... }
// It is only shown for `warn` seconds, hurts for `active` seconds, and is then over. Kinds:
//   circle   radius
//   line     angle, length, width, starting at x, y
//   cone     angle, arc (radians), radius
//   outside  everything further away than radius, up to `far`. The radius shrinks to `to` in `seconds`
//   shot     a circle that flies along angle with speed, for at most `reach`

const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function insideHazard(hazard, px, py) {
  const dx = px - hazard.x;
  const dy = py - hazard.y;
  const distance = Math.hypot(dx, dy);
  const { kind, radius, angle } = hazard;
  if (kind === 'circle' || kind === 'shot') return distance < radius;
  if (kind === 'outside') return distance > radius && distance < hazard.far;
  if (kind === 'cone') return distance < radius && (distance < 6 || turn(Math.atan2(dy, dx), angle) < hazard.arc / 2);
  const along = dx * Math.cos(angle) + dy * Math.sin(angle);
  const across = dy * Math.cos(angle) - dx * Math.sin(angle);
  return along > -4 && along < hazard.length && Math.abs(across) < hazard.width / 2;
}

/** "warn", "active" or "over". */
export function stageOf({ age, warn = 0, active = Infinity }) {
  if (age < warn) return 'warn';
  return age < warn + active ? 'active' : 'over';
}

/** Let time pass. */
export function advanceHazard(hazard, seconds) {
  hazard.age += seconds;
  if (hazard.kind === 'shot' && hazard.age > (hazard.warn ?? 0)) {
    const step = hazard.speed * seconds;
    hazard.x += Math.cos(hazard.angle) * step;
    hazard.y += Math.sin(hazard.angle) * step;
    hazard.reach -= step;
    if (hazard.reach <= 0) hazard.active = 0;
  }
  if (hazard.kind === 'outside' && hazard.radius > hazard.to && hazard.age > hazard.warn) {
    hazard.radius = Math.max(hazard.to, hazard.radius - ((hazard.start - hazard.to) / hazard.seconds) * seconds);
  }
}

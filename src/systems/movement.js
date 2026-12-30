/** Velocity for a raw direction. Diagonals are no faster than straight lines. */
export function velocityFor(direction, speed) {
  const length = Math.hypot(direction.x, direction.y);
  if (length === 0) return { x: 0, y: 0 };
  return { x: (direction.x / length) * speed, y: (direction.y / length) * speed };
}

/**
 * Which way to face. While moving diagonally the current facing is kept if it
 * still matches, so the sprite doesn't flicker between two directions.
 */
export function facingFor(direction, current) {
  const horizontal = direction.x > 0 ? 'right' : direction.x < 0 ? 'left' : null;
  const vertical = direction.y > 0 ? 'down' : direction.y < 0 ? 'up' : null;
  if (current === horizontal || current === vertical) return current;
  return horizontal ?? vertical ?? current;
}

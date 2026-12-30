import assert from 'node:assert/strict';
import test from 'node:test';
import { facingFor, velocityFor } from '../src/systems/movement.js';

test('diagonal movement is as fast as straight movement', () => {
  const { x, y } = velocityFor({ x: 1, y: -1 }, 70);
  assert.ok(Math.abs(Math.hypot(x, y) - 70) < 1e-9);
  assert.deepEqual(velocityFor({ x: 1, y: 0 }, 70), { x: 70, y: 0 });
});

test('no input means no movement', () => {
  assert.deepEqual(velocityFor({ x: 0, y: 0 }, 70), { x: 0, y: 0 });
});

test('facing follows movement and holds steady on diagonals', () => {
  assert.equal(facingFor({ x: -1, y: 0 }, 'down'), 'left');
  assert.equal(facingFor({ x: 1, y: 1 }, 'down'), 'down');
  assert.equal(facingFor({ x: 1, y: 1 }, 'right'), 'right');
  assert.equal(facingFor({ x: 1, y: -1 }, 'down'), 'right');
  assert.equal(facingFor({ x: 0, y: 0 }, 'up'), 'up');
});

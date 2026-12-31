import assert from 'node:assert/strict';
import test from 'node:test';
import { VIEW } from '../src/config.js';
import { computeView, sharpnessFor } from '../src/core/viewSize.js';

test('fullscreen 1080p shows exactly 640x360 at 3x', () => {
  assert.deepEqual(computeView(1920, 1080, VIEW), { scale: 3, width: 640, height: 360 });
});

test('a small laptop window still gets 2x', () => {
  assert.deepEqual(computeView(1366, 650, VIEW), { scale: 2, width: 683, height: 325 });
});

test('ultrawide screens are capped, and tiny windows never break', () => {
  assert.equal(computeView(3440, 1440, VIEW).width, VIEW.maxWidth);
  assert.deepEqual(computeView(300, 200, VIEW), { scale: 1, width: 300, height: 200 });
  assert.deepEqual(computeView(0, 0, VIEW), { scale: 1, width: 1, height: 1 });
});

test('the canvas is sharper than the world, and the browser enlarges it by a whole number', () => {
  for (let scale = 1; scale <= 8; scale++) assert.equal(scale % sharpnessFor(scale, false), 0);
  assert.equal(sharpnessFor(2, false), 2);
  assert.equal(sharpnessFor(3, false), 3);
  assert.equal(sharpnessFor(6, false), 2); // a 4K screen must not draw every pixel
  assert.equal(sharpnessFor(3, true), 1);
});

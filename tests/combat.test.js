import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createState } from '../src/core/state.js';
import { inSwing, rollDamage } from '../src/systems/combatRules.js';
import { deriveStats, expToNext, gainExp, spendPoint } from '../src/systems/progressionRules.js';

const data = (name) => JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`, import.meta.url)));
const [items, enemies, loot, balance, attributes, sounds, assets] =
  ['items', 'enemies', 'loot', 'balance', 'attributes', 'sounds', 'assets'].map(data);
const middle = () => 0.5; // no spread, no crit

test('enemy, loot, weapon and sound data only mention things that exist', () => {
  for (const [id, enemy] of Object.entries(enemies)) {
    assert.ok(assets.sheets[enemy.sheet] && assets.directional[enemy.sheet], id);
    assert.ok(assets.animations[`${enemy.sheet}_die`], id);
    assert.ok(loot[enemy.loot] && sounds.sounds[enemy.sound], id);
    assert.ok(enemy.windupMs >= 400, `${id} must give time to react`);
    assert.ok(enemy.aimLockMs >= 100 && enemy.aimLockMs < enemy.windupMs, `${id} must be possible to dodge`);
    assert.ok(enemy.detect < enemy.lose, id);
    if (enemy.split) assert.ok(enemies[enemy.split.into] && !enemies[enemy.split.into].split, id);
  }
  for (const { id } of Object.values(loot).flat()) assert.ok(items[id], id);
  for (const { weapon } of Object.values(items)) if (weapon?.ammo) assert.ok(items[weapon.ammo]);
});

test('spawn points in maps name real enemies', () => {
  for (const { map, safe, outside } of Object.values(data('zones').zones)) {
    const { layers } = JSON.parse(fs.readFileSync(new URL(`../public/${map.file}`, import.meta.url)));
    const points = layers.find(({ name }) => name === 'objects').objects.filter(({ type }) => type === 'enemies');
    const lair = layers.at(-1).objects.some(({ type }) => type === 'boss');
    assert.equal(points.length > 0, !safe && !lair);
    for (const { properties } of points) assert.ok(enemies[properties.find(({ name }) => name === 'enemy').value]);
  }
});

test('the damage formula matches the design', () => {
  const roll = (options, random = middle) => rollDamage(options, balance.combat, random).amount;
  assert.equal(roll({ damage: 100 }), 100);
  assert.equal(roll({ damage: 100, armor: 20 }), 71);
  assert.equal(roll({ damage: 100, armor: 80 }), 38);
  assert.equal(roll({ damage: 100, bonus: 0.6 }), 160);
  assert.equal(roll({ damage: 100, critChance: 0.6 }), 100, 'crit chance is capped at 40%');
  assert.equal(roll({ damage: 100, critChance: 1 }, () => 0.3), Math.round(96 * 1.5));
  assert.equal(roll({ damage: 1, armor: 500 }), 1);
});

test('swings hit what is in front and within reach', () => {
  const club = items.club.weapon;
  const from = { x: 0, y: 0 };
  assert.equal(inSwing(from, 0, club, { x: 25, y: 0 }, 6), true);
  assert.equal(inSwing(from, 0, club, { x: 40, y: 0 }, 6), false);
  assert.equal(inSwing(from, 0, club, { x: -20, y: 0 }, 6), false);
  assert.equal(inSwing(from, Math.PI, club, { x: -20, y: 1 }, 6), true, 'works across the angle wrap');
  assert.equal(inSwing(from, 0, items.spear.weapon, { x: 10, y: 25 }, 6), false);
});

test('experience levels up, carries over and stops at the cap', () => {
  const { player } = createState(balance, items, 'forest');
  const rules = balance.progression;
  assert.equal(expToNext(1, rules), 50);
  assert.equal(gainExp(player, 49, rules), 0);
  assert.equal(gainExp(player, 11, rules), 1);
  assert.deepEqual([player.level, player.exp, player.points], [2, 10, 2]);
  gainExp(player, 1e7, rules);
  assert.deepEqual([player.level, player.exp, player.points], [30, 0, 58]);
});

test('attributes give what the character screen promises', () => {
  const { player } = createState(balance, items, 'forest');
  player.points = 40;
  for (let i = 0; i < 31; i++) spendPoint(player, 'vitality', balance.progression);
  for (let i = 0; i < 9; i++) spendPoint(player, 'strength', balance.progression);
  assert.deepEqual([player.attributes.vitality, player.attributes.strength, player.points], [30, 9, 1]);
  const stats = deriveStats(player, balance, attributes, items);
  assert.equal(stats.max.health, 250);
  assert.equal(stats.max.stamina, 100);
  assert.ok(Math.abs(stats.melee - 0.18) < 1e-9 && stats.crit === 0.05);
});

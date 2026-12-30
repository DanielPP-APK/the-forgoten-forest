import { Canvas } from './canvas.mjs';

// One row per villager, in the order of npcs.json: two idle frames of 16x24.
const LOOKS = [
  { cloth: 'water_light', shade: 'water', hair: 'wood', hat: 'sand' }, // Wren, ferry hand
  { cloth: 'violet', shade: 'plum', hair: 'fog', long: true, staff: true }, // Maren, elder
  { cloth: 'rust', shade: 'blood_dark', hair: 'ink', apron: 'bark', beard: 'ink' }, // Hale, smith
  { cloth: 'gold', shade: 'sand', hair: 'rust', hat: 'blood' }, // Pell, trader
  { cloth: 'bone', shade: 'fog', hair: 'bark', long: true, apron: 'moss' }, // Odile, healer
  { cloth: 'moss', shade: 'forest', hair: 'wood_light', beard: 'wood_light', hat: 'forest_dark' } // Bram, hunter
];

function drawPerson(cell, { cloth, shade, hair, hat, apron, beard, long, staff }, bob) {
  const y = bob;
  cell.rect(5, 19, 2, 4, 'bark');
  cell.rect(9, 19, 2, 4, 'bark_dark');
  cell.rect(4, 11 + y, 8, 9 - y, cloth);
  cell.rect(3, 12 + y, 1, 6, cloth);
  cell.rect(12, 12 + y, 1, 6, shade);
  cell.rect(10, 11 + y, 2, 9 - y, shade);
  cell.rect(3, 18 + y, 1, 1, 'skin');
  cell.rect(12, 18 + y, 1, 1, 'skin_dark');
  if (apron) cell.rect(5, 13 + y, 5, 7 - y, apron);
  if (!apron) cell.rect(4, 16 + y, 8, 1, 'bark');
  // Head
  cell.rect(5, 4 + y, 6, 7, 'skin');
  cell.rect(10, 5 + y, 1, 6, 'skin_dark');
  cell.rect(4, 3 + y, 8, 2, hair);
  cell.rect(4, 5 + y, 1, long ? 8 : 3, hair);
  cell.rect(11, 5 + y, 1, long ? 8 : 3, hair);
  cell.set(6, 7 + y, 'ink');
  cell.set(9, 7 + y, 'ink');
  if (beard) {
    cell.rect(5, 9 + y, 6, 3, beard);
    cell.rect(7, 9 + y, 2, 1, 'skin_dark');
  }
  if (hat) {
    cell.rect(5, 1 + y, 6, 2, hat);
    cell.rect(3, 3 + y, 10, 1, hat);
  }
  if (staff) {
    cell.rect(14, 5, 1, 18, 'wood_light');
    cell.rect(13, 3, 3, 3, 'ice');
  }
}

export function drawNpcs() {
  const sheet = new Canvas(2 * 16, LOOKS.length * 24);
  LOOKS.forEach((look, row) => {
    for (let i = 0; i < 2; i++) drawPerson(sheet.cell(i * 16, row * 24, 16, 24), look, i);
  });
  return sheet;
}

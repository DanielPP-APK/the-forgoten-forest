/** Draw a picture written as text. `key` names the color of each letter; a dot is transparent. */
export function stamp(cell, x, y, rows, key) {
  rows.forEach((row, j) => {
    if (row.length !== rows[0].length) throw new Error(`Row ${j} is ${row.length} wide and not ${rows[0].length}: "${row}"`);
    [...row].forEach((letter, i) => {
      if (letter === '.') return;
      if (!key[letter]) throw new Error(`No color for "${letter}"`);
      cell.set(x + i, y + j, key[letter]);
    });
  });
}

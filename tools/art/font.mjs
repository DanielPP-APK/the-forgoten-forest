import { Canvas } from './canvas.mjs';

// ASCII 32 to 126. Each character is one row of 5 pixels in base 32 (0-9, A-V), top to
// bottom: 7 rows, plus up to 2 more for tails that hang below the line.
const GLYPHS = `
0000000 4444404 AA00000 AAVAVAA 4FKE5U4 OP248J3 CIK8LID 4400000 2488842 8422248
04LEL40 044V440 000000C48 000V000 00000CC 11248GG EHJLPHE 4C4444E EH1248V U11E11U
26AIV22 VGU11HE 68GUHHE V124444 EHHEHHE EHHF12C 0CC0CC0 0CC0C48 248G842 00V0V00
8421248 EH12404 EHNLNGE EHHVHHH UHHUHHU EHGGGHE UHHHHHU VGGUGGV VGGUGGG EHGNHHE
HHHVHHH E44444E 72222IC HIKOKIH GGGGGGV HRLLHHH HHPLJHH EHHHHHE UHHUGGG EHHHLID
UHHUKIH FGGE11U V444444 HHHHHHE HHHHHA4 HHHLLRH HHA4AHH HHA4444 V1248GV E88888E
GG84211 E22222E 4AH0000 000000V 8400000 00E1FHF GGUHHHU 00EGGHE 11FHHHF 00EHVGE
68S8888 00FHHHF1E GGUHHHH 40C444E 2062222IC GGIKOKI C44444E 00QLLLL 00UHHHH 00EHHHE
00UHHHUGG 00FHHHF11 00MPGGG 00FGE1U 88S8886 00HHHHF 00HHHA4 00HHLLA 00HA4AH 00HHHHF1E
00V248V 6448446 4444444 C44244C 008L200`
  .trim()
  .split(/\s+/);

export function drawFont() {
  if (GLYPHS.length !== 95) throw new Error(`Expected 95 characters, found ${GLYPHS.length}`);
  const sheet = new Canvas(16 * 6, 6 * 10);
  GLYPHS.forEach((rows, index) => {
    const cell = sheet.cell((index % 16) * 6, Math.floor(index / 16) * 10, 6, 10);
    const lit = [];
    [...rows].forEach((digit, y) => {
      const bits = parseInt(digit, 32);
      for (let x = 0; x < 5; x++) if (bits & (16 >> x)) lit.push([x, y]);
    });
    // A dark shadow keeps text readable over any background, whatever its tint.
    for (const [x, y] of lit) cell.set(x + 1, y + 1, 'black');
    for (const [x, y] of lit) cell.set(x, y, 'white');
  });
  return sheet;
}

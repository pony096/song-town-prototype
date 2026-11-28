// The supplied font omits the final loca entry required by OpenType:
// https://learn.microsoft.com/en-us/typography/opentype/spec/loca
// Retain every outline, metric and name record; rebuild only the sfnt wrapper.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const input = path.resolve(process.argv[2] || path.join(__dirname, '../assets/fonts/qingniao-fangsong.ttf'));
const output = path.resolve(process.argv[3] || input);
const font = fs.readFileSync(input);
const align = length => (length + 3) & ~3;
const tables = Array.from({length:font.readUInt16BE(4)}, (_, i) => {
  const at = 12 + i * 16;
  const offset = font.readUInt32BE(at + 8), length = font.readUInt32BE(at + 12);
  return {tag:font.toString('ascii', at, at + 4), data:Buffer.from(font.subarray(offset, offset + length))};
});
const table = tag => tables.find(item => item.tag === tag);
assert.equal(table('head').data.readInt16BE(50), 1, 'Expected long loca offsets');
const expected = (table('maxp').data.readUInt16BE(4) + 1) * 4;
if (table('loca').data.length === expected) {
  if (output !== input) fs.writeFileSync(output, font);
  console.log('Fangsong glyph index already valid.');
  process.exit(0);
}
assert.equal(table('loca').data.length, expected - 4, 'Repair only the known missing terminal entry');
const glyphBytes = table('glyf').data;
assert.equal(table('loca').data.readUInt32BE(expected - 8), glyphBytes.length);
const end = Buffer.alloc(4); end.writeUInt32BE(glyphBytes.length);
table('loca').data = Buffer.concat([table('loca').data, end]);
table('head').data.writeUInt32BE(0, 8);
function checksum(data) {
  const padded = Buffer.alloc(align(data.length)); data.copy(padded);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
}
let offset = 12 + tables.length * 16;
for (const item of tables) { item.offset = offset; offset += align(item.data.length); }
const repaired = Buffer.alloc(offset);
font.copy(repaired, 0, 0, 12);
tables.forEach((item, i) => {
  const at = 12 + i * 16;
  repaired.write(item.tag, at, 4, 'ascii');
  repaired.writeUInt32BE(checksum(item.data), at + 4);
  repaired.writeUInt32BE(item.offset, at + 8);
  repaired.writeUInt32BE(item.data.length, at + 12);
  item.data.copy(repaired, item.offset);
});
const adjustment = (0xB1B0AFBA - checksum(repaired)) >>> 0;
repaired.writeUInt32BE(adjustment, table('head').offset + 8);
assert.equal(checksum(repaired), 0xB1B0AFBA);
assert.ok(repaired.subarray(table('glyf').offset, table('glyf').offset + glyphBytes.length).equals(glyphBytes));
fs.writeFileSync(output, repaired);
console.log('Repaired the missing terminal glyph offset; all glyph outlines preserved.');

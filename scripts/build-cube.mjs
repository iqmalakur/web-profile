import { existsSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import Cube from "cubejs";
import { byteLength, moves, pruning } from "../src/lib/scenes/desk/cube/tables.js";

const output = new URL("../src/lib/scenes/desk/cube/kociemba.bin", import.meta.url);
if (process.argv.includes("--if-missing") && existsSync(output)) process.exit(0);

console.time("Precomputing Kociemba tables");
Cube.initSolver();
const binary = new ArrayBuffer(byteLength);
let offset = 0;
for (const [name, rows, cols, Type] of moves) {
  const table = Cube.moveTables[name];
  assert.equal(table.length, rows, name);
  const data = new Type(binary, offset, rows * cols);
  for (const [i, row] of table.entries()) {
    assert.equal(row.length, cols, name);
    data.set(row, i * cols);
    for (const [j, value] of row.entries()) {
      assert.equal(data[i * cols + j], value, name);
    }
  }
  offset += data.byteLength;
}
for (const [name, words] of Object.entries(pruning)) {
  const table = Cube.pruningTables[name];
  assert.equal(table.length, words, name);
  const data = new Int32Array(binary, offset, words);
  data.set(table);
  offset += data.byteLength;
}
writeFileSync(output, new Uint8Array(binary));
console.timeEnd("Precomputing Kociemba tables");

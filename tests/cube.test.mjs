import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import Cube from "cubejs";
import { parseMoves, toFacelets } from "../src/lib/scenes/desk/cube/facelets.ts";
import { createCube, isSolved, turnCube } from "../src/lib/scenes/desk/cube/model.ts";
import { reverseMoves } from "../src/lib/scenes/desk/cube/solve.ts";
import { loadTables } from "../src/lib/scenes/desk/cube/tables.js";

const faceNames = "URFDLB";
const opening = "R U F2 L' D B2 R' D2 F U' B L2";
const middleTurns = [
  { axis: 0, layer: 0, direction: 1 },
  { axis: 1, layer: 0, direction: -1 },
  { axis: 2, layer: 0, direction: 1 },
];
const manualTurns = parseMoves("F' D2 R");

test("facelets and parsed turns match cubejs notation", () => {
  const reference = new Cube();
  let cube = createCube();
  assert.equal(toFacelets(cube), reference.asString());

  cube = parseMoves(opening).reduce(turnCube, cube);
  reference.move(opening);
  assert.equal(toFacelets(cube), reference.asString(), opening);

  for (const notation of [...faceNames].flatMap((face) => [face, `${face}2`, `${face}'`])) {
    cube = parseMoves(notation).reduce(turnCube, cube);
    reference.move(notation);
    assert.equal(toFacelets(cube), reference.asString(), notation);
  }

  for (const [index, notation] of ["M'", "E'", "S"].entries()) {
    cube = turnCube(cube, middleTurns[index]);
    reference.move(notation);
    const facelets = reference.asString();
    const centers = [...faceNames].map((_, face) => facelets[9 * face + 4]);
    const normalized = [...facelets].map((color) => faceNames[centers.indexOf(color)]).join("");
    assert.equal(toFacelets(cube), normalized, notation);
  }
});

test("precomputed tables solve outer scrambles and states with moved centers", async () => {
  const bytes = await readFile(new URL("../src/lib/scenes/desk/cube/kociemba.bin", import.meta.url));
  loadTables(Cube, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));

  for (const sliceTurns of [[], middleTurns]) {
    const history = [...parseMoves(opening), ...sliceTurns, ...manualTurns];
    const cube = history.reduce(turnCube, createCube());
    assert.equal(isSolved(cube), false);

    const moves = parseMoves(Cube.fromString(toFacelets(cube)).solve());
    assert.ok(moves.length > 0);
    assert.ok(moves.every(({ layer }) => layer !== 0));
    assert.equal(isSolved(moves.reduce(turnCube, cube)), true);
  }
});

test("history reversal restores a cube after outer and middle turns", () => {
  const history = [...parseMoves(opening), ...middleTurns, ...manualTurns];
  const cube = history.reduce(turnCube, createCube());

  assert.equal(isSolved(cube), false);
  assert.deepEqual(reverseMoves(history).reduce(turnCube, cube), createCube());
});

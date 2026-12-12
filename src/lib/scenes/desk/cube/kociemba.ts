import Cube from "cubejs";
import { parseMoves, toFacelets } from "./facelets";
import type { Cubie } from "./model";

export function solve(cubies: Cubie[]) {
  const facelets = toFacelets(cubies);
  const cube = Cube.fromString(facelets);
  return parseMoves(cube.solve());
}

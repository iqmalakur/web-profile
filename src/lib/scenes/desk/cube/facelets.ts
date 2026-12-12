import type { Cubie } from "./model";
import type { Axis, Turn } from "./solve";

type Side = -1 | 1;
type Direction = [axis: Axis, sign: Side];
type Face = [normal: Direction, down: Direction, right: Direction];

const letters = "URFDLB";
// Each face is read top to bottom and left to right when viewed from outside.
const faces: Face[] = [
  [[1, -1], [2, 1], [0, 1]],
  [[0, 1], [1, 1], [2, -1]],
  [[2, 1], [1, 1], [0, 1]],
  [[1, 1], [2, -1], [0, 1]],
  [[0, -1], [1, 1], [2, 1]],
  [[2, -1], [1, 1], [0, -1]],
];

export function toFacelets(cube: readonly Cubie[]): string {
  const stickers = Array<string | undefined>(54).fill(undefined);
  if (cube.length !== 26) throw new Error("Expected 26 cubies");

  for (const { home, position, orientation } of cube) {
    for (const [axis, side] of home.entries()) {
      if (side === 0) continue;
      const normal = orientation[axis].map((coordinate) => coordinate * side);
      const face = faces.findIndex(([[axis, sign], [down], [right]]) =>
        normal[axis] === sign && normal[down] === 0 && normal[right] === 0);
      if (face === -1) throw new Error("Invalid sticker orientation");

      const [[out, sign], [down, rowSign], [right, colSign]] = faces[face];
      const row = 1 + position[down] * rowSign;
      const col = 1 + position[right] * colSign;
      const index = 9 * face + 3 * row + col;
      if (position[out] !== sign || ![0, 1, 2].includes(row) ||
        ![0, 1, 2].includes(col) || stickers[index] !== undefined) {
        throw new Error("Invalid sticker position");
      }
      stickers[index] = `${axis},${side}`;
    }
  }

  // Slice turns move centers. Name each color for the face it currently centers.
  const centers = faces.map((_, face) => stickers[9 * face + 4]);
  const colorCounts = centers.map(() => 0);
  const facelets = stickers.map((color) => {
    const face = centers.indexOf(color);
    if (color === undefined || face === -1) throw new Error("Missing sticker or center");
    colorCounts[face] += 1;
    return letters[face];
  }).join("");
  if (colorCounts.some((count) => count !== 9)) throw new Error("Invalid sticker colors");
  return facelets;
}

export function parseMoves(algorithm: string): Turn[] {
  const moves: Turn[] = [];
  for (const move of algorithm.match(/\S+/g) ?? []) {
    if (!/^[URFDLB]['2]?$/.test(move)) throw new Error(`Invalid cube move: ${move}`);
    const [[axis, layer]] = faces[letters.indexOf(move[0])];
    const direction = move[1] === "'" ? (layer === 1 ? -1 : 1) : layer;
    const turn = { axis, layer, direction } satisfies Turn;
    moves.push(turn);
    if (move[1] === "2") moves.push(turn);
  }
  return moves;
}

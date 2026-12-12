// Binary layout shared by the build script and worker for cubejs 1.3.2.
// Each move table has 18 columns except the two-coordinate merge table.
/** @type {[string, number, number, typeof Uint16Array | typeof Int16Array | typeof Uint32Array][]} */
export const moves = [
  ["twist", 2187, 18, Uint16Array],
  ["flip", 2048, 18, Uint16Array],
  ["FRtoBR", 11880, 18, Uint16Array],
  ["URFtoDLF", 20160, 18, Uint16Array],
  ["URtoDF", 20160, 18, Uint32Array],
  ["URtoUL", 1320, 18, Uint16Array],
  ["UBtoDF", 1320, 18, Uint16Array],
  ["mergeURtoDF", 336, 336, Int16Array],
];

// cubejs packs eight pruning distances into each 32-bit word.
export const pruning = {
  sliceTwist: Math.ceil(495 * 2187 / 8),
  sliceFlip: Math.ceil(495 * 2048 / 8),
  sliceURFtoDLFParity: 24 * 20160 * 2 / 8,
  sliceURtoDFParity: 24 * 20160 * 2 / 8,
};

export const byteLength =
  moves.reduce((sum, [, rows, cols, Type]) => sum + rows * cols * Type.BYTES_PER_ELEMENT, 0) +
  Object.values(pruning).reduce((sum, words) => sum + words * 4, 0);

/**
 * @param {typeof import("cubejs").default} Cube
 * @param {ArrayBuffer} buffer
 */
export function loadTables(Cube, buffer) {
  if (buffer.byteLength !== byteLength) throw new Error("Invalid cubejs table size");

  let offset = 0;
  for (const [name, rows, cols, Type] of moves) {
    const data = new Type(buffer, offset, rows * cols);
    Cube.moveTables[name] = Array.from({ length: rows }, (_, i) =>
      data.subarray(i * cols, (i + 1) * cols));
    offset += data.byteLength;
  }
  for (const [name, words] of Object.entries(pruning)) {
    const data = new Int32Array(buffer, offset, words);
    Cube.pruningTables[name] = data;
    offset += data.byteLength;
  }
}

import type { Turn } from "./solve";

type Vector = [number, number, number];
type Orientation = [Vector, Vector, Vector];

export type Cubie = {
  id: number;
  home: Vector;
  position: Vector;
  orientation: Orientation;
};

export function createCube(): Cubie[] {
  const cube: Cubie[] = [];

  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        if (x === 0 && y === 0 && z === 0) continue;

        const home: Vector = [x, y, z];
        cube.push({
          id: cube.length,
          home,
          position: home,
          orientation: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
        });
      }
    }
  }

  return cube;
}

export function turnCube(cube: Cubie[], turn: Turn) {
  return cube.map((cubie) => {
    if (cubie.position[turn.axis] !== turn.layer) return cubie;

    const [x, y, z] = cubie.orientation;

    return {
      ...cubie,
      position: rotate(cubie.position, turn),
      orientation: [rotate(x, turn), rotate(y, turn), rotate(z, turn)],
    } satisfies Cubie;
  });
}

export function isSolved(cube: Cubie[]): boolean {
  const colors = new Map<string, string>();

  for (const { home, orientation } of cube) {
    for (const [axis, layer] of home.entries()) {
      if (layer === 0) continue;

      const normal = orientation[axis].map((coordinate) => coordinate * layer);
      const face = normal.join(",");
      const color = `${axis},${layer}`;
      const previous = colors.get(face);

      if (previous !== undefined && previous !== color) return false;

      colors.set(face, color);
    }
  }

  return colors.size === 6;
}

function rotate([x, y, z]: Vector, turn: Turn): Vector {
  const sign = turn.direction;

  switch (turn.axis) {
    case 0: return [x, -z * sign, y * sign];
    case 1: return [z * sign, y, -x * sign];
    case 2: return [-y * sign, x * sign, z];
  }
}

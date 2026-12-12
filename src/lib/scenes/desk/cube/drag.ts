import type { Cubie } from "./model";
import type { Axis, Turn } from "./solve";

export function orbit(view: DOMMatrix, dx: number, dy: number) {
  // Apply the drag in screen coordinates, even when the cube is upside down.
  return new DOMMatrix().rotate(-dy, dx, 0).multiply(view);
}

export function swipeTurn(
  view: DOMMatrix,
  cubie: Cubie,
  face: { axis: Axis; layer: number },
  dx: number,
  dy: number,
): Turn {
  // A sticker keeps its original color, but its current normal follows the piece.
  const normal = cubie.orientation[face.axis];
  const outward = normal.findIndex(Boolean);
  const sign = normal[outward] * face.layer;
  const u = ((outward + 1) % 3) as Axis;
  const v = ((outward + 2) % 3) as Axis;

  function alignment(axis: Axis) {
    const { x, y } = view.transformPoint({
      x: Number(axis === 0), y: Number(axis === 1), z: Number(axis === 2),
    });
    return (dx * x + dy * y) / (Math.hypot(x, y) || 1);
  }

  // Pick the closest projected edge and turn about the perpendicular axis.
  const alongU = alignment(u);
  const alongV = alignment(v);
  const useU = Math.abs(alongU) > Math.abs(alongV);
  const axis = useU ? v : u;
  const direction = sign * (useU ? alongU : -alongV) > 0 ? 1 : -1;
  return { axis, layer: cubie.position[axis] as Turn["layer"], direction };
}

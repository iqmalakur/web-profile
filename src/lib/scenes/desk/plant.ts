import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import type { ColorRepresentation } from "three";
import {
  ceramicTexture,
  glazedClay,
  lathe,
  propMesh,
  textureFromPixels,
  tint,
} from "./prop-surfaces";

type Point = readonly [number, number, number];
type Blade = readonly [
  base: Point,
  tip: Point,
  width: number,
  bow: number,
  roll: number,
  color: ColorRepresentation,
];

const soilHeight = 0.88;
const bladeOutline = [0.045, 0.73, 0.96, 1, 0.95, 0.82, 0.65, 0.48, 0.28, 0.12, 0.007];
const bladeNormal = new Vector3(-0.09, 0.67, 0.73);

const crown: Blade[] = [
  [[-0.30, 2.20, 0.03], [-0.88, 2.11, 0.02], 0.24, 0.15, -0.2, 0x73802c],
  [[-0.20, 2.15, 0.19], [-0.47, 1.91, 0.72], 0.24, 0.12, 0.2, 0x677830],
  [[0.24, 2.32, 0.00], [0.47, 2.57, 0.05], 0.16, 0.11, 0.22, 0x89933d],
  [[0.23, 2.31, -0.01], [0.02, 2.63, -0.10], 0.14, 0.10, -0.3, 0x899245],
  [[-0.15, 1.84, -0.07], [-0.53, 2.23, -0.36], 0.19, 0.12, -0.4, 0x596b2d],
  [[0.36, 1.97, 0.00], [0.93, 1.61, 0.27], 0.26, 0.20, 0.28, 0x657634],
  [[0.31, 1.86, -0.20], [0.80, 2.16, -0.25], 0.22, 0.12, -0.4, 0x586a26],
  [[0.14, 1.94, 0.34], [0.29, 1.64, 0.89], 0.28, 0.19, 0.15, 0x597634],
  [[-0.38, 1.72, 0.13], [-0.91, 1.47, 0.35], 0.23, 0.15, -0.3, 0x526b28],
  [[-0.30, 1.74, 0.36], [-0.70, 1.29, 0.68], 0.25, 0.24, 0.1, 0x45612c],
  [[0.20, 1.63, 0.38], [0.21, 1.09, 0.90], 0.28, 0.20, -0.2, 0x6f853b],
  [[0.40, 1.58, 0.09], [0.87, 1.31, 0.41], 0.24, 0.18, 0.3, 0x718137],
  [[-0.16, 1.50, 0.31], [-0.32, 1.11, 0.72], 0.23, 0.16, 0.4, 0x536e2e],
  [[0.19, 1.58, -0.11], [0.53, 1.84, -0.55], 0.23, 0.17, 0.33, 0x527032],
  [[-0.16, 1.46, -0.21], [-0.66, 1.59, -0.51], 0.18, 0.14, -0.4, 0x5d7331],
  [[0.08, 1.40, 0.10], [-0.21, 1.75, 0.27], 0.18, 0.13, 0.34, 0x536d2c],
  [[0.01, 1.70, -0.26], [0.13, 1.98, -0.64], 0.20, 0.13, -0.1, 0x68773b],
  [[-0.28, 1.20, 0.16], [-0.68, 1.00, 0.10], 0.20, 0.12, 0.24, 0x465d2b],
];

const hangingLeaves: Blade[] = [
  [[-0.48, 1.04, 0.46], [-0.94, 0.79, 0.49], 0.20, 0.15, -0.33, 0x698033],
  [[-0.57, 0.76, 0.52], [-0.86, 0.45, 0.72], 0.22, 0.14, 0.2, 0x527233],
  [[-0.56, 0.52, 0.55], [-0.47, 0.29, 0.91], 0.16, 0.14, 0.2, 0x738437],
  [[-0.65, 0.20, 0.73], [-0.31, 0.07, 1.00], 0.19, 0.13, -0.1, 0x6f853b],
];

function leafTexture() {
  return textureFromPixels(128, (x, y) => {
    const side = Math.abs(x * 2 - 1);
    const branch = Math.abs(Math.sin((y - side * 0.24) * Math.PI * 10));
    const veins = Math.pow(1 - branch, 12) * (1 - side * 0.8);
    const midrib = Math.exp(-side * 95);
    const patches = Math.sin(x * 19 + y * 21) * Math.sin(y * 37 - x * 15);
    const grain = Math.sin((x * 71 + y * 109) * Math.PI) * 1.4;
    const value = 223 + veins * 12 + midrib * 24 + patches * 12 + grain;
    return [value + 4, value + 6, value - 15];
  });
}

function makeBlade([root, end, width, bow, roll, shade]: Blade) {
  const base = new Vector3(...root);
  const tip = new Vector3(...end);
  const direction = tip.clone().sub(base).normalize();
  const lateral = direction.clone().cross(bladeNormal).normalize();
  lateral.applyAxisAngle(direction, roll);
  const normal = lateral.clone().cross(direction).normalize();
  const surface = new BufferGeometry();
  const position: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const lengthSegments = 20;
  const widthSegments = 8;
  const point = new Vector3();

  for (let row = 0; row <= lengthSegments; row += 1) {
    const t = row / lengthSegments;
    const profile = t * (bladeOutline.length - 1);
    const index = Math.min(bladeOutline.length - 2, Math.floor(profile));
    const spread = bladeOutline[index] +
      (bladeOutline[index + 1] - bladeOutline[index]) * (profile - index);

    for (let column = 0; column <= widthSegments; column += 1) {
      const u = column / widthSegments;
      const side = u * 2 - 1;
      const rim = Math.abs(side);
      const lobe = Math.sin(t * Math.PI * 5) * 0.028 * side ** 3;
      const fold = spread * width * (-0.25 * rim ** 0.84 + lobe * 4);
      const shoulder = -Math.sin(Math.min(t * 2.9, 1) * Math.PI) * rim * 0.07;
      const sweep = spread * width * (side + lobe);

      point.copy(base).lerp(tip, t);
      point.addScaledVector(lateral, sweep);
      point.addScaledVector(direction, shoulder);
      point.addScaledVector(normal, Math.sin(t * Math.PI) * bow + fold);
      position.push(point.x, point.y, point.z);
      uv.push(u, t);

      if (row < lengthSegments && column < widthSegments) {
        const a = row * (widthSegments + 1) + column;
        const b = a + widthSegments + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }

  surface.setAttribute("position", new Float32BufferAttribute(position, 3));
  surface.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  return tint(surface, shade);
}

function stem(points: readonly Point[], radius: number) {
  const path = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return tint(new TubeGeometry(path, 14, radius, 5, false), 0x78813a);
}

function crownStem([root, , width]: Blade, index: number) {
  const [x, y, z] = root;
  const phase = index * 2.4;
  const height = y - soilHeight;
  return stem([
    [Math.sin(phase) * 0.13, soilHeight - 0.06, Math.cos(phase) * 0.13],
    [x * 0.28, soilHeight + height * 0.48, z * 0.20],
    [x * 0.67, soilHeight + height * 0.87, z * 0.71],
    root,
  ], width * 0.055);
}

function foliage() {
  const leaves = new Group();
  leaves.name = "leaves";
  leaves.position.y = soilHeight;

  const blades = [...crown, ...hangingLeaves].map(makeBlade);
  const stems = [
    ...crown.map(crownStem),
    stem([
      [-0.12, 0.86, 0.21],
      hangingLeaves[0][0],
      hangingLeaves[1][0],
      hangingLeaves[2][0],
      [-0.60, 0.29, 0.58],
      hangingLeaves[3][0],
    ], 0.012),
  ];

  [...blades, ...stems].forEach((geometry) => geometry.translate(0, -soilHeight, 0));
  leaves.add(
    propMesh(blades, new MeshStandardMaterial({
      map: leafTexture(),
      vertexColors: true,
      side: DoubleSide,
      roughness: 0.52,
    })),
    propMesh(stems, new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.64,
    })),
  );

  return leaves;
}

export function createPlant() {
  const plant = new Group();
  const ceramic = ceramicTexture();
  const pot = lathe([
    [0, 0.02], [0.43, 0.02], [0.45, 0.004], [0.479, 0],
    [0.502, 0.012], [0.523, 0.051], [0.533, 0.13], [0.54, 0.18],
    [0.541, 0.19], [0.548, 0.35], [0.564, 0.72], [0.575, 0.956],
    [0.573, 0.982], [0.558, 0.997], [0.541, 1], [0.526, 0.989],
    [0.52, 0.962], [0.509, 0.89], [0.43, 0.78], [0, 0.78],
  ]);
  const soil = lathe([[0, 0.85], [0.50, 0.85], [0.51, 0.87], [0.36, 0.883], [0, 0.892]]);

  plant.add(
    propMesh([glazedClay(pot, 0xd6b59a, 0x815938, 0.18)], new MeshStandardMaterial({
      map: ceramic,
      bumpMap: ceramic,
      bumpScale: 0.023,
      vertexColors: true,
      roughness: 0.68,
    })),
    propMesh([soil], new MeshStandardMaterial({
      color: new Color(0x322317),
      map: ceramic,
      bumpMap: ceramic,
      bumpScale: 0.047,
      roughness: 0.97,
    })),
    foliage(),
  );

  return plant;
}

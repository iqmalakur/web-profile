import {
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  Group,
  MeshStandardMaterial,
  Quaternion,
  RingGeometry,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  ceramicTexture,
  glazedClay,
  lathe,
  propMesh,
  textureFromPixels,
  tint,
} from "./prop-surfaces";

export { createPlant } from "./plant";

function coffeeTexture() {
  return textureFromPixels(128, (u, v) => {
    const x = u * 2 - 1;
    const y = v * 2 - 1;
    const angle = Math.atan2(y, x);
    const radius = Math.hypot(x, y);
    const folds = Math.sin(12 * radius + 1.2 * Math.sin(angle * 3));
    const swirl = Math.sin(angle * 5 - radius * 9 + folds * 0.56);
    const pores = Math.sin(u * 456) * Math.sin(v * 397);
    const rim = Math.exp(-(((radius - 0.91) * 30) ** 2));
    const crema = 8 * folds + 7 * swirl + 3 * pores + 36 * rim;
    return [170 + crema, 99 + crema, 52 + crema * 0.84];
  });
}

function rosetta() {
  const leaves = [
    [-0.114, 0.128, 0.045], [-0.067, 0.154, 0.045],
    [-0.020, 0.146, 0.046], [0.028, 0.126, 0.042],
    [0.071, 0.103, 0.040], [0.108, 0.083, 0.037],
    [0.139, 0.060, 0.035],
  ];
  const shapes = leaves.flatMap(([y, width, height]) => {
    return [-1, 1].map((side) => {
      const petal = new Shape();
      petal.moveTo(0, y - height * 0.3);
      petal.bezierCurveTo(
        side * width * 0.64, y - height * 0.67,
        side * width * 1.16, y + height * 0.48,
        side * width * 0.94, y + height,
      );
      petal.bezierCurveTo(
        side * width * 0.80, y + height * 0.21,
        side * width * 0.37, y + height * 0.29,
        0, y + height * 0.02,
      );
      return petal;
    });
  });
  const center = new Shape();
  center.moveTo(-0.002, -0.169);
  center.bezierCurveTo(-0.013, -0.067, 0.012, 0.068, 0.002, 0.146);
  center.bezierCurveTo(-0.014, 0.066, 0.003, -0.088, -0.002, -0.169);
  shapes.push(center);

  return new ShapeGeometry(shapes, 10)
    .rotateZ(-0.31)
    .rotateX(-Math.PI / 2)
    .translate(0, 0.748, 0);
}

export function createMug() {
  const mug = new Group();
  const ceramic = ceramicTexture();
  const cup = lathe([
    [0, 0.018], [0.26, 0.018], [0.28, 0], [0.308, 0],
    [0.325, 0.015], [0.343, 0.043], [0.35, 0.12], [0.351, 0.132],
    [0.367, 0.43], [0.386, 0.729], [0.389, 0.754], [0.381, 0.774],
    [0.361, 0.78], [0.348, 0.771], [0.343, 0.75], [0.337, 0.72],
    [0.301, 0.19], [0.284, 0.134], [0.229, 0.121], [0, 0.121],
  ]);
  const handlePath = new CatmullRomCurve3([
    new Vector3(0.346, 0.596, 0),
    new Vector3(0.515, 0.614, 0),
    new Vector3(0.608, 0.549, 0),
    new Vector3(0.617, 0.429, 0),
    new Vector3(0.552, 0.315, 0),
    new Vector3(0.401, 0.262, 0),
    new Vector3(0.331, 0.278, 0),
  ]);
  const handle = new TubeGeometry(handlePath, 36, 0.047, 12, false);
  const glaze = 0xe3c6a9;
  const clay = new MeshStandardMaterial({
    map: ceramic,
    bumpMap: ceramic,
    bumpScale: 0.016,
    vertexColors: true,
    roughness: 0.56,
  });
  const coffee = new CircleGeometry(0.347, 56)
    .rotateX(-Math.PI / 2)
    .translate(0, 0.747, 0);
  const crema = propMesh([coffee], new MeshStandardMaterial({
    map: coffeeTexture(),
    roughness: 0.60,
  }));
  const foam = propMesh([rosetta()], new MeshStandardMaterial({
    color: 0xebcc99,
    roughness: 0.68,
  }));
  crema.castShadow = false;
  foam.castShadow = false;

  mug.add(
    propMesh([glazedClay(cup, glaze, 0x775034, 0.12), tint(handle, glaze)], clay),
    crema,
    foam,
  );

  return mug;
}

function strut(start: Vector3, end: Vector3, width: number, depth: number) {
  const axis = end.clone().sub(start);
  const midpoint = start.clone().lerp(end, 0.5);
  const rotation = new Quaternion().setFromUnitVectors(
    new Vector3(0, 1, 0),
    axis.clone().normalize(),
  );

  return new RoundedBoxGeometry(width, axis.length(), depth, 2, 0.009)
    .applyQuaternion(rotation)
    .translate(midpoint.x, midpoint.y, midpoint.z);
}

function easel() {
  const apricot = new MeshStandardMaterial({
    color: 0x744324,
    roughness: 0.62,
  });
  const frontLegs = [-1, 1].map((side) => {
    return strut(
      new Vector3(side * 0.259, 0.023, 0.084),
      new Vector3(side * 0.157, 0.632, -0.098),
      0.066,
      0.075,
    );
  });
  const rearLeg = strut(
    new Vector3(0, 0.028, -0.289),
    new Vector3(0, 0.621, -0.094),
    0.066,
    0.077,
  );
  const support = strut(
    new Vector3(-0.237, 0.153, 0.078),
    new Vector3(0.237, 0.153, 0.078),
    0.041,
    0.119,
  );

  return propMesh([...frontLegs, rearLeg, support], apricot);
}

function targetFace() {
  const frame = lathe([
    [0, -0.072], [0.329, -0.072], [0.357, -0.069],
    [0.375, -0.057], [0.384, -0.037], [0.385, 0.035],
    [0.376, 0.051], [0.364, 0.060], [0.344, 0.064],
    [0.330, 0.058], [0.325, 0.052], [0, 0.052],
  ]);
  const light = new Color(0xd5ad82);
  const dark = new Color(0x8e6043);
  const shade = new Color();
  const turnedWood = tint(frame, (height) => {
    const grain = 0.27 + Math.cos(height * 381) * 0.071;
    return shade.copy(light).lerp(dark, grain);
  }).rotateX(Math.PI / 2);
  const rings = [
    [0, 0.054, 0xf1ba40],
    [0.054, 0.118, 0xe9753a],
    [0.118, 0.177, 0xc94c34],
    [0.177, 0.242, 0x426f86],
    [0.242, 0.311, 0x2b302e],
    [0.311, 0.331, 0x594533],
  ].map(([inside, outside, color]) => {
    const ring = new RingGeometry(inside, outside, 56).translate(0, 0, 0.055);
    return tint(ring, color);
  });
  const face = new Group();
  face.position.set(0, 0.50, 0);
  face.rotation.x = -0.24;
  face.add(
    propMesh([turnedWood], new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.49,
    })),
    propMesh(rings, new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.76,
    })),
  );

  return face;
}

export function createTarget() {
  const target = new Group();
  const stand = easel();
  const face = targetFace();
  stand.geometry.computeBoundingBox();
  const base = stand.geometry.boundingBox!.min.y;
  stand.position.y -= base;
  face.position.y -= base;
  target.add(stand, face);
  return target;
}

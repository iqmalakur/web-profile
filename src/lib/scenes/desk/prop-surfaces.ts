import {
  Color,
  DataTexture,
  Float32BufferAttribute,
  LatheGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { BufferGeometry, ColorRepresentation, Material } from "three";

export function textureFromPixels(
  size: number,
  pixel: (x: number, y: number) => [number, number, number],
) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const [red, green, blue] = pixel(x / size, y / size);
      const offset = (y * size + x) * 4;
      data[offset] = Math.max(0, Math.min(255, red));
      data[offset + 1] = Math.max(0, Math.min(255, green));
      data[offset + 2] = Math.max(0, Math.min(255, blue));
      data[offset + 3] = 255;
    }
  }

  const texture = new DataTexture(data, size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function ceramicTexture() {
  let seed = 1795;
  const sample = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const size = 256;
  const flecks = new Float32Array(size * size);

  for (let index = 0; index < 1250; index += 1) {
    const x = Math.floor(sample() * size);
    const y = Math.floor(sample() * size);
    const shade = 32 + sample() * 102;
    flecks[y * size + x] = shade;
    flecks[y * size + (x + 1) % size] = shade * 0.39;
    flecks[((y + 1) % size) * size + x] = shade * 0.31;
  }

  const texture = textureFromPixels(size, (x, y) => {
    const noise = (sample() - 0.5) * 18;
    const clouds = Math.sin(x * Math.PI * 12 + Math.cos(y * Math.PI * 6));
    const value = 246 + noise + clouds * 3 - flecks[y * size * size + x * size];
    return [value, value, value];
  });
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

export function lathe(profile: readonly (readonly [number, number])[]) {
  const points = profile.map(([radius, height]) => new Vector2(radius, height));
  const segments = 56;
  const geometry = new LatheGeometry(points, segments);
  const uv = geometry.getAttribute("uv");
  const distances = [0];

  for (let index = 1; index < points.length; index += 1) {
    distances.push(
      distances[index - 1] + points[index].distanceTo(points[index - 1]),
    );
  }

  for (let index = 0; index < uv.count; index += 1) {
    uv.setY(
      index,
      distances[index % points.length] / distances[points.length - 1],
    );
  }

  return geometry;
}

export function tint(
  geometry: BufferGeometry,
  colorAtHeight: ColorRepresentation | ((height: number) => Color),
) {
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const solid = new Color();
  const color = typeof colorAtHeight === "function"
    ? colorAtHeight
    : () => solid.set(colorAtHeight);

  for (let index = 0; index < position.count; index += 1) {
    color(position.getY(index)).toArray(colors, index * 3);
  }

  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

export function glazedClay(
  geometry: BufferGeometry,
  glaze: ColorRepresentation,
  clay: ColorRepresentation,
  glazeHeight: number,
) {
  const glazeColor = new Color(glaze);
  const clayColor = new Color(clay);
  const color = new Color();
  return tint(geometry, (height) => {
    const coverage = Math.max(0, Math.min(1, (height - glazeHeight) * 118));
    return color.copy(clayColor).lerp(glazeColor, coverage);
  });
}

export function propMesh(parts: BufferGeometry[], material: Material) {
  const geometry = parts.length === 1 ? parts[0] : mergeGeometries(parts);
  if (parts.length > 1) {
    parts.forEach((part) => part.dispose());
  }

  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

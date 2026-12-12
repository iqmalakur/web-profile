import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type KeyDefinition = readonly [
  code: string,
  legend: string,
  units?: number,
  finish?: "graphite" | "copper",
];

type Key = {
  code: string;
  legend: string;
  x: number;
  z: number;
  width: number;
  finish?: KeyDefinition[3];
};

const pitch = 0.207;
const capWidth = pitch - 0.025;
const capDepth = 0.17;
const capHeight = 0.094;
const capCenter = 0.194;
const legendHeight = capCenter + capHeight / 2 + 0.001;
const keyTravel = 0.035;

function letters(row: string): KeyDefinition[] {
  return Array.from(row, (letter) => [`Key${letter}`, letter]);
}

function modifier(code: string, legend: string, width = 1): KeyDefinition {
  return [code, legend, width, "graphite"];
}

const keyRows: KeyDefinition[][] = [
  [
    ["Escape", "Esc", 1, "copper"],
    ...Array.from({ length: 12 }, (_, index): KeyDefinition => {
      const label = `F${index + 1}`;
      return [label, label, 1, index >= 4 && index < 8 ? "graphite" : undefined];
    }),
    modifier("Delete", "Del"),
  ],
  [
    ["Backquote", "`"],
    ...Array.from("1234567890", (digit): KeyDefinition => [`Digit${digit}`, digit]),
    ["Minus", "−"],
    ["Equal", "="],
    modifier("Backspace", "⌫", 2),
    modifier("Home", "Home"),
  ],
  [
    modifier("Tab", "Tab", 1.5),
    ...letters("QWERTYUIOP"),
    ["BracketLeft", "["],
    ["BracketRight", "]"],
    ["Backslash", "\\", 1.5],
    modifier("PageUp", "PgUp"),
  ],
  [
    modifier("CapsLock", "Caps", 1.75),
    ...letters("ASDFGHJKL"),
    ["Semicolon", ";"],
    ["Quote", "'"],
    modifier("Enter", "↵", 2.25),
    modifier("PageDown", "PgDn"),
  ],
  [
    modifier("ShiftLeft", "Shift", 2.25),
    ...letters("ZXCVBNM"),
    ["Comma", ","],
    ["Period", "."],
    ["Slash", "/"],
    modifier("ShiftRight", "Shift", 1.75),
    modifier("ArrowUp", "↑"),
    modifier("End", "End"),
  ],
  [
    modifier("ControlLeft", "Ctrl", 1.25),
    modifier("MetaLeft", "⌘", 1.25),
    modifier("AltLeft", "Alt", 1.25),
    ["Space", "", 6.25],
    modifier("AltRight", "Alt"),
    modifier("ContextMenu", "Fn"),
    modifier("ControlRight", "Ctrl"),
    modifier("ArrowLeft", "←"),
    modifier("ArrowDown", "↓"),
    modifier("ArrowRight", "→"),
  ],
];

function layoutKeys(): Key[] {
  return keyRows.flatMap((row, rowIndex) => {
    let left = -8 * pitch;

    return row.map(([code, legend, units = 1, finish], columnIndex) => {
      if (rowIndex === 0 && [1, 5, 9, 13].includes(columnIndex)) {
        left += (pitch * 2) / 4;
      }

      const width = units * pitch;
      const key = {
        code,
        legend,
        width: width - 0.025,
        x: left + width / 2,
        z: (rowIndex - 2.5) * 0.201,
        finish,
      };

      left += width;
      return key;
    });
  });
}

function createKeycaps(keys: Key[]) {
  const geometry = new RoundedBoxGeometry(capWidth, capHeight, capDepth, 2, 0.019);
  const positions = geometry.getAttribute("position");

  for (let index = 0; index < positions.count; index++) {
    const taper = 1 - ((positions.getY(index) / capHeight) + 0.5) * 0.12;
    positions.setX(index, positions.getX(index) * taper);
    positions.setZ(index, positions.getZ(index) * taper);
  }

  const mesh = new THREE.InstancedMesh(
    geometry,
    new THREE.MeshStandardMaterial({ roughness: 0.6 }),
    keys.length,
  );
  mesh.name = "keycaps";
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const transform = new THREE.Object3D();
  const color = new THREE.Color();
  const updateKey = (key: Key, index: number, down: boolean) => {
    const finish = key.finish === "graphite" ? 0x393532 : 0xc67a49;
    const restingColor = key.finish ? finish : 0xd3bfa4;
    mesh.setColorAt(index, color.setHex(down ? 0xff782f : restingColor));
    transform.position.set(key.x, capCenter - (down ? keyTravel : 0), key.z);
    transform.scale.set(key.width / capWidth, 1, 1);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
  };

  keys.forEach((key, index) => {
    updateKey(key, index, false);
  });

  return { mesh, updateKey };
}

function createLegends(keys: Key[]) {
  if (typeof document === "undefined") return;

  const canvas = document.createElement("canvas");
  const columns = 16;
  const rows = Math.ceil(keys.length / columns);
  const tileWidth = 64;
  const tileHeight = 40;
  canvas.width = columns * tileWidth;
  canvas.height = rows * tileHeight;

  const context = canvas.getContext("2d");
  if (!context) return;

  context.font = '600 25px "Segoe UI", sans-serif';
  context.textAlign = "center";
  context.textBaseline = "middle";

  const vertices = [];
  const uv = [];
  const indices = [];

  for (const [index, key] of keys.entries()) {
    const column = index % columns;
    const row = Math.floor(index / columns);
    context.fillStyle = key.finish ? "#f0dfcb" : "#3a2c24";
    context.fillText(
      key.legend,
      (column + 0.5) * tileWidth,
      (row + 0.52) * tileHeight,
      tileWidth - 6,
    );

    const x = key.x - key.width * 0.10;
    const z = key.z - 0.016;
    const width = 0.119;
    const depth = 0.064;
    vertices.push(
      x - width / 2, legendHeight, z - depth / 2,
      x - width / 2, legendHeight, z + depth / 2,
      x + width / 2, legendHeight, z + depth / 2,
      x + width / 2, legendHeight, z - depth / 2,
    );
    const left = column / columns;
    const right = (column + 1) / columns;
    const top = 1 - row / rows;
    const bottom = 1 - (row + 1) / rows;
    uv.push(left, top, left, bottom, right, bottom, right, top);
    const vertex = index * 4;
    indices.push(vertex, vertex + 1, vertex + 2, vertex, vertex + 2, vertex + 3);
  }

  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.Float32BufferAttribute(vertices, 3);
  geometry.setAttribute("position", positions.setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.1,
    toneMapped: false,
  }));
  mesh.name = "key legends";

  return { mesh, positions };
}

function createKeyboardCase() {
  const group = new THREE.Group();
  group.name = "Keyboard";

  const caseBody = new THREE.Mesh(
    new RoundedBoxGeometry(3.55, 0.126, 1.36, 4, 0.046),
    new THREE.MeshStandardMaterial({
      color: 0x25201e,
      roughness: 0.54,
      metalness: 0.23,
    }),
  );
  caseBody.position.y = 0.063;
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;

  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(3.51, 0.056, 1.32, 3, 0.019),
    new THREE.MeshStandardMaterial({
      color: 0x322c28,
      roughness: 0.62,
      metalness: 0.20,
    }),
  );
  plate.position.y = 0.115;
  plate.receiveShadow = true;

  group.add(caseBody, plate);
  return group;
}

export function createKeyboard() {
  const keys = layoutKeys();
  const keyIndices = new Map(keys.map(({ code }, index) => [code, index]));
  const pressed = new Set<number>();
  const group = createKeyboardCase();
  const caps = createKeycaps(keys);
  const legends = createLegends(keys);
  group.add(caps.mesh);
  if (legends) group.add(legends.mesh);

  const press = (code: string, down: boolean) => {
    const index = keyIndices.get(code);
    if (index === undefined || pressed.has(index) === down) return;

    if (down) pressed.add(index);
    else pressed.delete(index);

    caps.updateKey(keys[index], index, down);
    caps.mesh.instanceMatrix.needsUpdate = true;
    if (caps.mesh.instanceColor) caps.mesh.instanceColor.needsUpdate = true;

    if (legends) {
      const vertex = index * 4;
      const height = legendHeight - (down ? keyTravel : 0);
      for (let offset = 0; offset < 4; offset++) {
        legends.positions.setY(vertex + offset, height);
      }
      legends.positions.needsUpdate = true;
    }
  };

  return { group, press };
}

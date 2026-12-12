import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type KeyDefinition = readonly [
  code: string,
  legend: string,
  units?: number,
  charcoal?: boolean,
];

type Key = {
  code: string;
  legend: string;
  x: number;
  z: number;
  width: number;
  charcoal: boolean;
};

const pitch = 0.207;
const capGap = 0.018;
const capWidth = pitch - capGap;
const capDepth = 0.183;
const capHeight = 0.094;
const capCenter = 0.186;
const legendHeight = capCenter + capHeight / 2 + 0.001;
const keyTravel = 0.032;

function letters(row: string): KeyDefinition[] {
  return Array.from(row, (letter) => [`Key${letter}`, letter]);
}

const keyRows: KeyDefinition[][] = [
  [
    ["Escape", "Esc", 1, true],
    ...Array.from({ length: 12 }, (_, index): KeyDefinition => {
      const label = `F${index + 1}`;
      return [label, label];
    }),
    ["Delete", "Del"],
  ],
  [
    ["Backquote", "` ~"],
    ...Array.from("1234567890", (digit, index): KeyDefinition => [
      `Digit${digit}`, `${digit} ${"!@#$%^&*()"[index]}`,
    ]),
    ["Minus", "- _"],
    ["Equal", "= +"],
    ["Backspace", "←", 2],
  ],
  [
    ["Tab", "Tab", 1.5],
    ...letters("QWERTYUIOP"),
    ["BracketLeft", "[ {"],
    ["BracketRight", "] }"],
    ["Backslash", "\\ |", 1.5],
  ],
  [
    ["CapsLock", "Caps", 1.75],
    ...letters("ASDFGHJKL"),
    ["Semicolon", "; :"],
    ["Quote", "' \""],
    ["Enter", "Enter", 2.25, true],
  ],
  [
    ["ShiftLeft", "Shift", 2.25],
    ...letters("ZXCVBNM"),
    ["Comma", ", <"],
    ["Period", ". >"],
    ["Slash", "/ ?"],
    ["ShiftRight", "Shift", 1.75],
  ],
  [
    ["ControlLeft", "Ctrl", 1.25],
    ["MetaLeft", "Win", 1.25],
    ["AltLeft", "Alt", 1.25],
    ["Space", "", 6.25, true],
    ["AltRight", "Alt"],
    ["ContextMenu", "Fn"],
    ["ControlRight", "Ctrl"],
  ],
];

const rowCenters = [-0.55, -0.296, -0.09, 0.116, 0.322, 0.528];

function placeKey(
  [code, legend, units = 1, charcoal = false]: KeyDefinition,
  x: number,
  z: number,
): Key {
  return { code, legend, x, z, width: units * pitch - capGap, charcoal };
}

function layoutKeys(): Key[] {
  const keys = keyRows.flatMap((row, rowIndex) => {
    let left = -1.692;

    return row.map((definition, columnIndex) => {
      if (rowIndex === 0 && [1, 5, 9, 13].includes(columnIndex)) {
        left += 0.049;
      }

      const width = (definition[2] ?? 1) * pitch;
      const key = placeKey(definition, left + width / 2, rowCenters[rowIndex]);
      left += width;
      return key;
    });
  });

  const navigation: KeyDefinition[] = [
    ["Insert", "Ins"],
    ["Home", "Home"],
    ["PageUp", "PgUp"],
    ["PageDown", "PgDn"],
    ["End", "End"],
  ];
  const arrows: KeyDefinition[] = [
    ["ArrowLeft", "←"],
    ["ArrowDown", "↓"],
    ["ArrowRight", "→"],
  ];
  const downArrowX = 1.332;

  return [
    ...keys,
    ...navigation.map((definition, index) => placeKey(definition, 1.592, rowCenters[index])),
    placeKey(["ArrowUp", "↑"], downArrowX, 0.373),
    ...arrows.map((definition, index) => placeKey(definition, downArrowX + (index - 1) * pitch, 0.579)),
  ];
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
    const restingColor = key.charcoal ? 0x34383d : 0xf4f6fa;
    mesh.setColorAt(index, color.setHex(down ? 0xffb178 : restingColor));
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

  context.textAlign = "center";
  context.textBaseline = "middle";

  const vertices = [];
  const uv = [];
  const indices = [];

  for (const [index, key] of keys.entries()) {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const tileX = (column + 0.5) * tileWidth;
    const tileY = (row + 0.52) * tileHeight;
    context.fillStyle = key.charcoal ? "#eceef1" : "#252932";
    if (key.code === "Space") {
      context.fillRect(tileX - 23, tileY - 2, 46, 4);
    } else {
      context.font = `600 ${key.legend.length === 1 ? 25 : 20}px "Segoe UI", sans-serif`;
      context.fillText(key.legend, tileX, tileY, tileWidth - 6);
    }

    const x = key.x - (key.code.startsWith("Key") ? 0.019 : 0);
    const z = key.z - 0.019;
    const width = Math.min(key.width * 0.81, 0.202);
    const depth = 0.098;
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

  const caseBody = new THREE.Mesh(
    new RoundedBoxGeometry(3.55, 0.13, 1.5, 4, 0.055),
    new THREE.MeshStandardMaterial({
      color: 0xe3e4e7,
      roughness: 0.47,
    }),
  );
  caseBody.position.y = 0.065;
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;

  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(3.46, 0.068, 1.412, 3, 0.032),
    new THREE.MeshStandardMaterial({
      color: 0x959aa3,
      roughness: 0.56,
    }),
  );
  plate.position.y = 0.105;
  plate.receiveShadow = true;

  const indicator = new THREE.Mesh(
    new RoundedBoxGeometry(0.026, 0.016, 0.597, 2, 0.007),
    new THREE.MeshStandardMaterial({
      color: 0xb1c4d8,
      emissive: 0x8faed0,
      emissiveIntensity: 0.18,
      roughness: 0.43,
    }),
  );
  indicator.name = "keyboard indicator";
  indicator.position.set(1.45, 0.138, -0.021);

  group.add(caseBody, plate, indicator);
  return group;
}

export function createKeyboard() {
  const keys = layoutKeys();
  const keyIndices = new Map(keys.map(({ code }, index) => [code, index]));
  const pressed = new Set<number>();
  const group = new THREE.Group();
  group.name = "Keyboard";
  const keybed = createKeyboardCase();
  const caps = createKeycaps(keys);
  const legends = createLegends(keys);
  keybed.add(caps.mesh);
  if (legends) keybed.add(legends.mesh);

  // The back edge rests on two short rubber feet.
  keybed.rotation.x = 0.085;
  keybed.position.y = 0.75 * Math.sin(keybed.rotation.x);
  group.add(keybed);
  const foot = new RoundedBoxGeometry(0.32, 0.122, 0.17, 2, 0.021);
  const rubber = new THREE.MeshStandardMaterial({ color: 0x27292c, roughness: 0.9 });
  for (const side of [-1, 1]) {
    const support = new THREE.Mesh(foot, rubber);
    support.position.set(side * 1.38, 0.061, -0.578);
    group.add(support);
  }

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

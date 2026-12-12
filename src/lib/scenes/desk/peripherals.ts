import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export { createKeyboard } from "./keyboard";
export { createLamp } from "./lamp";

const rimHeight = 0.073;
// Each section stores the half-width, crown height, and longitudinal position.
const mouseSections = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, rimHeight, -0.625),
  new THREE.Vector3(0.193, 0.137, -0.585),
  new THREE.Vector3(0.283, 0.173, -0.528),
  new THREE.Vector3(0.306, 0.207, -0.403),
  new THREE.Vector3(0.302, 0.243, -0.27),
  new THREE.Vector3(0.288, 0.297, -0.132),
  new THREE.Vector3(0.281, 0.343, 0.008),
  new THREE.Vector3(0.295, 0.348, 0.144),
  new THREE.Vector3(0.333, 0.316, 0.286),
  new THREE.Vector3(0.323, 0.23, 0.428),
  new THREE.Vector3(0.217, 0.137, 0.552),
  new THREE.Vector3(0, rimHeight, 0.625),
]);

function shellPoint(section: THREE.Vector3, across: number, lift = 0) {
  const angle = (across * Math.PI) / 2;
  return new THREE.Vector3(
    section.x * Math.sin(angle),
    rimHeight + (section.y - rimHeight) * Math.cos(angle) ** 0.68 + lift,
    section.z,
  );
}

function shellPanel(
  material: THREE.Material,
  columns: number,
  rows: number,
  point: (column: number, row: number) => THREE.Vector3,
) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const { x, y, z } = point(column / columns, row / rows);
      positions.push(x, y, z);
      if (row && column) {
        const right = positions.length / 3 - 1;
        const previous = right - columns - 1;
        indices.push(previous - 1, right - 1, previous, previous, right - 1, right);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function bandEdge(across: number, direction: number) {
  const flare = Math.max(0, 1 - Math.abs(Math.abs(across) - 0.69) / 0.22);
  return 0.646 + direction * (0.016 + 0.055 * flare);
}

function addMouseShell(group: THREE.Group, black: THREE.Material, red: THREE.Material) {
  const clickPlastic = new THREE.MeshStandardMaterial({
    color: 0x292929,
    roughness: 0.49,
    metalness: 0.08,
  });
  const palmPlastic = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.66 });
  const rim = mouseSections.getPoints(44);
  const rightEdge = rim.map(({ x, z }) => new THREE.Vector2(x * 0.97, -z * 0.991));
  const leftEdge = rightEdge.slice(1, -1).reverse().map(({ x, y }) => new THREE.Vector2(-x, y));
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(new THREE.Shape([...rightEdge, ...leftEdge]), {
      depth: 0.057,
      bevelSize: 0.009,
      bevelThickness: 0.008,
      bevelSegments: 2,
    }),
    black,
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.008;
  base.castShadow = true;
  base.receiveShadow = true;

  const clickPanels = [-1, 1].map((side) =>
    shellPanel(clickPlastic, 24, 25, (column, row) => {
      const edge = side < 0 ? 1 - column : column;
      const halfGap = 0.037 * (1 - Math.min(1, row * 1.05));
      const across = side * THREE.MathUtils.lerp(halfGap, 1, edge);
      return shellPoint(mouseSections.getPoint(row * bandEdge(across, -1)), across);
    }),
  );
  const palm = shellPanel(palmPlastic, 48, 20, (column, row) => {
    const across = column * 2 - 1;
    const t = THREE.MathUtils.lerp(bandEdge(across, 1), 1, row);
    return shellPoint(mouseSections.getPoint(t), across);
  });
  const band = shellPanel(red, 60, 4, (column, row) => {
    const across = column * 2 - 1;
    const t = THREE.MathUtils.lerp(bandEdge(across, -1), bandEdge(across, 1), row);
    return shellPoint(mouseSections.getPoint(t), across, 0.001);
  });
  band.castShadow = false;
  group.add(base, ...clickPanels, palm, band);
}

function addMouseControls(group: THREE.Group, black: THREE.Material, red: THREE.Material) {
  const spine = shellPanel(black, 8, 24, (column, row) => {
    const across = (column - 0.5) * THREE.MathUtils.lerp(0.24, 0.13, row);
    return shellPoint(mouseSections.getPoint(row * 0.53), across, 0.002);
  });
  spine.castShadow = false;
  group.add(spine);

  const centerLight = shellPanel(red, 2, 18, (column, row) => {
    const t = THREE.MathUtils.lerp(0.086, 0.525, row);
    return shellPoint(mouseSections.getPoint(t), (column - 0.5) * 0.013, 0.004);
  });
  centerLight.castShadow = false;
  group.add(centerLight);

  const wheel = new THREE.Group();
  const wheelSection = mouseSections.getPoint(0.279);
  wheel.position.set(0, wheelSection.y - 0.008, wheelSection.z);
  const wheelRadius = 0.065;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.082, 28), red);
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.067, 0.067, 0.073, 28), black);
  hub.rotation.z = Math.PI / 2;
  tire.rotation.z = Math.PI / 2;

  const tread = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.039, 0.005, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x323234, roughness: 0.84 }),
    44,
  );
  const transform = new THREE.Object3D();
  for (let index = 0; index < tread.count; index++) {
    const side = index % 2 === 0 ? -1 : 1;
    const angle = (Math.floor(index / 2) / (tread.count / 2)) * Math.PI * 2;
    transform.position.set(side * 0.016, Math.cos(angle) * 0.067, Math.sin(angle) * 0.067);
    transform.rotation.set(angle, side * 0.48, 0);
    transform.updateMatrix();
    tread.setMatrixAt(index, transform.matrix);
  }
  wheel.add(hub, tire, tread);
  group.add(wheel);

  const dpiSection = mouseSections.getPoint(0.431);
  const dpiRim = new THREE.Mesh(new RoundedBoxGeometry(0.073, 0.015, 0.09, 2, 0.007), red);
  const dpiButton = new THREE.Mesh(new RoundedBoxGeometry(0.061, 0.017, 0.078, 2, 0.008), black);
  dpiRim.position.set(0, dpiSection.y + 0.005, dpiSection.z);
  dpiButton.position.copy(dpiRim.position).y += 0.007;
  dpiRim.rotation.x = dpiButton.rotation.x = -0.33;
  group.add(dpiRim, dpiButton);

  const sideGeometry = new RoundedBoxGeometry(0.03, 0.045, 0.12, 2, 0.012);
  for (const t of [0.43, 0.54]) {
    const edge = mouseSections.getPoint(t);
    const button = new THREE.Mesh(sideGeometry, black);
    button.position.set(-edge.x + 0.004, 0.08, edge.z);
    button.rotation.y = -0.08;
    group.add(button);
  }
}

export function createMouse() {
  const group = new THREE.Group();
  group.name = "Mouse";
  const black = new THREE.MeshStandardMaterial({ color: 0x141415, roughness: 0.77 });
  const red = new THREE.MeshStandardMaterial({
    color: 0xff1105,
    emissive: 0xff1808,
    emissiveIntensity: 1.5,
    roughness: 0.42,
  });
  addMouseShell(group, black, red);
  addMouseControls(group, black, red);
  return group;
}

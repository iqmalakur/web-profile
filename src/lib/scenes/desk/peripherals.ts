import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export { createKeyboard } from "./keyboard";
export { createLamp } from "./lamp";

const mouseSections = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.085, -0.5),
  new THREE.Vector3(0.151, 0.118, -0.474),
  new THREE.Vector3(0.229, 0.148, -0.413),
  new THREE.Vector3(0.263, 0.183, -0.308),
  new THREE.Vector3(0.278, 0.235, -0.178),
  new THREE.Vector3(0.296, 0.294, -0.031),
  new THREE.Vector3(0.305, 0.344, 0.101),
  new THREE.Vector3(0.296, 0.36, 0.205),
  new THREE.Vector3(0.265, 0.309, 0.305),
  new THREE.Vector3(0.219, 0.229, 0.392),
  new THREE.Vector3(0.148, 0.148, 0.46),
  new THREE.Vector3(0, 0.079, 0.5),
]);

function createMouseShell() {
  const material = new THREE.MeshStandardMaterial({
    color: 0x322e2d,
    roughness: 0.51,
    metalness: 0.11,
  });
  const shellVertices: number[] = [];
  const shellIndices: number[] = [];
  const segments = 32;
  const sections = mouseSections.getPoints(52);
  const edgeHeight = 0.073;

  sections.forEach(({ x: width, y: height, z }, row) => {
    for (let index = 0; index <= segments; index++) {
      const angle = (index / segments) * Math.PI;
      const x = -width * Math.cos(angle);
      const y = edgeHeight + (height - edgeHeight) * Math.sin(angle) ** 0.72;
      shellVertices.push(x, y, z);

      if (row > 0 && index > 0) {
        const right = row * (segments + 1) + index;
        const previous = right - (segments + 1);
        shellIndices.push(previous - 1, right - 1, previous, previous, right - 1, right);
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(shellVertices, 3));
  geometry.setIndex(shellIndices);
  geometry.computeVertexNormals();

  const top = new THREE.Mesh(geometry, material);
  top.castShadow = true;
  top.receiveShadow = true;

  const rightEdge = sections.map(({ x, z }) => new THREE.Vector2(x * 0.984, -z * 0.99));
  const leftEdge = [...rightEdge].reverse().slice(1, -1).map(({ x, y }) => {
    return new THREE.Vector2(-x, y);
  });
  const lowProfile = new THREE.Shape([...rightEdge, ...leftEdge]);
  const base = new THREE.Mesh(
    new THREE.ExtrudeGeometry(lowProfile, {
      depth: 0.058,
      bevelSize: 0.009,
      bevelThickness: 0.009,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({ color: 0x191717, roughness: 0.68 }),
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.009;
  base.castShadow = true;
  base.receiveShadow = true;

  return { base, top };
}

function createMouseWheel() {
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x201c1a,
    roughness: 0.83,
  });
  const axle = new THREE.MeshStandardMaterial({
    color: 0x5f5249,
    metalness: 0.51,
    roughness: 0.48,
  });
  const wheel = new THREE.Group();
  wheel.position.set(0, 0.151, -0.268);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.105, 28), axle);
  hub.rotation.z = Math.PI / 2;
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.060, 0.060, 0.084, 28), rubber);
  tire.rotation.z = Math.PI / 2;

  const tread = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.077, 0.005, 0.008),
    new THREE.MeshStandardMaterial({ color: 0x4e413a, roughness: 0.82 }),
    22,
  );
  const transform = new THREE.Object3D();
  for (let index = 0; index < tread.count; index++) {
    const angle = (index / tread.count) * Math.PI * 2;
    transform.position.set(0, Math.cos(angle) * 0.060, Math.sin(angle) * 0.060);
    transform.rotation.x = angle;
    transform.updateMatrix();
    tread.setMatrixAt(index, transform.matrix);
  }

  wheel.add(hub, tire, tread);
  return wheel;
}

function addMouseSeams(group: THREE.Group) {
  const seamMaterial = new THREE.MeshStandardMaterial({
    color: 0x131110,
    roughness: 0.9,
  });
  const clickSeam = new THREE.CatmullRomCurve3(
    mouseSections
      .getPoints(60)
      .filter(({ z }) => z <= -0.078)
      .map(({ y, z }) => new THREE.Vector3(0, y + 0.001, z)),
  );
  const centerline = new THREE.Mesh(
    new THREE.TubeGeometry(clickSeam, 24, 0.005, 6),
    seamMaterial,
  );
  const section = mouseSections.getPoint(0.44);
  const rearSeam = new THREE.CatmullRomCurve3(
    Array.from({ length: 17 }, (_, index) => {
      const angle = (index / 16) * Math.PI;
      const x = -Math.cos(angle) * section.x;
      const y = 0.074 + (section.y - 0.073) * Math.sin(angle) ** 0.72;
      return new THREE.Vector3(x, y, section.z);
    }),
  );
  const buttonLine = new THREE.Mesh(
    new THREE.TubeGeometry(rearSeam, 28, 0.004, 6),
    seamMaterial,
  );
  group.add(centerline, buttonLine);

  const material = new THREE.MeshStandardMaterial({
    color: 0x2b2624,
    roughness: 0.57,
  });
  const sideGeometry = new RoundedBoxGeometry(0.024, 0.035, 0.115, 2, 0.009);
  for (const z of [-0.14, -0.015]) {
    const button = new THREE.Mesh(sideGeometry, material);
    button.position.set(z < -0.1 ? -0.272 : -0.291, 0.102, z);
    button.rotation.y = -0.09;
    group.add(button);
  }
}

export function createMouse() {
  const group = new THREE.Group();
  group.name = "Mouse";
  const { base, top } = createMouseShell();
  group.add(base, top, createMouseWheel());
  addMouseSeams(group);
  return group;
}

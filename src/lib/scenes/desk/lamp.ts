import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type LampFinishes = ReturnType<typeof createFinishes>;

function createFinishes() {
  return {
    paint: new THREE.MeshStandardMaterial({
      color: 0x373131,
      roughness: 0.38,
      metalness: 0.31,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0x976331,
      roughness: 0.44,
      metalness: 0.69,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0xa17050,
      roughness: 0.48,
      metalness: 0.56,
    }),
  };
}

function castMesh(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function lathe(profile: [radius: number, height: number][]) {
  const points = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
  return new THREE.LatheGeometry(points, 48);
}

function createLampBase({ brass, paint, trim }: LampFinishes) {
  const group = new THREE.Group();
  const base = castMesh(lathe([
    [0, 0], [0.493, 0], [0.519, 0.006], [0.534, 0.021],
    [0.54, 0.046], [0.537, 0.121], [0.526, 0.153],
    [0.495, 0.171], [0.42, 0.183], [0.19, 0.184], [0, 0.184],
  ]), paint);
  const baseRim = new THREE.Mesh(new THREE.TorusGeometry(0.532, 0.006, 8, 48), trim);
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.039;

  const socket = castMesh(lathe([
    [0.132, 0.182], [0.132, 0.215], [0.102, 0.228], [0.101, 0.394],
    [0.089, 0.424], [0, 0.424],
  ]), paint);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.109, 0.115, 0.025, 24), brass);
  collar.position.y = 0.233;
  const switchButton = new THREE.Mesh(
    new RoundedBoxGeometry(0.073, 0.027, 0.043, 2, 0.011),
    trim,
  );
  switchButton.position.set(-0.22, 0.183, 0.21);
  group.add(base, baseRim, socket, collar, switchButton);

  return group;
}

function armRails(
  start: THREE.Vector3,
  end: THREE.Vector3,
  { paint, trim }: LampFinishes,
) {
  const axis = end.clone().sub(start);
  const distance = axis.length();
  const offset = new THREE.Vector3(axis.y, -axis.x, 0).normalize();
  const beam = new RoundedBoxGeometry(0.057, distance, 0.067, 2, 0.013);
  const edge = new RoundedBoxGeometry(0.023, distance - 0.14, 0.012, 2, 0.004);
  const group = new THREE.Group();
  group.position.copy(start).lerp(end, 0.5);
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());

  const insetOffset = offset.applyQuaternion(group.quaternion.clone().invert());
  for (const side of [-1, 1]) {
    const rail = castMesh(beam, paint);
    rail.position.copy(insetOffset).multiplyScalar(side * 0.054);
    const highlight = new THREE.Mesh(edge, trim);
    highlight.position.copy(rail.position);
    highlight.position.z += 0.034;
    group.add(rail, highlight);
  }

  return group;
}

function tensionSpring(start: THREE.Vector3, end: THREE.Vector3, material: THREE.Material) {
  const axis = end.clone().sub(start).normalize();
  const across = new THREE.Vector3(-axis.y, axis.x, 0).normalize();
  const depth = new THREE.Vector3(0, 0, 1);
  const points = Array.from({ length: 81 }, (_, index) => {
    const progress = index / 80;
    const angle = progress * Math.PI * 20;
    return start.clone()
      .lerp(end, progress)
      .addScaledVector(across, Math.cos(angle) * 0.023)
      .addScaledVector(depth, Math.sin(angle) * 0.023);
  });

  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.006, 6), material);
}

function createLampArm(finishes: LampFinishes) {
  const { brass, paint, trim } = finishes;
  const lower = new THREE.Vector3(0, 0.446, -0.012);
  const elbow = new THREE.Vector3(0.61, 2.03, -0.047);
  const upper = new THREE.Vector3(-0.4, 3.68, -0.066);
  const group = new THREE.Group();
  group.add(armRails(lower, elbow, finishes), armRails(elbow, upper, finishes));

  const knuckle = new THREE.CylinderGeometry(0.115, 0.115, 0.189, 24);
  const washers = new THREE.CylinderGeometry(0.087, 0.087, 0.206, 24);
  const screw = new THREE.CylinderGeometry(0.047, 0.047, 0.025, 10);

  for (const position of [lower, elbow, upper]) {
    const pivot = new THREE.Group();
    pivot.position.copy(position);
    pivot.rotation.x = Math.PI / 2;
    const hinge = castMesh(knuckle, paint);
    const stack = new THREE.Mesh(washers, brass);
    const head = new THREE.Mesh(screw, trim);
    head.position.y = 0.106;
    pivot.add(hinge, stack, head);
    group.add(pivot);
  }

  const springStart = lower.clone().lerp(elbow, 0.12).add(new THREE.Vector3(-0.12, 0, 0.002));
  const springEnd = lower.clone().lerp(elbow, 0.49).add(new THREE.Vector3(-0.12, 0, 0.002));
  group.add(tensionSpring(springStart, springEnd, trim));

  return group;
}

function createBulb() {
  const geometry = new THREE.CircleGeometry(0.496, 48);
  const colors = [];
  const center = new THREE.Color(0xfff8e7);
  const edge = new THREE.Color(0xffdf9b);
  colors.push(center.r, center.g, center.b);
  for (let index = 1; index < geometry.getAttribute("position").count; index++) {
    colors.push(edge.r, edge.g, edge.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const bulb = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    toneMapped: false,
  }));
  bulb.name = "bulb";
  bulb.rotation.x = Math.PI / 2;
  bulb.position.y = 0.012;

  return bulb;
}

function createLampShade({ brass, paint, trim }: LampFinishes) {
  const head = new THREE.Group();
  head.position.set(-0.65, 3.25, 0.25);
  const inward = new THREE.Vector3(0.34, 0.74, -0.61).normalize();
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), inward);

  const outer = castMesh(lathe([
    [0.500, 0], [0.523, 0], [0.537, 0.019], [0.539, 0.067],
    [0.518, 0.165], [0.481, 0.257], [0.426, 0.34], [0.353, 0.411],
    [0.272, 0.461], [0.197, 0.487], [0.163, 0.494], [0, 0.494],
  ]), paint);
  const neck = castMesh(lathe([
    [0.158, 0.463], [0.159, 0.627], [0.143, 0.689],
    [0.121, 0.706], [0.055, 0.708], [0, 0.708],
  ]), paint);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.031, 24), trim);
  cap.position.y = 0.714;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.514, 0.012, 8, 48), brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.003;
  head.add(outer, neck, cap, rim, createBulb());

  return head;
}

export function createLamp() {
  const group = new THREE.Group();
  group.name = "Desk lamp";
  const finishes = createFinishes();
  group.add(createLampBase(finishes), createLampArm(finishes), createLampShade(finishes));
  return group;
}

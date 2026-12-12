import {
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  Shape,
  SpotLight,
  type Material,
  type Object3D,
  type Scene,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { contactShadows, deskMat, walnut } from "./materials";
import { createKeyboard, createLamp, createMouse } from "./peripherals";
import { createMug, createPlant, createTarget } from "./props";

export const screenWidth = 5.52;

function place<T extends Object3D>(parent: Group, item: T, x: number, y: number, z: number) {
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function slab(material: Material, width: number, height: number, depth: number, radius = 0.04) {
  return new Mesh(new RoundedBoxGeometry(width, height, depth, 3, radius), material);
}

function createMonitorStand(desk: Group, graphite: Material, black: Material) {
  const stand = place(desk, new Group(), 0, 0.65, -1.34);

  // A single casting joins the two splayed feet to a short rear support.
  const footprint = new Shape();
  footprint.moveTo(-0.15, 0.41);
  footprint.lineTo(0.15, 0.41);
  footprint.lineTo(0.23, 0.055);
  footprint.lineTo(1.94, -0.82);
  footprint.lineTo(1.87, -0.99);
  footprint.lineTo(0.13, -0.23);
  footprint.lineTo(-0.13, -0.23);
  footprint.lineTo(-1.87, -0.99);
  footprint.lineTo(-1.94, -0.82);
  footprint.lineTo(-0.23, 0.055);
  footprint.closePath();

  const base = new ExtrudeGeometry(footprint, {
    depth: 0.082,
    bevelThickness: 0.016,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  base.rotateX(-Math.PI / 2);
  place(stand, new Mesh(base, graphite), 0, 0.016, 0);

  const neck = slab(graphite, 0.52, 1.72, 0.33, 0.065);
  const positions = neck.geometry.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const height = positions.getY(i) / 1.72 + 0.5;
    positions.setX(i, positions.getX(i) * (1 - 0.44 * height));
  }
  neck.geometry.computeVertexNormals();
  place(stand, neck, 0, 0.91, -0.01);
  place(stand, slab(black, 0.205, 0.97, 0.04, 0.019), 0, 0.73, 0.141);
}

function createMonitor(desk: Group) {
  const graphite = new MeshStandardMaterial({
    color: 0x303136,
    metalness: 0.22,
    roughness: 0.48,
  });
  const black = new MeshStandardMaterial({ color: 0x101115, roughness: 0.42 });
  createMonitorStand(desk, graphite, black);

  const frame = place(desk, new Group(), 0, 3.1, -1.04);
  frame.rotation.x = -0.085;
  const height = screenWidth * 9 / 16;
  const rim = 0.066;
  const chin = 0.185;
  const width = screenWidth + rim * 2;
  const center = (rim - chin) / 2;

  place(frame, slab(black, 3.8, 1.85, 0.32, 0.15), 0, -0.61, -0.13);
  place(frame, slab(graphite, width, height + rim + chin, 0.16, 0.029), 0, center, 0.035);
  place(frame, slab(black, width - 0.026, height + 0.096, 0.035, 0.013), 0, 0, 0.12);
  const lowerEdge = -(height + chin) / 2;
  place(frame, slab(graphite, width, chin, 0.074, 0.015), 0, lowerEdge, 0.116);
  const power = new MeshStandardMaterial({ emissive: 0xb5d8ff });
  place(frame, slab(power, 0.038, 0.014, 0.012), 2.63, lowerEdge - 0.029, 0.154);

  return place(frame, new Group(), 0, 0, 0.14);
}

function createDesk() {
  const desk = new Group();
  const wood = walnut();
  const rubber = new MeshStandardMaterial({ color: 0x231e1c });

  // A shallow bevel keeps the edge flat below the rounded corners.
  const top = new RoundedBoxGeometry(10, 2.8, 5.8, 6, 0.4);
  top.scale(1, 0.26 / 2.8, 1);
  const tabletop = wood.clone();
  tabletop.color.set(0xb8b2af);
  tabletop.roughness = 0.68;
  place(desk, new Mesh(top, tabletop), 0, -0.13, 0);

  for (const x of [-4.2, 4.2]) {
    for (const z of [-2.25, 2.25]) {
      place(desk, slab(rubber, 0.52, 0.39, 0.52, 0.07), x, -0.45, z);
    }
  }

  // Monitor shelf and the recessed supports underneath.
  place(desk, slab(wood, 5.95, 0.18, 1.68, 0.085), 0, 0.56, -1.05);
  for (const x of [-2.81, 2.81]) {
    place(desk, slab(wood, 0.17, 0.51, 1.58, 0.065), x, 0.25, -1.05);
  }

  place(desk, slab(deskMat(), 6.5, 0.055, 2.08), 0.31, 0.028, 1.06);
  return desk;
}

function lighting(scene: Scene, desk: Group, lamp: Group) {
  const sky = new HemisphereLight(0xfff4e7, 0xa27768, 0.92);
  const key = new DirectionalLight(0xffefdd, 1.65);
  place(desk, key, -5, 6, 5);
  key.target = desk;
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -6;
  key.shadow.camera.right = key.shadow.camera.top = 6;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 6;

  const edge = new DirectionalLight(0xffd2a9, 3.3);
  edge.position.set(3, 2, -7);
  scene.add(sky, edge);

  const light = new SpotLight(0xffbf77, 94, 8, 0.9, 0.75);
  place(lamp, light, -0.65, 3.17, 0.25);
  place(desk, light.target, 2.3, 0, 0.42);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.camera.near = 0.2;
  light.shadow.normalBias = 0.02;
  light.shadow.radius = 5;

  const bounce = new PointLight(0xffad65, 5, 4);
  place(lamp, bounce, -0.85, 2.8, 0.62);

  return { light, bounce, key };
}

export function createDeskModel(scene: Scene) {
  const desk = createDesk();
  scene.add(desk);
  const screen = createMonitor(desk);
  const keyboard = createKeyboard();
  place(desk, keyboard.group, -0.34, 0.06, 1.04);
  place(desk, createMouse(), 2.42, 0.06, 1.06).rotation.y = -0.15;

  desk.traverse((object) => {
    if (object instanceof Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  const plant = place(desk, createPlant(), -3.86, 0, -1.07);
  plant.scale.set(1.09, 1.1, 1.09);
  place(desk, createMug(), -3.57, 0, 0.7).rotation.y = -0.3;
  place(desk, createTarget(), 2.39, 0.65, -0.57).rotation.y = -0.17;
  const lamp = place(desk, createLamp(), 4.13, 0, -1);
  const shadow = contactShadows(desk);
  shadow(0, 0, -0.92, 7.5, 3.3);
  shadow(0, 0.65, -1.31, 1.55, 1.05);
  for (const side of [-1, 1]) {
    shadow(side * 0.98, 0.65, -0.84, 2.58, 0.51).rotation.z = -side * 0.44;
  }
  shadow(2.39, 0.65, -0.63, 1.22, 0.64);
  shadow(-0.34, 0.06, 1.04, 5.3, 2.2);
  shadow(2.42, 0.06, 1.06, 1.17, 1.82);
  shadow(-3.94, 0, -1.07, 2.12, 2.06);
  shadow(-3.57, 0, 0.7, 1.42, 1.25);
  shadow(4.13, 0, -1, 1.59, 1.56);

  const { light, bounce, key } = lighting(scene, desk, lamp);
  const leaves = plant.getObjectByName("leaves")!;
  const bulb = lamp.getObjectByName("bulb") as Mesh;
  return { desk, screen, keyboard, bulb, leaves, light, bounce, key };
}

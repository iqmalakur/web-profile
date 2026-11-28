import { gsap } from "gsap";
import { Group, Mesh, MeshBasicMaterial, Scene, SphereGeometry } from "three";
import { createStage, line } from "./stage";

const roads = [
  [[-3.8, -1.42], [-2.15, -0.85], [-1.25, 0.4], [0.45, 0.6], [1.2, 1.72]],
  [[-3.75, 0.78], [-2.25, 0.45], [-0.9, -0.65], [0.8, -1.25], [3.46, -0.86]],
  [[-3.25, 1.52], [-2.25, 0.45], [-2.15, -0.85], [-1.6, -2.05]],
  [[-1.25, 0.4], [-0.9, -0.65], [-0.15, -1.85]],
  [[0.45, 0.6], [1.36, 0.2], [2.45, 0.94], [3.5, 0.85]],
  [[0.8, -1.25], [1.36, 0.2], [1.2, 1.72]],
  [[2.45, 0.94], [2.78, 0.1], [3.46, -0.86]],
] as const;

export function createTogetherSafe(host: HTMLElement) {
  const scene = new Scene();
  const map = new Group();
  map.rotation.set(-0.54, 0.06, 0.04);
  scene.add(map);

  for (const road of roads) map.add(line(road, 0x6a6962));

  const route = line(
    [[-3.8, -1.42], [-2.15, -0.85], [-2.25, 0.45], [-1.25, 0.4],
      [0.45, 0.6], [1.36, 0.2], [2.45, 0.94], [3.5, 0.85]],
    0xf1aa82,
  );
  route.position.z = 0.05;
  map.add(route);

  const geometry = new SphereGeometry(0.14, 20, 14);
  const markers = [[-0.9, -0.65], [0.8, -1.25]].map(([x, y], index) => {
    const marker = new Mesh(geometry, new MeshBasicMaterial({ color: index ? 0xe5c1a0 : 0xf08669 }));
    marker.position.set(x, y, 0.18);
    map.add(marker);
    return marker;
  });

  const stage = createStage(host, scene);
  const motion = { rotation: -0.54, route: 0 };
  let tween: gsap.core.Tween | undefined;

  function showStep(step: number) {
    tween?.kill();
    markers[1].visible = step >= 1;
    route.visible = step === 2;

    if (step === 2) motion.route = 0;

    tween = gsap.to(motion, {
      rotation: [-0.54, -0.33, -0.46][step],
      route: Number(step === 2),
      duration: 0.62,
      ease: "power2.out",
      onUpdate() {
        map.rotation.x = motion.rotation;
        route.geometry.setDrawRange(0, Math.round(
          motion.route * route.geometry.getAttribute("position").count,
        ));
        stage.render();
      },
    });
  }

  showStep(0);

  return {
    showStep,
    destroy() {
      tween?.kill();
      stage.destroy();
    },
  };
}

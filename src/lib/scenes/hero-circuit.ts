import { gsap } from "gsap";
import { BoxGeometry, Color, Mesh, MeshBasicMaterial, Scene, SphereGeometry } from "three";
import { createStage, line } from "./stage";

const path = [
  [1.06, -0.12, 0],
  [2.22, -0.12, 0],
  [3.34, -1.12, 0.13],
  [3.34, -1.48, 0.13],
  [2.62, -2.08, 0.32],
  [-2.85, -2.08, 0.32],
] as const;

export function createHeroCircuit(host: HTMLElement) {
  const scene = new Scene();
  scene.add(line(path, 0x835940));
  scene.add(line([[-2.85, -2.08], [-3.57, -1.45], [-3.57, 1.46], [-1.6, 1.46]], 0x5a4032));
  scene.add(line([[2.22, -0.12], [3.6, 1.08], [3.6, 1.47], [2.35, 1.47]], 0x5a4032));

  const idleColor = new Color(0x875b43);
  const litColor = new Color(1, 0.64, 0.4);
  const nodeGeometry = new BoxGeometry(0.25, 0.25, 0.26);
  const nodes = ([0, 3, 5] as const).map((index) => {
    const [x, y, z] = path[index];
    const marker = new Mesh(nodeGeometry, new MeshBasicMaterial({ color: idleColor }));
    marker.position.set(x, y, z);
    marker.rotation.set(0.45, 0.48, Math.PI / 4);
    scene.add(marker);
    return { index, marker };
  });

  const pulse = new Mesh(new SphereGeometry(0.105, 16, 12), new MeshBasicMaterial({ color: 0xffbf92 }));
  pulse.position.set(...path[0]);
  pulse.visible = false;
  scene.add(pulse);

  const stage = createStage(host, scene);
  const timeline = gsap.timeline({ paused: true });
  const arrivals = [0];

  for (const [index, [x, y, z]] of path.entries()) {
    if (index === 0) continue;

    const [previousX, previousY, previousZ] = path[index - 1];
    const distance = Math.hypot(x - previousX, y - previousY, z - previousZ);
    timeline.to(pulse.position, { x, y, z, duration: distance * 0.17, ease: "none" });
    arrivals.push(timeline.duration());
  }

  return {
    seek(progress: number) {
      timeline.progress(progress, true);
      pulse.visible = progress > 0;

      for (const { index, marker } of nodes) {
        const lit = pulse.visible && timeline.time() >= arrivals[index];
        marker.material.color.copy(lit ? litColor : idleColor);
      }

      stage.render();
    },
    destroy() {
      timeline.kill();
      stage.destroy();
    },
  };
}

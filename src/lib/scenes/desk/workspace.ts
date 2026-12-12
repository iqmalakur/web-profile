import { gsap } from "gsap";
import {
  MathUtils,
  MeshBasicMaterial,
  Matrix4,
  PerspectiveCamera,
  PCFShadowMap,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { disposeScene } from "../stage";
import { createDeskModel, screenWidth } from "./model";

type Model = ReturnType<typeof createDeskModel>;

interface Overlays {
  screen: HTMLElement;
  lamp: HTMLElement;
  plant: HTMLElement;
}

function projectControls(model: Model, camera: PerspectiveCamera, controls: Overlays) {
  function center(node: HTMLElement, point: Vector3) {
    node.style.left = (1 + point.x) * 50 + "%";
    node.style.top = (1 - point.y) * 50 + "%";
  }

  const origin = new Vector3().setFromMatrixPosition(model.screen.matrixWorld).project(camera);
  center(controls.screen, origin);
  center(controls.lamp, new Vector3().setFromMatrixPosition(model.bulb.matrixWorld).project(camera));
  center(controls.plant, new Vector3(0, 0.6, 0).applyMatrix4(model.leaves.matrixWorld).project(camera));

  // Map the HTML editor to the same plane as the monitor. CSS uses a downward
  // Y axis and a perspective distance of one stage width (100cqw).
  const clip = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const m = clip.multiply(model.screen.matrixWorld).elements;
  const scale = screenWidth / m[15];
  const right = (m[0] - origin.x * m[3]) * scale / 2;
  const rise = (m[1] - origin.y * m[3]) * scale / (2 * camera.aspect);
  const skew = (m[4] - origin.x * m[7]) * scale / 2;
  const height = (m[5] - origin.y * m[7]) * scale / (2 * camera.aspect);
  controls.screen.style.transform = `translate(-50%, -50%) perspective(100cqw) matrix3d(
    ${right}, ${-rise}, ${-m[3] * scale}, 0,
    ${-skew}, ${height}, ${m[7] * scale}, 0,
    0, 0, 1, 0, 0, 0, 0, 1
  )`;
}

function keyboardEvents(model: Model, render: () => void) {
  const pressed = new Set<string>();
  const events = new AbortController();
  const options = { signal: events.signal };

  function release(code: string) {
    if (!pressed.delete(code)) return;
    model.keyboard.press(code, false);
    render();
  }

  window.addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

    pressed.add(event.code);
    model.keyboard.press(event.code, true);
    render();
  }, options);
  window.addEventListener("keyup", (event) => release(event.code), options);
  window.addEventListener("blur", () => pressed.forEach(release), options);
  return () => events.abort();
}

export function createWorkspace(host: HTMLElement, controls: Overlays) {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new Scene();
  const distance = 48;
  const aspect = 1.45;
  const fov = MathUtils.radToDeg(2 * Math.atan(5.94 / (aspect * distance)));
  const camera = new PerspectiveCamera(fov, aspect, 1, 80);
  const model = createDeskModel(scene);
  const { desk, leaves, light, bounce, bulb } = model;
  const view = { yaw: 0.345, zoom: 0 };
  desk.rotation.y = view.yaw;
  let visible = true;
  let sway: gsap.core.Timeline | undefined;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  host.append(renderer.domElement);

  function render() {
    if (!visible) return;

    // Orbit the camera so the lights and their cached shadows stay in sync.
    const yaw = desk.rotation.y - view.yaw * (1 - view.zoom);
    const pitch = MathUtils.lerp(0.28, 0.085, view.zoom);
    const center = model.screen.getWorldPosition(new Vector3());
    const target = new Vector3(0, 1.76, 0).lerp(center, view.zoom);
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw).add(target);
    camera.lookAt(target);
    camera.zoom = 1 + view.zoom * 0.77;
    host.style.opacity = String(1 - MathUtils.smoothstep(view.zoom, 0.5, 1));
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    projectControls(model, camera, controls);
  }

  function resize() {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    render();
  }

  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    render();
  });
  const removeKeys = keyboardEvents(model, render);
  size.observe(host);
  observer.observe(host);
  resize();

  return {
    rotate(delta: number) {
      view.yaw = MathUtils.clamp(view.yaw + delta, -0.46, 0.56);
      render();
    },
    focus(active: boolean) {
      gsap.to(view, {
        zoom: active ? 1 : 0,
        duration: 0.55,
        ease: "power2.inOut",
        overwrite: true,
        onUpdate: render,
      });
    },
    illuminate(active: boolean) {
      light.visible = bounce.visible = active;
      if (bulb.material instanceof MeshBasicMaterial) {
        bulb.material.color.set(active ? 0xffffff : 0x736558);
      }
      render();
    },
    rustle() {
      sway?.kill();
      sway = gsap.timeline({ onUpdate: render })
        .to(leaves.rotation, { z: -0.13, duration: 0.16 })
        .to(leaves.rotation, { z: 0, ease: "elastic.out(1.4,0.4)", duration: 1.15 });
    },
    destroy() {
      size.disconnect();
      observer.disconnect();
      removeKeys();
      gsap.killTweensOf(view);
      sway?.kill();
      light.shadow.dispose();
      model.key.shadow.dispose();
      host.style.removeProperty("opacity");
      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

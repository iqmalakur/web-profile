import {
  BufferGeometry,
  Line,
  LineBasicMaterial,
  Material,
  OrthographicCamera,
  Vector3,
  WebGLRenderer,
  type Scene,
} from "three";

type Point = readonly [number, number, number?];

export function line(points: readonly Point[], color: number) {
  const geometry = new BufferGeometry().setFromPoints(
    points.map(([x, y, z = 0]) => new Vector3(x, y, z)),
  );

  return new Line(geometry, new LineBasicMaterial({ color }));
}

export function createStage(host: HTMLElement, scene: Scene) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  const camera = new OrthographicCamera(-4.6, 4.6, 2.6, -2.6, 0.1, 50);
  const canvas = renderer.domElement;
  let visible = false;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  camera.position.z = 12;
  host.append(canvas);

  function render() {
    if (visible) renderer.render(scene, camera);
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;

    if (width === 0 || height === 0) return;

    const horizontal = Math.max(4.6, (2.6 * width) / height);
    const vertical = Math.max(2.6, (4.6 * height) / width);

    camera.left = -horizontal;
    camera.right = horizontal;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  });

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    render();
  });

  resize.observe(host);
  intersection.observe(host);

  return {
    render,
    destroy() {
      intersection.disconnect();
      resize.disconnect();

      const materials = new Set<Material>();
      const geometries = new Set<BufferGeometry>();

      scene.traverse((object) => {
        if ("geometry" in object && object.geometry instanceof BufferGeometry) {
          geometries.add(object.geometry);
        }

        if ("material" in object && object.material instanceof Material) {
          materials.add(object.material);
        }
      });

      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

import {
  BufferGeometry,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  Mesh,
  OrthographicCamera,
  Texture,
  Vector3,
  WebGLRenderer,
  type Material,
  type Scene,
} from "three";

type Point = readonly [number, number, number?];

export function disposeScene(scene: Scene) {
  const materials = new Set<Material>();
  const geometries = new Set<BufferGeometry>();
  const textures = new Set<Texture>();

  scene.traverse((object) => {
    if (!(object instanceof Mesh || object instanceof Line)) return;

    if (object instanceof InstancedMesh) object.dispose();
    geometries.add(object.geometry);

    const list = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) materials.add(material);
  });

  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value);
    }
    material.dispose();
  }

  for (const texture of textures) texture.dispose();
}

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

      disposeScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

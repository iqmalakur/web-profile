import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
} from "three";

function textureCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d")!;
}

// Long fibers follow the grain. Short, broken strokes add pores to the walnut.
export function walnut() {
  const ctx = textureCanvas(1024, 512);
  ctx.fillStyle = "#824425";
  ctx.fillRect(0, 0, 1024, 512);

  let seed = 73;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  for (let i = 0; i < 6400; i++) {
    const y = random() * 550 - 19;
    const x = random() * 1300 - 276;
    const length = i < 1200 ? 1120 : random() * 295;
    const start = i < 1200 ? 0 : x;
    const frequency = 0.006 + 0.002 * Math.sin(y / 70);
    ctx.beginPath();
    ctx.lineWidth = i < 1200 ? random() * 4.5 : random() * 1.5;
    ctx.strokeStyle = random() < 0.5 ? "#210e06" : "#c78559";
    ctx.globalAlpha = 0.045 + random() * 0.19;

    for (let u = start; u <= start + length; u += 12) {
      const wave = 5 * Math.sin(y / 44 + u * frequency);
      const knot = Math.exp(-(((u - 420) / 145) ** 2)) * Math.sin(y / 23);
      ctx.lineTo(u, y + wave + knot * 10 + random() * 0.75);
    }
    ctx.stroke();
  }

  const map = new CanvasTexture(ctx.canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;

  return new MeshStandardMaterial({ map, roughness: 0.64 });
}

export function deskMat() {
  const ctx = textureCanvas(512, 192);
  const pixels = ctx.createImageData(512, 192);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const gray = 39 + Math.random() * 37;
    pixels.data.set([gray + 3, gray, gray - 1, 255], i);
  }

  ctx.putImageData(pixels, 0, 0);
  const map = new CanvasTexture(ctx.canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;

  return new MeshStandardMaterial({ map, roughness: 1 });
}

export function contactShadows(desk: Group) {
  const ctx = textureCanvas(128, 128);
  const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  shade.addColorStop(0, "#100602ea");
  shade.addColorStop(0.48, "#1006029e");
  shade.addColorStop(0.8, "#10060226");
  shade.addColorStop(1, "#10060200");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 128);

  const material = new MeshBasicMaterial({
    map: new CanvasTexture(ctx.canvas),
    transparent: true,
    depthWrite: false,
  });
  const plane = new PlaneGeometry();

  return (x: number, y: number, z: number, width: number, depth: number) => {
    const shadow = new Mesh(plane, material);
    shadow.scale.set(width, depth, 1);
    shadow.position.set(x, y + 0.008, z);
    shadow.rotation.x = -Math.PI / 2;
    desk.add(shadow);
    return shadow;
  };
}

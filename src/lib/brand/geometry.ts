import paths from "./paths.json";
import bounds from "./bounds.json";

export const canvas = { width: 1920, height: 1080 };
const widthFraction = 0.73;

export { paths, bounds };
export const parts = {
  body: paths['A-body'],
  arrow: paths['Arrow-shaft-head-fletching'],
  k: paths['K-outline'],
  u: paths['U-outline'],
  r: paths['R-outline'],
};

function createHorizontalR() {
  const subpaths = parts.r.match(/M[^M]+/g);
  if (subpaths?.length !== 2) {
    throw new Error('R must contain an outline and one counter');
  }
  const [outline, counter] = subpaths;
  // Match the master's command topology for a native GSAP path interpolation.
  const horizontal = `M1576,443.5
    C1588.15,443.5 1598,433.65 1598,421.5
    C1598,409.35 1588.15,399.5 1576,399.5
    C1567,399.5 1558,399.5 1549,399.5
    C1535,399.5 1521,399.5 1507,399.5
    C1498,399.5 1489,399.5 1480,399.5
    L1472,399.5 L1465,399.5
    C1452.85,399.5 1443,409.35 1443,421.5
    C1443,433.65 1452.85,443.5 1465,443.5
    C1465,443.5 1465,443.5 1465,443.5
    C1465,443.5 1465,443.5 1465,443.5
    C1465,443.5 1465,443.5 1465,443.5
    C1465,443.5 1465,443.5 1465,443.5
    C1465,443.5 1465,443.5 1465,443.5
    L1465,443.5 L1497,443.5 L1544,443.5 L1576,443.5 Z`;

  if (
    counter.match(/[A-Za-z]/g)?.join('') !==
    horizontal.match(/[A-Za-z]/g)?.join('')
  ) {
    throw new Error('Horizontal counter must match the master path commands');
  }
  return outline + horizontal;
}

export const horizontalR = createHorizontalR();

const right = (box: { x: number; width: number }) => box.x + box.width;
const aLeft = Math.min(bounds.body.x, bounds.arrow.x);
const aRight = Math.max(right(bounds.body), right(bounds.arrow));
const finalLeft = bounds.all.x;
const finalRight = right(bounds.all);
export const scale = (canvas.width * widthFraction) / bounds.all.width;
export const rOffset = aRight + 32 - bounds.r.x;
export const finalCenter = (finalLeft + finalRight) / 2;
export const aCenter = (aLeft + aRight) / 2;
export const arCenter = (aLeft + right(bounds.r) + rOffset) / 2;
export const verticalCenter = bounds.all.y + bounds.all.height / 2;
export const placement = `translate(${canvas.width / 2},${canvas.height / 2}) scale(${scale})`;
export const entryDistance = -(
  canvas.width / 2 / scale +
  right(bounds.arrow) -
  aCenter +
  24
);

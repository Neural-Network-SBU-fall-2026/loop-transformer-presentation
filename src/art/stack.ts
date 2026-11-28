import { C, type Model, type Point } from "./drawing.ts";

type Vec3 = [number, number, number];
export interface Surface {
  vertices: Vec3[];
  color: string;
}
export const initialYaw = -0.56;
export const pitch = 0.37;

function slab(
  out: Surface[],
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  active: boolean,
) {
  const a: Vec3 = [x - w / 2, y + h / 2, z - d / 2],
    b: Vec3 = [x + w / 2, y + h / 2, z - d / 2];
  const c: Vec3 = [x + w / 2, y + h / 2, z + d / 2],
    e: Vec3 = [x - w / 2, y + h / 2, z + d / 2];
  const lower = (v: Vec3): Vec3 => [v[0], v[1] - h, v[2]];
  const top = active ? C.gold : "#B9D3D9";
  const front = active ? "#CEA235" : "#477D92";
  const edge = active ? "#A88428" : "#28546C";
  out.push(
    { vertices: [a, b, c, e], color: top },
    { vertices: [lower(e), lower(c), lower(b), lower(a)], color: edge },
    { vertices: [e, c, lower(c), lower(e)], color: front },
    { vertices: [b, a, lower(a), lower(b)], color: front },
    { vertices: [c, b, lower(b), lower(c)], color: edge },
    { vertices: [a, e, lower(e), lower(a)], color: edge },
  );
}

export function surfaces(
  mode: Model,
  fold = mode === "untied" ? 0 : 1,
  activeLayer = 24,
): Surface[] {
  const out: Surface[] = [];
  if (mode === "cover") {
    for (let i = 0; i < 7; i++)
      slab(out, 0, (i - 3) * 0.54, 0, 3.4, 0.14, 2.55, i === 4);
    // An input lattice on the upper face helps read the spatial orientation.
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        slab(
          out,
          (i - 1.5) * 0.74,
          1.75,
          (j - 1) * 0.72,
          0.58,
          0.065,
          0.53,
          i === 2 && j === 1,
        );
      }
    return out;
  }
  // Fold the four stacks onto one position, then draw just the surviving weight set.
  const groups = fold >= 1 ? 1 : 4;
  for (let g = 0; g < groups; g++)
    for (let i = 0; i < 25; i++) {
      const x = (g - 1.5) * 1.45 * (1 - fold);
      slab(
        out,
        x,
        (i - 12) * 0.101,
        0,
        1.13 + 0.6 * fold,
        0.056,
        0.92 + 0.44 * fold,
        mode === "running" ? i === activeLayer : g === 0,
      );
    }
  return out;
}

export function viewScale(mode: Model, width: number, height: number) {
  return mode === "cover"
    ? Math.min(width / 5.7, height / 5.0)
    : Math.min(width / 6.5, height / 3.25);
}

export function project(
  surfaces: Surface[],
  yaw: number,
  scale: number,
  cx: number,
  cy: number,
) {
  function camera([x, y, z]: Vec3): Vec3 {
    const u = Math.cos(yaw) * x + Math.sin(yaw) * z,
      v = -Math.sin(yaw) * x + Math.cos(yaw) * z;
    return [
      u,
      Math.cos(pitch) * y - Math.sin(pitch) * v,
      Math.sin(pitch) * y + Math.cos(pitch) * v,
    ];
  }
  // Slabs are authored back-to-front and bottom-to-top at the poster camera angle.
  return surfaces.flatMap((s) => {
    const pts = s.vertices.map(camera);
    const points: Point[] = pts.map(([x, y]) => [
      cx + x * scale,
      cy - y * scale,
    ]);
    const area = points.reduce((sum, [x, y], i) => {
      const next = points[(i + 1) % points.length];
      return sum + x * next[1] - next[0] * y;
    }, 0);
    return area > 0 ? [{ points, color: s.color }] : [];
  });
}

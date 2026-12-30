import { BufferGeometry, Float32BufferAttribute } from "three";

// Rounded perimeter rings form real tapered walls, rolled bevels and a shallow spherical dish.
// The wide spacebar uses the same profile, rather than stretching a square keycap.
export function keycapGeometry(width = 1) {
  const rings = [
    [0.01, 0.49, 0.1],
    [0.06, 0.51, 0.13],
    [0.17, 0.51, 0.13],
    [0.52, 0.445, 0.15],
    [0.61, 0.414, 0.16],
    [0.625, 0.36, 0.15],
    [0.598, 0.22, 0.1],
    [0.592, 0.055, 0.025],
  ];
  const vertices: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const segments = 40,
    extra = (width - 1) / 2;
  for (const [y, half, radius] of rings) {
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * (half + extra - radius);
      const cz = (corner < 2 ? 1 : -1) * (half - radius);
      for (let s = 0; s < 10; s++) {
        const angle = (corner * Math.PI) / 2 + ((s / 9) * Math.PI) / 2;
        const x = cx + Math.cos(angle) * radius,
          z = cz + Math.sin(angle) * radius;
        vertices.push(x, y, z);
        uv.push(0.5 + x / (0.828 + extra * 2), 0.5 - z / 0.828);
      }
    }
  }
  for (let ring = 0; ring < rings.length - 1; ring++)
    for (let s = 0; s < segments; s++) {
      const a = ring * segments + s,
        next = ring * segments + ((s + 1) % segments);
      indices.push(a, a + segments, next, next, a + segments, next + segments);
    }
  const center = vertices.length / 3;
  vertices.push(0, 0.592, 0);
  uv.push(0.5, 0.5);
  for (let s = 0; s < segments; s++)
    indices.push(
      (rings.length - 1) * segments + s,
      center,
      (rings.length - 1) * segments + ((s + 1) % segments),
    );
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const walls = 4 * segments * 6;
  geometry.addGroup(0, walls, 0);
  geometry.addGroup(walls, indices.length - walls, 1);
  geometry.computeVertexNormals();
  return geometry;
}

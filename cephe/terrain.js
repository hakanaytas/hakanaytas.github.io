// All coordinates, including projectile collisions, use the same height field.
let bridges = [],
  floorZones = [],
  west,
  east,
  north;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function elevation(x, z) {
  const slope = (v) => {
    const t = clamp01((v - 17.5) / 8);
    return t * t * (3 - 2 * t);
  };
  if (mi === 3) return 2.35 * slope(z + 10) - 1.15 * slope(x);
  return 2.65 * slope(-x) - 1.85 * slope(x) + 1.65 * slope(Math.abs(z));
}
const groundAt = (p) => elevation(p.x, p.z);
function extendMap(i, original) {
  let list = original.slice(4);
  west = [14, 10, 11, 15][i];
  east = [12, 14, 13, 14][i];
  north = [11, 13, 10, 14][i];
  floorZones = [
    [0, 0, 40, 40],
    [-25, 0, 10, west * 2],
    [25, 0, 10, east * 2],
    [0, 23, north * 2, 6],
    [0, -23, north * 2, 6],
  ];
  function wall(x, z, w, d) {
    list.push({ x, z, w, d, h: 1.3, k: 0 });
  }
  bridges = [];
  for (let sign of [-1, 1]) {
    let edge = sign === 1 ? east : west;
    wall(sign * 30, 0, 1, 2 * edge + 1);
    wall(0, sign * 26, north * 2 + 1, 1);
    for (let j of [-1, 1]) {
      wall(sign * 20, (j * (edge + 20)) / 2, 1, 20 - edge + 1);
      wall(sign * 25, j * edge, 10, 1);
      wall((j * (north + 20)) / 2, sign * 20, 20 - north + 1, 1);
      wall(j * north, sign * 23, 1, 6);
      list.push({
        x: sign * (j === 1 ? 22 : 27),
        z: j * (edge - 3),
        w: 2,
        d: 2,
        h: 2,
        k: 4,
      });
      list.push({ x: j * (north - 3), z: sign * 22.5, w: 2, d: 2, h: 2, k: 4 });
    }
    if (i === 2) continue;
    let z = sign * ((i % 3) - 1) * 2;
    let roof = {
      x: sign * 24,
      z,
      w: 12,
      d: i % 2 ? 7 : 5,
      y: sign > 0 ? 3.2 : 6,
    };
    bridges.push(roof);
    for (let x of [19.8, 28.5])
      list.push({
        x: sign * x,
        z,
        w: 1.45,
        d: roof.d,
        h: roof.y - elevation(sign * x, z),
        k: 1,
        pier: true,
      });
  }
  return list;
}
function inside(x, z, r) {
  const limit = x > 0 ? east : west;
  x = Math.abs(x) + r;
  z = Math.abs(z) + r;
  return (x < 20 && z < 20) || (x < 30 && z < limit) || (x < north && z < 26);
}
function under(x, z) {
  return bridges.find(
    (b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2,
  );
}
function addTerrain(tex, box, i) {
  for (let [x, z, w, d] of floorZones) {
    let mesh = new T.PlaneGeometry(w, d, w * 2, d * 2);
    mesh.rotateX(-pi / 2);
    let v = mesh.attributes.position;
    for (let k = 0; k < v.count; k++)
      v.setY(k, elevation(x + v.getX(k), z + v.getZ(k)));
    mesh.computeVertexNormals();
    let map = tex[0].clone();
    map.repeat.set(w / 3.5, d / 3.5);
    map.needsUpdate = true;
    let surface = new T.Mesh(
      mesh,
      new T.MeshLambertMaterial({
        map,
        color:
          i === 3 ? 0x74777d : i === 2 ? 0xffe4ca : i % 2 ? 0xffe2bf : 0xb9bfbd,
      }),
    );
    surface.position.set(x, 0, z);
    surface.receiveShadow = true;
    scene.add(surface);
  }
  for (let { x, z, w, d, y } of bridges) {
    box(x, y + 0.34, z, w, 0.68, d, 0x938b80, 1, 4, 1);
    for (let s of [-1, 1]) {
      let side = z + (s * d) / 2;
      box(x, y + 0.6, side, w, 0.18, 0.13, 0x272e32);
      box(x, y + 1.63, side, w, 0.09, 0.09, 0x41464a);
      for (let j = -6; j <= 6; j++)
        box(x + j, y + 1.1, side, 0.06, 1, 0.07, 0x464749);
      for (let j = -5; j <= 5; j++)
        box(
          x + j,
          y + 0.22,
          side,
          0.98,
          0.26,
          0.09,
          j % 2 ? 0xfdb13a : 0x343434,
        );
      box(x, y - 0.065, z + s * 1.35, 3, 0.1, 0.19, 0xffe8af);
    }
    let light = new T.PointLight(0xffda98, 4, 7);
    light.position.set(x, y - 0.4, z);
    scene.add(light);
  }
}
function interval(x, z, dx, dz, o) {
  let a = (o.x - x) / (dx || 1e-8),
    b = (o.z - z) / (dz || 1e-8),
    u = (o.w * 0.5) / Math.abs(dx || 1e-8),
    v = (o.d * 0.5) / Math.abs(dz || 1e-8);
  return [Math.max(a - u, b - v, 0.04), Math.min(a + u, b + v)];
}
function bridgeStrip(g, x, z, dx, dz, best, u, stride, f, mid) {
  for (let b of bridges) {
    let [a, bound] = interval(x, z, dx, dz, b),
      end = Math.min(best, bound);
    if (a >= end) continue;
    let gap = b.y - elevation(x, z) - 1.52;
    let top = mid - ((gap + 0.74) * f) / a,
      bottom = mid - (gap * f) / a;
    g.fillStyle = "#3d3e3f";
    g.fillRect(u, top, stride, bottom - top + 1);
    g.fillStyle = "#292925";
    g.fillRect(u, bottom, stride, mid - (gap * f) / end - bottom + 1);
    g.fillStyle = Math.floor(x + dx * a) % 2 ? "#e3a747" : "#242523";
    g.fillRect(u, bottom - (0.34 * f) / a, stride, (0.2 * f) / a);
  }
}

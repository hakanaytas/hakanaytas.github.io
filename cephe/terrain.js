let bridges = [],
  floorZones = [],
  sites = [];
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function smooth(x) {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
}
const highSide = (i) => (i % 2 ? 1 : -1);
function elevation(x, z) {
  const outer = smooth((Math.abs(x) - 18) / 4),
    high = x * highSide(mi) > 0;
  const ramp = smooth((16 - Math.abs(z)) / 10);
  return (
    outer * ramp * (high ? 2.35 : -2.25) + smooth((Math.abs(z) - 17) / 7) * 0.85
  );
}
const groundAt = (p) => elevation(p.x, p.z);
function inside(x, z, r = 0) {
  return (
    Math.abs(x) + r < 30 &&
    Math.abs(z) + r < 26 &&
    (Math.abs(z) + r < 19 || Math.abs(x) + r < 18)
  );
}
function plan(i) {
  const a = [];
  const block = (x, z, w, d, h, k = 2, extra = {}) =>
    a.push({ x, z, w, d, h, k, ...extra });
  const home = (x, z, w, d, h, t = 0) =>
    block(x, z, w, d, h, [7, 8, 7, 10][i], i === 2 ? { tile: t } : {});
  const crate = (x, z, w = 2.2, d = 2.2) => block(x, z, w, d, 2.05, 4);
  floorZones = [
    [0, 0, 60, 38],
    [0, 22.5, 36, 7],
    [0, -22.5, 36, 7],
  ];
  const H = highSide(i);
  bridges = [{ x: -24 * H, z: 0, w: 9, d: [10, 13, 8, 14][i], y: 1.25 }];
  const coords = [
    [-15, 0, 15, 0],
    [-15, -3, 15, 3],
    [-15, 3, 15, -3],
    [-15, 0, 15, -3],
  ][i];
  sites = ["A", "B"].map((name, n) => ({
    name,
    x: coords[n * 2],
    z: coords[n * 2 + 1],
    owner: -1,
    charge: 0,
  }));

  for (let s of [-1, 1]) {
    block(0, 26 * s, 36, 1, 2.9, 0);
    block(30 * s, 0, 1, 38, 2, 0);
    for (let t of [-1, 1]) {
      block(18 * t, 22.5 * s, 1, 7, 3, 0);
      block(24 * t, 19 * s, 12, 1, 2.15, 0);
    }
    // Bases open sideways behind a solid screen, never towards the enemy spawn.
    home(0, s * 16, [14, 11, 13, 15][i], 3, [5.1, 6.6, 8, 5][i], s > 0 ? 4 : 3);
    crate(s * 12, 21 * s);
    // Only two gateways into the side lanes. The outer path climbs or descends.
    block(s * 20, 0, 1.35, [15, 18, 14, 19][i], 4.5, 1, { pier: true });
    block(s * 28.7, 0, 2.6, [15, 18, 14, 19][i], 4.5, 1, { pier: true });
    for (let t of [-1, 1]) {
      crate(s * 25, t * 12, 3, 2.5);
      block(28.85 * s, 8 * t, 1.7, 2.2, 3, 0);
    }
    crate(s * 16.9, s * 6.4, 2.25, 2.25);
    crate(s * 13.5, -s * 7.8);
  }
  // Different building footprints, sightline breaks and mid rotations.
  if (i === 0) {
    home(0, 0, 12, 10, 7);
    for (let s of [-1, 1]) {
      block(s * 7, s * 8, 7, 2.5, 3.1, 5);
      block(s * 9, -s * 3, 2.6, 8, 3, 6);
      block(s * 16, -s * 13, 6.5, 2.3, 3.3, 5);
      crate(s * 2, -s * 9);
    }
  } else if (i === 1) {
    home(0, 0, 7, 17, 8);
    for (let s of [-1, 1]) {
      home(s * 8, -s * 6, 4.5, 8, 6);
      block(s * 8, s * 5, 5, 3, 3.4);
      block(s * 16, s * 12, 7, 2.2, 4);
      crate(s * 4, s * 11);
    }
  } else if (i === 2) {
    home(0, -2, 7, 11, 8, 1);
    home(-0.5, 6.8, 8, 3.5, 6, 6);
    home(6.7, 0, 4.6, 10, 9.5, 3);
    home(-8, -5, 4.5, 9, 7.8, 4);
    home(-8, 7, 4, 5.5, 8, 5);
    home(7, 9, 4, 3, 3.3, 0);
    home(7, -10, 5, 4, 9, 7);
    home(16, 12, 5, 4, 7, 6);
    home(-15, -13, 5, 3, 6, 3);
    crate(-2, -11);
  } else {
    for (let s of [-1, 1]) {
      block(s * 5.3, 0, 3.4, 17, 3.7, 6);
      home(s * 10, s * 6, 3.5, 7, 6.7);
      block(s * 15, -s * 12, 8, 2, 3.4, 5);
      crate(s * 2.4, s * 11);
    }
    block(0, 0, 7.5, 4, 6, 2);
  }
  return a;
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
    let map = tex[i === 1 ? 1 : 0].clone();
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
      for (let j = -4; j <= 4; j++)
        box(x + j, y + 1.1, side, 0.06, 1, 0.07, 0x464749);
      for (let j = -3; j <= 3; j++)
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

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
  const outer = smooth((Math.abs(x) - 18) / 3),
    high = x * highSide(mi) > 0;
  const ramp = smooth((17 - Math.abs(z)) / [11, 12, 10, 13][mi]);
  return (
    outer *
      ramp *
      (high ? [2.75, 3.2, 2.45, 3.45][mi] : -[2.3, 2.65, 2.1, 2.6][mi]) +
    smooth((Math.abs(z) - 17) / 7) * 0.85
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
  bridges = [{ x: -24 * H, z: 0, w: 9, d: [10, 13, 8, 14][i], y: 2.15 }];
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
    // A raised viaduct and a cut through the sunken road to the objective.
    const span = [10, 11.5, 9, 12.5][i];
    if (s === H) block(s * 20, 0, 1.35, span * 2, 5.6, 1, { pier: true });
    block(s * 28.7, 0, 2.6, span * 2, 4.5, 1, { pier: true });
    for (let t of [-1, 1]) {
      if (s !== H)
        block(s * 20, (t * (span + 3)) / 2, 1.35, span - 3, 5, 1, {
          pier: true,
        });
      crate(s * (24.1 + t * 1.45), t * (span + 0.85), 2.15, 2.6);
    }
    crate(s * 24, -s * [2, 3, 1, 2.8][i], 2.25, 2.2);
  }
  if (i === 0) {
    // Two offset wharves, cargo doglegs and a diagonal transfer aisle.
    for (let s of [-1, 1]) {
      home(4 * s, 4 * s, 7, 6.5, 6.2);
      block(9 * s, -4 * s, 2.7, 8, 3.4, 6);
      block(14 * s, 11 * s, 7.5, 2.6, 3, 5);
      block(13 * s, -12 * s, 5, 2.6, 3, 6);
      crate(-3 * s, 10 * s);
      crate(16.8 * s, 5 * s);
    }
  } else if (i === 1) {
    // Citadel court with four bent entrances.
    for (let s of [-1, 1]) {
      home(s * 8, 0, 4, 10, 7.6);
      home(s * 3, s * 9, 11, 3.2, 5.2);
      block(s * 15, s * 10, 6, 2, 3.2);
      block(s * 14, -s * 12, 2.6, 6, 3.8);
      crate(s * 16.5, -s * 3);
      crate(s * 3, -s * 4);
    }
    block(0, 0, 3, 3, 2.4, 8);
  } else if (i === 2) {
    // Linked back streets, corner house and narrow courtyard shortcuts.
    home(-6, 3, 6, 9, 8, 1);
    home(-7, -8, 7, 6, 7, 6);
    home(2, -3, 5, 13, 9, 3);
    home(8.7, -7, 4, 8, 6, 5);
    home(9, 4, 4.5, 7, 8, 4);
    home(2, 10, 9, 3, 6, 0);
    home(-15, 11, 6, 4, 7, 7);
    home(15, -12, 5, 4, 8, 2);
    home(-15, -9, 4, 6, 7, 3);
    home(15, 10, 5, 5, 6, 6);
    crate(-8, 11);
    crate(15, 2);
    crate(-16, -2);
  } else {
    // Split carriages with crossovers through both platforms.
    for (let s of [-1, 1]) {
      for (let t of [-1, 1]) block(s * 5.3, t * 7, 3.4, 8, 3.7, 6);
      home(s * 14, s * 11, 7, 3.4, 6.5);
      block(s * 13, -s * 10, 3, 6, 3.4, 5);
      crate(s * 10, s * 4);
      crate(s * 17, -s * 6.8);
      crate(s * 1.4, s * 8);
    }
    home(0, 0, 6, 4, 5.8);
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

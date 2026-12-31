let bridges = [],
  floorZones = [],
  sites = [];
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function smooth(x) {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
}
// Positions are shared by collision, briefing, objective logic and pathfinding.
const point = ([x, z]) => ({ x, z });
let squads = [];
function organize() {
  const costs = fieldFor(sites[0]).cost;
  if (!costs.has(grid.find((v) => dist(v, sites[1]) < 0.01)))
    throw Error("Bağlantısız hedef");
  grid = grid.filter((v) => costs.has(v));
  squads = layouts[mi].slice(0, 2).map((p, side) => {
    const a = point(p),
      pool = grid
        .filter(
          (v) =>
            v.edges.length >= 5 &&
            dist(v, a) < 9 &&
            sites.every((s) => dist(s, v) > 9 && !clear(v, s, 0.35)) &&
            !clear(v, point(layouts[mi][1 - side])),
        )
        .sort((u, v) => dist(u, a) - dist(v, a));
    let picks = [];
    for (const v of pool)
      if (picks.every((q) => dist(q, v) > 2.1)) picks.push({ x: v.x, z: v.z });
    if (picks.length < 7)
      for (let v of grid
        .filter(
          (v) =>
            dist(v, a) < 11 &&
            v.edges.length >= 4 &&
            sites.every((s) => dist(s, v) > 9 && !clear(v, s, 0.35)) &&
            !clear(v, point(layouts[mi][1 - side])),
        )
        .sort((u, v) => dist(u, a) - dist(v, a)))
        if (picks.every((q) => dist(q, v) > 2.1)) picks.push(v);
    return picks.slice(0, 7);
  });
}
const entryPoints = (side) => squads[side || 0],
  baseAt = (side) => entryPoints(side)[0];
function elevation(x, z) {
  const ridge = (u, c, w) => smooth(1 - Math.abs(u - c) / w);
  switch (mi) {
    case 8:
      return 0.4 * ridge(z, 0, 21);
    case 9:
      return 2.6 * smooth((z + 20) / 40) + 1.2 * ridge(x, 15, 13);
    case 10:
      return 2.9 * smooth((x + 6) / 13) + 0.6 * ridge(z, -20, 14);
    case 11:
      return 1.5 * smooth((z + 22) / 44);
    case 0:
      return 0;
    case 1:
      return 2.9 * ridge(x, -28, 8) * ridge(z, 0, 14);
    case 2:
      return (
        -2.3 * smooth((x - 18) / 6) * ridge(z, -6, 21) +
        1.5 * ridge(x, -15, 10) * ridge(z, 10, 14)
      );
    case 3:
      return (
        4.8 * smooth((16 - z) / 34) - 1.7 * ridge(x, -6, 7) * ridge(z, 0, 9)
      );
    case 4:
      return 2.4 * ridge(x, 12, 9) * ridge(z, 13, 12);
    case 5:
      return (
        3 * ridge(x, -18, 12) * ridge(z, -4, 15) +
        2.1 * ridge(x, 20, 10) * ridge(z, 12, 14)
      );
    case 6:
      return (
        -2.45 * ridge(x, 0, 8) * ridge(z, 0, 22) + 2 * smooth((x - 15) / 12)
      );
    case 7:
      return (
        3 * smooth((z + 12) / 30) + 1.5 * ridge(x, 12, 9) * ridge(z, -10, 13)
      );
  }
}
const groundAt = (p) => elevation(p.x, p.z);
function inside(x, z, r = 0) {
  return Math.abs(x) + r < 30 && Math.abs(z) + r < 26;
}
function plan(i) {
  const a = [],
    def = layouts[i];
  const block = (x, z, w, d, h, k = 2, more = {}) =>
    a.push({ x, z, w, d, h, k, ...more });
  const feature = (x, z, w, d, h, kind) => block(x, z, w, d, h, 2, { kind });
  floorZones = [[0, 0, 60, 52]];
  const [x, z, d] = def[5];
  bridges = [
    {
      x,
      z,
      d,
      w: 9,
      y:
        Math.max(
          ...[-4, 0, 4].flatMap((u) =>
            [-d / 2, 0, d / 2].map((v) => elevation(x + u, z + v)),
          ),
        ) + 3.3,
    },
  ];
  sites = ["A", "B"].map((name, n) => ({
    ...point(def[2 + n]),
    owner: -1,
    charge: 0,
    name,
  }));
  districts(i, block);
  if (!i) return a;
  for (const s of [-1, 1])
    for (const end of [-1, 1]) {
      const u = x + s * 4.26,
        v = z + end * (d / 2 - 0.28);
      feature(u, v, 0.42, 0.42, bridges[0].y - elevation(u, v), "pillar");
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
    let map = tex[0].clone();
    if (!i) {
      const panel = document.createElement("canvas");
      panel.width = panel.height = 512;
      const g = panel.getContext("2d");
      g.fillStyle = "#687983";
      g.fillRect(0, 0, 512, 512);
      g.globalAlpha = 0.13;
      g.drawImage(tex[0].image, 0, 0, 512, 512);
      g.globalAlpha = 1;
      g.strokeStyle = "#3c5059";
      g.lineWidth = 3;
      g.strokeRect(0, 0, 512, 512);
      for (let x of [9, 503])
        for (let j = 16; j < 512; j += 48) {
          g.fillStyle = "#b0bdbe";
          g.fillRect(x, j, 4, 4);
        }
      map = new T.CanvasTexture(panel);
      map.colorSpace = T.SRGBColorSpace;
      map.wrapS = map.wrapT = T.RepeatWrapping;
    }
    if (i && i !== 2)
      map =
        tex[
          interior(i) || i >= 15
            ? groundTile(i)
            : [0, 21, 0, 21, 21, 20, 20, 21, 21, 21, 20, 21, 0, 20, 21][i]
        ].clone();
    map.repeat.set(w / 3.5, d / 3.5);
    map.needsUpdate = true;
    let surface = new T.Mesh(
      mesh,
      new T.MeshLambertMaterial({
        map,
        color: [
          0xffffff, 0xffdeac, 0xffe4ca, 0xffc28a, 0xffedcd, 0xffba89, 0xb6d2c0,
          0xffd6ac,
        ][theme(i)],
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
function ferry(box) {
  const white = 0xf6f1df,
    navy = 0x142c44,
    gold = 0xf8ac22;
  box(0, -1.1, 0, 26, 2.16, 52, navy);
  box(0, -0.38, 0, 26.2, 0.25, 52.2, 0xb03121);
  const sea = new T.Mesh(
    new T.PlaneGeometry(152, 152, 112, 112),
    new T.MeshPhongMaterial({
      color: 0x106887,
      shininess: 68,
      specular: 0xffddb3,
      flatShading: true,
    }),
  );
  sea.geometry.rotateX(-pi / 2);
  sea.position.y = -1.55;
  scene.add(sea);
  scene.userData.sea = sea;
  for (const s of [-1, 1]) {
    for (let x of [0.24, 0.75, 1.1]) {
      box(
        s * 12.64,
        x,
        0,
        0.12,
        x === 0.24 ? 0.48 : 0.09,
        52,
        x === 1.1 ? gold : white,
      );
      box(
        0,
        x,
        25.64 * s,
        25.3,
        x === 0.24 ? 0.48 : 0.09,
        0.12,
        x === 1.1 ? gold : white,
      );
    }
    for (let z = -25; z <= 25; z += 1.25)
      box(s * 12.64, 0.6, z, 0.08, 1.2, 0.08, white);
    for (let x = -12; x <= 12; x += 1.2)
      box(x, 0.6, s * 25.64, 0.08, 1.2, 0.08, white);
    for (const x of [4, 11.8]) box(s * x, 0.024, 0, 0.14, 0.03, 51, gold);
    for (const z of [-8, 8]) {
      box(s * 5, 1.7, z, 1, 3.4, 9, white);
      box(s * 5, 0.65, z, 1.03, 1.3, 9, navy);
      for (let j = -3; j <= 3; j += 1.5) {
        box(s * 5, 2, z + j, 1.05, 1.08, 1.26, 0x15222e);
        box(s * 5, 2, z + j, 1.07, 0.93, 1.11, 0x317591);
      }
      for (let sign of [-1, 1])
        box(s * 5, 1.6, z + sign * 4.52, 1.04, 3.2, 0.08, gold);
    }
    box(0, 3.7, 12 * s, 11.5, 0.9, 1.2, white);
    box(0, 4.15, 12 * s, 11.6, 0.19, 1.27, navy);
  }
  for (let z = -10; z <= 10; z += 4) {
    box(0, 3.16, z, 9, 0.26, 0.32, navy);
    box(0, 3, z, 3, 0.09, 0.33, 0xfffdde);
  }
  box(0, 4.4, 0, 8, 1.2, 14, white);
  box(0, 5, 0, 8.2, 0.45, 14.2, navy);
  for (let s of [-1, 1]) {
    for (let z = -6; z <= 6; z += 1.5)
      box(4 * s, 4.34, z, 0.05, 0.7, 1.25, 0x183947);
    for (let [y, h, color] of [
      [6.4, 2.6, gold],
      [7.8, 0.45, navy],
    ]) {
      const funnel = new T.Mesh(
        new T.CylinderGeometry(1, 1.2, h, 20),
        new T.MeshStandardMaterial({ color }),
      );
      funnel.position.set(0, y, s * 3);
      scene.add(funnel);
    }
  }
  for (let b of blocks) {
    const { x, z, w, d, h } = b;
    if (b.k === 4) box(x, h / 2, z, w, h, d, 0xffffff, 3);
    if (!b.cargo) continue;
    const col = x * z > 0 ? 0xbc4224 : 0x137578;
    box(x, h / 2, z, w, h, d, col);
    for (let s of [-1, 1]) {
      for (let j = 0.15; j < w; j += 0.38)
        box(x - w / 2 + j, h / 2, z + (s * d) / 2, 0.13, h - 0.17, 0.085, col);
      for (let j of [0.1, h - 0.1])
        box(x, j, z + (s * d) / 2, w, 0.16, 0.1, navy);
      for (let j of [-0.65, 0.65])
        box(x + (s * w) / 2, h / 2, z + j, 0.09, h, 0.08, white);
    }
  }
}

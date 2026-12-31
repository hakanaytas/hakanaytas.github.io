let bridges = [],
  floorZones = [],
  sites = [];
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function smooth(x) {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
}
// Positions are shared by collision, briefing, objective logic and pathfinding.
const layouts = [
  [
    [0, 21],
    [0, -21],
    [-9, -6],
    [9, 6],
    [9, -12],
    [0, 0, 24],
  ],
  [
    [-24, 19.5],
    [24, -19.5],
    [-18, -12],
    [18, 12],
    [0, 0],
    [0, 0, 7],
  ],
  [
    [21, 21],
    [-21, -21],
    [-21, 6],
    [21, -6],
    [-6, 0],
    [6, 4, 6],
  ],
  [
    [-24, 21],
    [24, -21],
    [-18, -9],
    [18, 9],
    [12, 0],
    [-2, -8, 8],
  ],
  [
    [-24, 0],
    [24, 0],
    [-6, -18],
    [6, 18],
    [0, 12],
    [0, -12, 6],
  ],
  [
    [0, 21],
    [0, -21],
    [-21, 0],
    [21, 0],
    [12, 3],
    [0, 0, 8],
  ],
  [
    [-21, -21],
    [21, 21],
    [-18, 12],
    [18, -12],
    [0, 0],
    [0, 0, 15],
  ],
  [
    [24, -18],
    [-24, 18],
    [-12, -15],
    [12, 15],
    [18, 0],
    [0, 0, 6],
  ],
];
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
            sites.every((s) => dist(s, v) > 8) &&
            !clear(v, point(layouts[mi][1 - side])),
        )
        .sort((u, v) => dist(u, a) - dist(v, a));
    let picks = [];
    for (const v of pool)
      if (picks.every((q) => dist(q, v) > 2.1)) picks.push({ x: v.x, z: v.z });
    if (picks.length < 7)
      for (let v of grid
        .filter((v) => dist(v, a) < 10 && v.edges.length >= 4)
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
    case 15:
      return 2.9 * smooth((z + 20) / 40) + 0.7 * ridge(x, -14, 11);
    case 16:
      return 1.25 * smooth((x + 9) / 18);
    case 17:
      return 0;
    case 8:
      return 1.9 * ridge(z, -10, 18) + 1.1 * ridge(x, 19, 10);
    case 9:
      return 3.5 * smooth((26 - z) / 52);
    case 10:
    case 11:
    case 12:
      return 0;
    case 13:
      return 3 * ridge(x, 22, 16) + 2.1 * ridge(z, -19, 16);
    case 14:
      return 2.2 * smooth((22 - Math.abs(x)) / 14);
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
  const homes = (rows) =>
    rows.forEach(([x, z, w, d, h = 7, t]) =>
      block(x, z, w, d, h, 7, t == null ? {} : { tile: t }),
    );
  const walls = (rows) =>
    rows.forEach(([x, z, w, d, h = 3]) => block(x, z, w, d, h, 0));
  const crates = (rows) =>
    rows.forEach(([x, z, w = 2, d = 2]) => block(x, z, w, d, 2, 4));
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
  if (interior(i) || i >= 15) {
    bridges = [];
    venueLayout(i, block);
    return a;
  }
  if (i >= 8) {
    newPlan(i, block);
    return dressPlan(i, a);
  }
  if (i === 0) {
    floorZones = [[0, 0, 26, 52]];
    for (const s of [-1, 1]) {
      block(s * 21.5, 0, 18, 52, 1, 0, { sea: true });
      block(0, s * 26, 26, 1, 1, 0, { sea: true });
      for (const z of [-8, 8]) block(s * 5, z, 1, 9, 3.5, 0, { cabin: true });
      block(s * 5, s * 15, 10, 2.5, 2.7, 0, { cargo: true });
      block(s * 10.6, -s * 12, 3.6, 2, 2.6, 0, { cargo: true });
      block(s * 11, s * 2, 3, 3, 2.7, 0, { cargo: true });
    }
    crates([
      [-2, 5, 3, 2],
      [2, -5, 3, 2],
      [0, 0, 2, 3],
      [-8, -19],
      [8, 19],
    ]);
    return dressPlan(i, a);
  }
  for (const s of [-1, 1]) {
    block(30 * s, 0, 1, 52, i === 1 ? 5 : 2.2, 0);
    block(0, 26 * s, 60, 1, i === 1 ? 5 : i === 4 && s < 0 ? 1 : 2.4, 0);
  }
  switch (i) {
    case 1: // divided fort and twin courtyards
      homes([
        [-23, 0, 11, 12],
        [23, 0, 11, 12],
        [-9, 12, 9, 12],
        [9, -12, 9, 12],
        [11, 5, 7, 6],
        [-11, -5, 7, 6],
      ]);
      walls([
        [0, -16, 3, 18, 5],
        [0, 16, 3, 18, 5],
        [-17, 14, 2, 10],
        [17, -14, 2, 10],
        [-18, -19, 13, 2],
        [18, 19, 13, 2],
        [-6, 0, 5, 2],
        [6, 0, 5, 2],
      ]);
      crates([
        [-13, -13],
        [13, 13],
        [22, -9],
        [-22, 9],
        [1, 4],
      ]);
      break;
    case 2: // offset lanes
      homes([
        [-27, -10, 5, 25, 9, 1],
        [-27, 16, 5, 16, 7, 6],
        [-17, -13, 5, 15, 10, 7],
        [-12, -2, 14, 6, 6, 4],
        [-15, 13, 6, 17, 9, 3],
        [-6, 16, 5, 12, 6, 5],
        [-6, -17, 9, 9, 7, 2],
        [4, -11, 5, 18, 9, 0],
        [14, -14, 8, 17, 8, 8],
        [15, 6, 6, 15, 7, 1],
        [5, 17, 9, 8, 6, 4],
        [27, 10, 5, 23, 8, 3],
        [26, -16, 7, 12, 7, 2],
        [-5, 6, 6, 3, 5, 5],
      ]);
      walls([
        [0, 2, 3, 6],
        [21, 16, 6, 1.5],
        [-21, -9, 5, 1.5],
      ]);
      block(22, 6, 2, 4.4, 2, 2, { car: 2 });
      block(-9, 7, 2, 4.4, 1.5, 2, { car: 1 });
      break;
    case 3: // terraces
      homes([
        [-18, 14, 22, 6],
        [-15, 1, 19, 7],
        [17, -14, 24, 6],
        [16, -4, 15, 5],
        [6, 14, 14, 6],
        [-7, -18, 11, 7],
        [23, 18, 6, 12],
      ]);
      walls([
        [-22, -6, 14, 1.8],
        [22, 4, 14, 2],
        [3, 3, 2, 14],
        [-7, 7, 2, 7],
        [0, -14, 7, 2],
      ]);
      crates([
        [-13, -10],
        [12, 9],
        [9, -20],
        [-16, 21],
      ]);
      break;
    case 4: // two seafront promenades
      homes([
        [-15, -10, 12, 9],
        [15, 10, 12, 9],
        [-15, 10, 10, 6],
        [15, -10, 10, 6],
        [0, 0, 12, 11, 9],
      ]);
      walls([
        [-22, -19, 2, 12],
        [22, 19, 2, 12],
        [-20, 1, 9, 2],
        [20, -1, 9, 2],
        [-1, 15, 2, 9],
        [1, -19, 2, 8],
        [-9, 19, 2, 7],
        [9, -19, 2, 7],
      ]);
      crates([
        [10, 2],
        [-10, -2],
        [24, 8],
        [-24, -8],
        [-8, 8],
        [8, -8],
      ]);
      break;
    case 5:
      for (let n = 0; n < 10; n++) {
        let t = (pi * n) / 5;
        feature(13 * cos(t), 12 * sin(t), 4.4, 4.4, 8, "cone");
      }
      for (let s of [-1, 1]) {
        feature(22 * s, 13, 6, 6, 9, "cone");
        feature(22 * s, -13, 6, 6, 9, "cone");
        walls([
          [s * 7, s * 20, 2, 10],
          [s * 27, -s * 5, 5, 2],
          [s * 6, 0, 2, 7],
        ]);
      }
      walls([
        [-3, -7, 6, 1.5],
        [3, 7, 6, 1.5],
      ]);
      crates([
        [0, 0, 3, 3],
        [-17, 4],
        [17, -4],
        [6, -6],
        [-6, 6],
      ]);
      break;
    case 6:
      homes([
        [-14, -12, 13, 8],
        [14, 12, 13, 8],
        [-21, 3, 12, 6],
        [21, -3, 12, 6],
        [-8, 13, 6, 14],
        [8, -13, 6, 14],
        [21, -21, 8, 5],
        [-21, 21, 8, 5],
      ]);
      walls([
        [0, 15, 3, 11],
        [0, -15, 3, 11],
        [12, 0, 3, 10],
        [-12, 0, 3, 10],
        [-25, -15, 2, 12],
        [25, 15, 2, 12],
      ]);
      crates([
        [0, 4],
        [1, -5],
        [14, -14],
        [-14, 14],
      ]);
      break;
    case 7:
      homes([
        [0, 15, 8, 15],
        [0, -15, 8, 15],
        [-16, 0, 8, 13],
        [16, 0, 8, 13],
        [-23, -16, 9, 7],
        [23, 16, 9, 7],
        [-9, 8, 4, 4],
        [9, -8, 4, 4],
      ]);
      walls([
        [-25, 0, 9, 2],
        [25, 0, 9, 2],
        [-10, -6, 4, 2],
        [10, 6, 4, 2],
        [-17, 17, 2, 13],
        [17, -17, 2, 13],
        [0, 0, 2, 4],
      ]);
      crates([
        [-7, -13],
        [7, 13],
        [11, 1],
        [-11, -1],
        [23, -11],
        [-23, 11],
      ]);
      break;
  }
  for (const s of [-1, 1])
    for (const end of [-1, 1]) {
      const u = x + s * 4.26,
        v = z + end * (d / 2 - 0.28);
      feature(u, v, 0.42, 0.42, bridges[0].y - elevation(u, v), "pillar");
    }
  return dressPlan(i, a);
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
            : [0, 21, 0, 21, 21, 20, 20, 21, 20, 21, 21, 0, 0, 20, 21][i]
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

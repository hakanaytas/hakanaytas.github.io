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
  // AKIN, KALE, A, B, flanking waypoint, covered passage
  [
    [21, 21],
    [-21, -21],
    [-21, -12],
    [21, 12],
    [22.5, -6],
    [-21, 3, 6],
  ],
  [
    [21, 21],
    [-21, -21],
    [-21, -12],
    [21, 12],
    [0, -15],
    [0, -6, 5],
  ],
  [
    [0, 21],
    [0, -21],
    [-18, -4.5],
    [19.5, -4.5],
    [25.5, 3],
    [24, -6, 21],
  ],
  [
    [-21, 21],
    [21, -21],
    [-15, -12],
    [15, 12],
    [-6, 0],
    [-6, 0, 9],
  ],
  [
    [0, 21],
    [0, -21],
    [-21, 3],
    [21, -3],
    [-24, -12],
    [12, -3, 10],
  ],
  [
    [21, 21],
    [-21, -21],
    [-25.5, 0],
    [25.5, 0],
    [-1.5, -12],
    [0, 6, 7],
  ],
  [
    [-21, 21],
    [21, -21],
    [-18, -9],
    [18, 9],
    [0, 0],
    [0, 0, 12],
  ],
  [
    [15, 21],
    [-15, -21],
    [-21, -6],
    [21, 6],
    [-24, 12],
    [6, -6, 7],
  ],
];
const point = ([x, z]) => ({ x, z });
// Each map has balanced and attack/defence entry clusters, sampled on the walkable graph.
const entries = [
  [
    [
      [
        [-13.5, 22.5],
        [-15, 22.5],
        [-13.5, 21],
        [-13.5, 24],
        [-12, 22.5],
        [-15, 21],
      ],
      [
        [12, -24],
        [10.5, -24],
        [12, -22.5],
        [13.5, -24],
        [10.5, -22.5],
        [13.5, -22.5],
      ],
    ],
    [
      [
        [-15, 24],
        [-16.5, 24],
        [-15, 22.5],
        [-13.5, 24],
        [-16.5, 22.5],
        [-13.5, 22.5],
      ],
      [
        [12, -16.5],
        [10.5, -16.5],
        [12, -18],
        [13.5, -16.5],
        [10.5, -18],
        [13.5, -18],
      ],
    ],
  ],
  [
    [
      [
        [-13.5, 21],
        [-15, 21],
        [-13.5, 19.5],
        [-13.5, 22.5],
        [-12, 21],
        [-15, 19.5],
      ],
      [
        [13.5, -24],
        [12, -24],
        [13.5, -22.5],
        [15, -24],
        [12, -22.5],
        [15, -22.5],
      ],
    ],
    [
      [
        [-21, 24],
        [-22.5, 24],
        [-21, 22.5],
        [-19.5, 24],
        [-22.5, 22.5],
        [-19.5, 22.5],
      ],
      [
        [7.5, -19.5],
        [6, -19.5],
        [7.5, -21],
        [9, -19.5],
        [6, -21],
        [9, -21],
      ],
    ],
  ],
  [
    [
      [
        [1.5, 13.5],
        [1.5, 15],
        [3, 13.5],
        [0, 15],
        [3, 15],
        [1.5, 16.5],
      ],
      [
        [1.5, -24],
        [0, -24],
        [1.5, -22.5],
        [3, -24],
        [0, -22.5],
        [3, -22.5],
      ],
    ],
    [
      [
        [3, 22.5],
        [1.5, 22.5],
        [3, 21],
        [3, 24],
        [4.5, 22.5],
        [1.5, 21],
      ],
      [
        [1.5, -24],
        [0, -24],
        [1.5, -22.5],
        [3, -24],
        [0, -22.5],
        [3, -22.5],
      ],
    ],
  ],
  [
    [
      [
        [-21, 24],
        [-22.5, 24],
        [-21, 22.5],
        [-19.5, 24],
        [-22.5, 22.5],
        [-19.5, 22.5],
      ],
      [
        [16.5, -22.5],
        [16.5, -21],
        [18, -22.5],
        [18, -24],
        [18, -21],
        [16.5, -19.5],
      ],
    ],
    [
      [
        [-19.5, 21],
        [-21, 21],
        [-19.5, 19.5],
        [-19.5, 22.5],
        [-18, 21],
        [-21, 19.5],
      ],
      [
        [12, -16.5],
        [10.5, -16.5],
        [12, -18],
        [12, -15],
        [13.5, -16.5],
        [10.5, -18],
      ],
    ],
  ],
  [
    [
      [
        [7.5, 24],
        [6, 24],
        [7.5, 22.5],
        [9, 24],
        [6, 22.5],
        [9, 22.5],
      ],
      [
        [6, -18],
        [4.5, -18],
        [6, -19.5],
        [7.5, -18],
        [4.5, -19.5],
        [7.5, -19.5],
      ],
    ],
    [
      [
        [6, -18],
        [4.5, -18],
        [6, -19.5],
        [7.5, -18],
        [4.5, -19.5],
        [7.5, -19.5],
      ],
      [
        [7.5, 24],
        [6, 24],
        [7.5, 22.5],
        [9, 24],
        [6, 22.5],
        [9, 22.5],
      ],
    ],
  ],
  [
    [
      [
        [0, 13.5],
        [-1.5, 13.5],
        [0, 12],
        [0, 15],
        [1.5, 13.5],
        [-1.5, 12],
      ],
      [
        [-4.5, -24],
        [-3, -24],
        [-6, -22.5],
        [-7.5, -24],
        [-4.5, -21],
        [-1.5, -24],
      ],
    ],
    [
      [
        [-4.5, 24],
        [-6, 24],
        [-4.5, 22.5],
        [-3, 24],
        [-6, 22.5],
        [-3, 22.5],
      ],
      [
        [-6, -21],
        [-7.5, -21],
        [-6, -22.5],
        [-6, -19.5],
        [-4.5, -21],
        [-7.5, -22.5],
      ],
    ],
  ],
  [
    [
      [
        [-12, 22.5],
        [-12, 21],
        [-10.5, 22.5],
        [-10.5, 21],
        [-10.5, 24],
        [-12, 19.5],
      ],
      [
        [6, -24],
        [4.5, -24],
        [6, -22.5],
        [7.5, -24],
        [4.5, -22.5],
        [7.5, -22.5],
      ],
    ],
    [
      [
        [-18, 21],
        [-19.5, 21],
        [-18, 19.5],
        [-18, 22.5],
        [-16.5, 21],
        [-19.5, 19.5],
      ],
      [
        [-1.5, -22.5],
        [-3, -22.5],
        [-1.5, -24],
        [-1.5, -21],
        [0, -22.5],
        [-3, -24],
      ],
    ],
  ],
  [
    [
      [
        [-3, 22.5],
        [-4.5, 22.5],
        [-3, 21],
        [-3, 24],
        [-1.5, 22.5],
        [-4.5, 21],
      ],
      [
        [12, -21],
        [10.5, -21],
        [12, -22.5],
        [12, -19.5],
        [13.5, -21],
        [10.5, -22.5],
      ],
    ],
    [
      [
        [-4.5, 22.5],
        [-4.5, 21],
        [-3, 22.5],
        [-3, 21],
        [-3, 24],
        [-4.5, 19.5],
      ],
      [
        [9, -12],
        [7.5, -12],
        [9, -13.5],
        [10.5, -12],
        [7.5, -13.5],
        [6, -12],
      ],
    ],
  ],
];
const entryPoints = (side) =>
  entries[mi][Number(!!config?.site)][side || 0].map(point);
const baseAt = (side) => entryPoints(side)[0];
function elevation(x, z) {
  const ridge = (u, c, w) => smooth(1 - Math.abs(u - c) / w);
  switch (mi) {
    case 0:
      return 2.5 * ridge(x, -23, 12) * ridge(z, 6, 17);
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
  for (const s of [-1, 1]) {
    block(30 * s, 0, 1, 52, i === 1 ? 5 : 2.2, 0);
    block(
      0,
      26 * s,
      60,
      1,
      i === 1 ? 5 : [0, 4, 7].includes(i) && s < 0 ? 1 : 2.4,
      0,
    );
  }
  switch (i) {
    case 0: // İskele, tramway loop and fountain square
      homes([
        [-11, -10, 9, 11],
        [8, -11, 12, 10, 8],
        [-13, 12, 11, 9, 8],
        [9, 11, 10, 10],
        [26, -14, 6, 9],
        [-26, 13, 6, 8],
      ]);
      walls([
        [-14, -21, 2, 8],
        [14, 21, 2, 8],
        [-17, 2, 2, 9],
        [18, -1, 2, 7],
        [22, 17, 7, 1.4],
        [-22, -17, 7, 1.4],
      ]);
      feature(0, 0, 4, 4, 3.7, "fountain");
      feature(23, -2, 2.7, 7, 3.3, "tram");
      crates([
        [-8, 2],
        [8, -2],
        [2, 18],
        [-3, -19],
        [-26, -8],
        [26, 8],
      ]);
      break;
    case 1: // Walled bazaar
      homes([
        [-10, -8, 10, 10, 6],
        [10, -9, 10, 13, 7],
        [-11, 10, 12, 12, 7],
        [10, 10, 10, 11, 6],
        [-24, 15, 5, 8],
        [24, -13, 6, 8],
      ]);
      walls([
        [-4, -6, 2, 2, 4],
        [4, -6, 2, 2, 4],
        [-14, -21, 2, 8],
        [14, 21, 2, 8],
        [-21, -6, 7, 1.5],
        [21, 6, 7, 1.5],
        [8, 0, 2, 3],
        [-8, 0, 2, 3],
      ]);
      feature(0, 1, 4, 4, 2.5, "fountain");
      for (let s of [-1, 1]) feature(26 * s, 21 * s, 5, 6, 9, "tower");
      crates([
        [18, -12],
        [-18, 13],
        [2, 18],
        [-2, -18],
        [26, 2],
        [-26, -2],
      ]);
      break;
    case 2: // Two street entrances around the grocer
      homes([
        [0, 7, 10, 10, 8, 1],
        [-9, 4, 5, 14, 9, 3],
        [4, -4, 10, 7, 7, 5],
        [-25, 7, 8, 16, 8, 4],
        [15, 6, 6, 14, 7, 6],
        [-13, -20, 10, 9, 8, 3],
        [12, -20, 10, 9, 8, 5],
        [-24, 21, 9, 6, 8, 7],
        [23, 21, 11, 7, 8, 4],
      ]);
      walls([
        [-21, -14, 10, 1.5],
        [-11, -8, 1.5, 8],
        [11, -9, 1.5, 9],
        [0, -15, 9, 2],
        [20, 6, 1, 10],
        [-3, 15, 3, 1.5, 1.9],
      ]);
      for (let [u, v, car, cross] of [
        [-21, -11, 2, true],
        [24, -13, 4, true],
        [26, -5, 2, false],
        [7, 15, 1, false],
      ])
        block(
          u,
          v,
          cross ? 4.4 : 2,
          cross ? 2 : 4.4,
          car === 2 ? 2.35 : 1.6,
          2,
          { car, cross },
        );
      crates([
        [-24, -6],
        [-13, -12],
        [-15, 8],
        [16, -4],
      ]);
      break;
    case 3: // Mardin stepped terraces
      homes([
        [-21, 10, 13, 6],
        [-16, -2, 9, 11],
        [-4, -12, 9, 10],
        [5, 2, 10, 12],
        [17, -10, 14, 6],
        [23, 3, 7, 8],
        [-4, 16, 12, 7, 5],
      ]);
      walls([
        [-14, 21, 2, 8],
        [14, -21, 2, 8],
        [0, 8, 20, 1.6],
        [-24, -15, 2, 12],
        [14, 18, 13, 2],
        [3, -19, 8, 2],
      ]);
      crates([
        [-16, -17],
        [20, 14],
        [15, -1],
        [-24, 1],
        [-5, 3],
      ]);
      break;
    case 4: // İzmir, clock plaza enclosed by two arcades
      homes([
        [0, 15, 15, 5],
        [0, -15, 15, 5],
        [-11, -6, 8, 10],
        [-12, 8, 6, 6],
        [12, 8, 8, 7],
        [22, -14, 8, 9],
        [-23, 16, 7, 8],
      ]);
      walls([
        [-16, 0, 2, 7],
        [-10, -12, 6, 1.5],
        [17, -10, 6, 1.5],
        [16, -4, 2, 12],
        [7, -5, 2, 10],
        [-2, 6, 8, 2],
        [21, 4, 8, 2],
        [-22, -6, 7, 2],
      ]);
      feature(0, 0, 4, 4, 12, "clock");
      crates([
        [-12, -18],
        [13, 18],
        [23, 10],
        [-24, -15],
        [0, -9],
      ]);
      break;
    case 5: // Cappadocia, basalt caps and cut rock corridors
      homes([
        [-11, -13, 10, 11],
        [12, 13, 10, 11],
        [-15, -1, 12, 6],
        [16, 1, 10, 6],
        [-24, 9, 6, 12],
        [25, -9, 6, 12],
      ]);
      for (let [u, v, r] of [
        [0, 0, 5],
        [-5, 11, 4],
        [6, -10, 4],
        [-21, -13, 5],
        [22, 13, 5],
        [-9, 18, 5],
        [9, -18, 5],
      ])
        feature(u, v, r, r, 10, "cone");
      walls([
        [12, 20, 2, 5],
        [-12, -20, 2, 5],
        [-5, -3, 2, 9],
        [5, 3, 2, 9],
      ]);
      crates([
        [-15, 14],
        [17, -15],
        [-24, -4],
        [25, 5],
      ]);
      break;
    case 6: // Valley cut under timber bridge
      homes([
        [-21, 12, 10, 6],
        [21, -12, 10, 6],
        [-10, -11, 8, 14],
        [10, 11, 8, 14],
        [-10, 5, 8, 8],
        [10, -5, 8, 8],
      ]);
      walls([
        [-5, 0, 2, 15],
        [5, 0, 2, 15],
        [-14, 21, 2, 8],
        [14, -21, 2, 8],
        [-21, -2, 9, 2],
        [21, 2, 9, 2],
        [0, 15, 6, 2],
        [0, -15, 6, 2],
      ]);
      crates([
        [-24, -12],
        [24, 12],
        [-19, 5],
        [19, -5],
        [2, 6],
        [-2, -6],
      ]);
      break;
    case 7: // Kaleiçi lanes wind round the marina
      homes([
        [-14, -12, 6, 12],
        [16, 13, 8, 9],
        [-11, 6, 12, 8],
        [15, -7, 8, 13],
        [0, -6, 4, 11],
        [-24, 2, 6, 6],
        [26, -7, 6, 8],
        [-10, 19, 10, 7],
      ]);
      walls([
        [8, 21, 1.5, 8],
        [-7, -21, 2, 8],
        [3, 6, 11, 2],
        [-21, -14, 7, 2],
        [22, 13, 4, 2],
        [6, -16, 7, 2],
        [-5, -2, 8, 2],
      ]);
      feature(2, 14, 4, 4, 6, "tower");
      crates([
        [-24, 16],
        [22, -19],
        [-17, -2],
        [16, 2],
        [6, -5],
      ]);
      break;
  }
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
    map.repeat.set(w / 3.5, d / 3.5);
    map.needsUpdate = true;
    let surface = new T.Mesh(
      mesh,
      new T.MeshLambertMaterial({
        map,
        color: [
          0xffe8ce, 0xffdeac, 0xffe4ca, 0xffc28a, 0xffedcd, 0xffba89, 0xb6d2c0,
          0xffd6ac,
        ][i],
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

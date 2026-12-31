// Positions in metres. Each arena uses its own entrances, districts and crossing.
const theme = (i) => [1, 6, 3, 0][i - 8] ?? i;
const routes25 = [
  // spawn, first objective, alternate entry, overhead crossing
  [
    [0, 21],
    [-9, 0],
    [0, -6],
    [0, 0, 24],
  ],
  [
    [-24, 0],
    [-3, -18],
    [0, 9],
    [0, 0, 7],
  ],
  [
    [-24, 19.5],
    [-21, -10.5],
    [12, 3],
    [9, -4, 7],
  ],
  [
    [0, 21],
    [-22.5, 3],
    [0, 0],
    [0, 0, 11],
  ],
  [
    [24, 18],
    [-15, 13.5],
    [9, -9],
    [-12, -5, 6],
  ],
  [
    [-24, -15],
    [-12, 15],
    [6, -3],
    [0, 0, 7],
  ],
  [
    [-24, 9],
    [6, 16.5],
    [0, -12],
    [0, 0, 16],
  ],
  [
    [15, -21],
    [-21, -6],
    [6, 9],
    [12, 3, 7],
  ],
  [
    [-24, -18],
    [-22.5, 10.5],
    [9, 0],
    [0, 0, 10],
  ],
  [
    [0, 21],
    [-18, -4.5],
    [12, 12],
    [-9, 0, 6],
  ],
  [
    [-24, 0],
    [6, -18],
    [-9, 9],
    [0, 0, 9],
  ],
  [
    [21, -21],
    [-21, -7.5],
    [12, 6],
    [0, 12, 6],
  ],
];
const layouts = routes25.map(([p, a, f, b]) => [
  p,
  p.map((v) => -v),
  a,
  a.map((v) => -v),
  f,
  b,
]);
function districts(i, block) {
  const pair = (rows, fn) => {
    for (const row of rows)
      for (const s of [-1, 1]) {
        let [x, z, ...args] = row;
        fn(x * s, z * s, ...args);
      }
  };
  const houses = (rows) =>
    pair(rows, (x, z, w, d, h = 7, t) =>
      block(x, z, w, d, h, 7, i === 2 ? { tile: t ?? 1 } : {}),
    );
  const walls = (rows) =>
    pair(rows, (x, z, w, d, h = 2.65) => block(x, z, w, d, h, 0));
  const shops = (rows) =>
    pair(rows, (x, z, w, d, type = "awning", skin = 9) =>
      block(x, z, w, d, 2.35, 2, { type, skin }),
    );
  const center = (kind, w, d, h) => block(0, 0, w, d, h, 2, { kind });
  const land = (kind, rows) =>
    pair(rows, (x, z, w, d, h) => block(x, z, w, d, h, 2, { kind }));
  if (!i) {
    floorZones = [[0, 0, 26, 52]];
    for (const s of [-1, 1]) {
      block(s * 21.5, 0, 18, 52, 1, 0, { sea: true });
      block(0, s * 26, 26, 1, 1, 0, { sea: true });
      for (const z of [-8, 8]) block(s * 5, z, 1, 9, 3.5, 0, { cabin: true });
    }
    pair(
      [
        [0, 16, 9, 2],
        [10.6, 9, 3.8, 2],
        [-11.1, 16, 2.6, 4.4],
        [2.8, 5, 3, 1.8],
      ],
      (x, z, w, d) => block(x, z, w, d, 2.55, 0, { cargo: true }),
    );
    shops([[0, 1.3, 2.7, 2.6, "locker", 12]]);
    return;
  }
  walls([
    [30, 0, 1, 52, i === 1 ? 5 : 2.5],
    [0, 26, 60, 1, i === 1 ? 5 : 2.5],
  ]);
  switch (i) {
    case 8:
      houses([
        [-23, -7, 8, 5, 6],
        [-8, -18, 7, 9, 7],
        [15, -12, 5, 8, 6],
        [9, 6, 6, 8, 5],
      ]);
      walls([
        [-14, -9, 2, 8, 3],
        [-17, 5, 11, 2, 3],
        [0, 17, 2, 10, 3],
      ]);
      shops([
        [-23, 20, 8, 3],
        [-6, 12, 5, 2],
        [24, -16, 5, 2],
      ]);
      land("squareTower", [[-10, 1, 4, 4, 13]]);
      break;
    case 9:
      houses([
        [0, 13, 12, 5, 6],
        [15, 15, 7, 12, 7],
        [-11, 5, 6, 8, 5],
        [24, -14, 11, 8, 7],
        [25, 5, 9, 5, 6],
      ]);
      walls([
        [11, 22, 2, 7],
        [-18, 9, 9, 2],
        [8, -12, 2, 10],
        [19, 0, 9, 1.6],
        [0, -6, 8, 1.5],
      ]);
      shops([
        [22, 17, 5, 3],
        [-20, 14, 5, 2],
      ]);
      center("fountain", 4, 4, 3);
      break;
    case 10:
      houses([
        [-16, 0, 6, 14, 5],
        [-23, 15, 13, 6, 7],
        [-8, -17, 7, 12, 6],
        [13, -8, 6, 6, 5],
      ]);
      walls([
        [0, -12, 12, 2],
        [20, -12, 2, 8],
        [-13, 10, 10, 2],
        [14, 21, 2, 9],
        [7, 3, 2, 10],
      ]);
      shops([
        [-23, -10, 6, 2.5],
        [8, -23, 6, 2.5],
      ]);
      land("arch25", [[22, 9, 4, 4, 6]]);
      break;
    case 11:
      houses([
        [19, -12, 9, 4, 6],
        [9, -18, 5, 8, 8],
        [23, 2, 9, 5, 7],
        [-12, -7, 5, 5, 6],
        [6, -3, 4, 5, 6],
      ]);
      walls([
        [14, -2, 2, 8],
        [-19, -17, 8, 1.6],
        [0, -20, 2, 7],
      ]);
      shops([
        [-10, -15, 6, 3],
        [25, 7, 6, 2],
        [-10, 4, 4, 2],
      ]);
      center("well26", 4.4, 4.4, 5);
      break;

    case 1: // basalt bastions and two market courts
      walls([
        [-17, 0, 2, 15, 4],
        [-12, -12, 13, 2, 4],
        [-8, 7, 2, 13, 3.8],
        [8, -22, 2, 7, 4],
      ]);
      land("tower", [
        [-16, 8, 5, 5, 6],
        [-10, -12, 5, 5, 6],
        [25, 21, 8, 8, 8],
      ]);
      houses([
        [-5, 22, 13, 7, 6],
        [24, -14, 11, 7, 6],
      ]);
      shops([
        [-3, -12, 5, 2.5, "gate", 16],
        [-22, 16, 6, 3, "gate", 16],
        [13, 2, 4, 3, "gate", 16],
      ]);
      break;
    case 2: // apartment doglegs, service court and parked minibuses
      houses([
        [-25, 8, 9, 8, 9, 3],
        [-10, 17, 6, 9, 6, 5],
        [-10, 3, 8, 10, 8, 0],
        [0, -6, 5, 7, 10, 4],
        [-13, -16, 7, 11, 6, 1],
        [24, 0, 11, 5, 5, 3],
      ]);
      pair(
        [
          [-21, 14, 4.6, 2.1, 2],
          [-4, 16, 2.1, 4.6, 4],
          [14, -6, 2.1, 4.6, 2],
        ],
        (x, z, w, d, car) =>
          block(x, z, w, d, car === 2 ? 2.3 : 1.55, 2, { car, cross: w > d }),
      );
      shops([
        [-15, 8, 5, 2.4],
        [-24, -19, 7, 3],
        [-6, -8, 4, 2.5],
      ]);
      break;
    case 3: // steep switchbacks with a covered north/south shortcut
      houses([
        [0, 13, 17, 5, 5],
        [14, 5, 5, 13, 7],
        [23, -10, 13, 5, 6],
        [-10, 1, 6, 7, 5],
        [25, 20, 10, 11, 6],
      ]);
      walls([
        [12, 18, 2, 10],
        [19, -15, 13, 2],
        [5, 6, 6, 1.5],
        [-24, -1, 10, 1.7],
      ]);
      shops([
        [21, 15, 6, 2],
        [-6, 8, 6, 2],
      ]);
      break;
    case 4: // tram loop around clock plaza
      houses([
        [24, 8, 11, 5, 6],
        [10, 19, 6, 13, 8],
        [7, 6, 6, 6, 5],
        [-22, 21, 15, 9, 6],
      ]);
      land("tram", [[16, -4, 2.8, 7, 3]]);
      center("clock", 4, 4, 11);
      shops([
        [16, 15, 3, 2, "kiosk"],
        [-7, 15, 4, 3, "kiosk"],
        [2, 12, 4, 3, "kiosk"],
      ]);
      walls([
        [23, -10, 13, 1.5],
        [-12, 4, 9, 1.6],
        [0, 22, 1.5, 7],
      ]);
      break;
    case 5: // winding canyon with split rock spires
      land("cone", [
        [-15, -12, 6, 6, 10],
        [-7, -6, 4, 4, 9],
        [-21, 9, 6, 6, 9],
        [3, 18, 7, 7, 10],
        [25, -1, 8, 8, 10],
      ]);
      shops([
        [-24, -7, 10, 2, "rock", 22],
        [-13, 2, 4, 3, "rock", 22],
        [-7, 11, 3.5, 3, "rock", 22],
        [-10, -22, 5, 6, "rock", 22],
      ]);
      houses([
        [-24, 21, 11, 9, 4],
        [15, 23, 8, 5, 4],
      ]);
      walls([
        [-15, -5, 3, 9],
        [-3, -15, 2, 9],
      ]);
      break;
    case 6: // ravine, log houses and forest track
      houses([
        [-17, 7, 6, 12, 5],
        [-8, 19, 7, 13, 5],
        [11, 1, 8, 7, 6],
        [-23, -15, 13, 8, 6],
      ]);
      shops([
        [-14, 16, 5, 3, "pine", 23],
        [20, -2, 6, 3, "pine", 23],
        [6, 9, 5, 3, "pine", 23],
        [-7, -11, 5, 4, "pine", 23],
      ]);
      walls([
        [0, 21, 2, 9],
        [19, 9, 8, 2],
        [26, 19, 7, 2],
      ]);
      break;
    case 7: // marina, arcaded courtyard and zigzag alleys
      houses([
        [13, -13, 10, 4, 7],
        [24, -5, 10, 9, 5],
        [3, -17, 4, 10, 6],
        [-10, -5, 7, 9, 6],
        [-21, 13, 8, 6, 7],
      ]);
      walls([
        [24, -17, 2, 5],
        [6, 6, 1.8, 9],
        [14, 8, 6, 2],
        [22, 0, 15, 1.6],
      ]);
      center("fountain", 4, 4, 3);
      shops([
        [-14, -15, 6, 3, "kiosk"],
        [11, -4, 6, 3, "kiosk"],
      ]);
      break;
  }
}

// Local architecture. Ground-level solids use the same footprints as the route graph.
function district26(i, box) {
  const cream = 0xe6d4b0,
    black = 0x363638,
    wood = 0x51352b,
    iron = 0x273b45,
    gold = 0xd5a146,
    white = 0xf7ecd3;
  function mesh(geo, x, y, z, color) {
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  const cyl = (x, y, z, r, b, h, color, n = 12) =>
    mesh(new T.CylinderGeometry(r, b, h, n), x, y, z, color);
  const dome = (x, y, z, r, c) =>
    mesh(new T.SphereGeometry(r, 20, 10, 0, pi * 2, 0, pi / 2), x, y, z, c);
  function canopy(x, y, z, size) {
    cyl(x, y + 2.3, z, 0.16, 0.31, 4.6, wood, 8);
    for (let j = 0; j < 4; j++) {
      let a = j * 1.57;
      const crown = mesh(
        new T.DodecahedronGeometry(size * (1 - j * 0.055), 0),
        x + cos(a) * size * 0.51,
        y + 4.3 + j * 0.48,
        z + sin(a) * size * 0.56,
        [0x427039, 0x73a047, 0x527b32, 0x829b39][j],
      );
      crown.scale.y = 0.84;
    }
  }
  function finial(x, y, z) {
    cyl(x, y + 0.45, z, 0.025, 0.083, 1, gold);
    cyl(x, y + 0.9, z, 0.18, 0.12, 0.24, gold);
  }
  for (const b of blocks) {
    const { x, z, h, w, d, k, kind } = b,
      y = groundAt(b);
    if (kind === "squareTower") {
      box(x, y + 2, z, 4, 4, 4, 0x948274, 16, 2, 2);
      for (let j = 0; j < 9; j++) {
        box(x, y + 4.5 + j, z, 2.18, 1, 2.18, 0x625c59, 16);
        box(x, y + 4 + j, z, 2.2, 0.1, 2.2, cream);
      }
      for (let s of [-1, 1])
        for (let j of [-0.48, 0.48])
          box(x + j, y + 11, z + s * 1.105, 0.23, 0.74, 0.04, 0x141d24);
      box(x, y + 13, z, 2.86, 0.47, 2.86, cream);
      cyl(x, y + 14, z, 0.82, 0.92, 1.84, black, 8);
      cyl(x, y + 16.4, z, 0.05, 1, 3.4, 0x53535a);
      finial(x, y + 18, z);
    }
    if (kind === "arch25") {
      box(x, y + 2.8, z, 4, 6, 4, 0xf6e9c8, 1, 2, 3);
      for (let j of [1, 5, 6]) box(x, y + j, z, 4.3, 0.22, 4.3, cream);
      dome(x, y + 6.1, z, 2, 0xb59269);
      finial(x, y + 8, z);
    }
    if (kind === "well26") {
      cyl(x, y + 0.32, z, 2.24, 2.2, 0.66, cream, 8);
      cyl(x, y + 0.68, z, 2, 2, 0.09, 0x319daf);
      cyl(x, y + 1.39, z, 1.1, 1.3, 2.2, white, 8);
      for (let j = 0; j < 8; j++) {
        const a = (pi * j) / 4;
        cyl(x + 1.85 * cos(a), y + 1.9, z + 1.85 * sin(a), 0.1, 0.14, 3, cream);
      }
      cyl(x, y + 3.4, z, 2.68, 2.7, 0.32, wood, 8);
      dome(x, y + 3.56, z, 2.36, 0x627583);
      finial(x, y + 5.9, z);
    }
    if (k === 7) {
      if (i === 8 && x * z < 0) {
        dome(x, y + h + 0.2, z, Math.min(w, d) * 0.46, 0x767c81);
        finial(x, y + h + 0.2 + Math.min(w, d) * 0.46, z);
      }
      if (i === 11 && Math.abs(x) > 20) {
        canopy(x + w * 0.45, y, z, 2.7);
      }
      if (i === 9 || i === 10) {
        const beam = i === 9 ? wood : 0xc9ab7f;
        const levels = Math.max(1, Math.floor(h / 2.6));
        box(x, y + h / 2, z, w + 0.06, h, d + 0.06, i === 9 ? white : 0xf5e6ce);
        for (const side of [-1, 1])
          for (const flip of [0, 1]) {
            const width = flip ? d : w,
              depth = flip ? w : d,
              n = Math.max(2, Math.floor(width / 2));
            function trim(u, v, l, r, c, o = 0.11) {
              box(
                x + (flip ? side * (depth / 2 + o) : u),
                y + v,
                z + (flip ? u : side * (depth / 2 + o)),
                flip ? 0.12 : l,
                r,
                flip ? l : 0.12,
                c,
              );
            }
            for (let j = 0; j <= levels; j++)
              trim(0, (j * h) / levels, width + 0.36, 0.19, beam, 0.14);
            for (let j = 0; j <= n; j++)
              trim((j / n - 0.5) * width, h / 2, 0.15, h, beam, 0.12);
            for (let j = 0; j < n; j++)
              for (let f = 0; f < levels; f++) {
                const u = ((j + 0.5) / n - 0.5) * width,
                  v = ((f + 0.52) * h) / levels;
                trim(u, v, 1.04, 1.6, beam);
                trim(u, v, 0.83, 1.35, 0x2b434a, 0.14);
                trim(u, v, 0.064, 1.4, cream, 0.18);
                trim(u, v + 0.22, 0.86, 0.062, cream, 0.18);
                trim(u, v - 0.83, 1.25, 0.11, beam, 0.22);
              }
          }
        if (i === 10) {
          box(x, y + h + 0.5, z, 1.8, 1.1, 1.36, 0xeee2c9);
          cyl(x, y + h + 1.35, z, 0.038, 0.07, 2.3, iron);
        }
      }
    }
  }
  if (i === 8 || i === 10) {
    const b = bridges[0],
      layers = i === 8 ? 16 : 12;
    for (const side of [-1, 1]) {
      const z = b.z + (side * b.d) / 2;
      for (let j = 0; j < layers; j++) {
        const h = (j * 1.7) / layers,
          r = 3.88 * Math.sqrt(Math.max(0, 1 - (h / 1.7) ** 2)),
          w = 4.62 - r;
        for (let s of [-1, 1])
          box(
            s * (r + w / 2),
            b.y - 1.7 + h,
            z,
            w,
            1.7 / layers + 0.012,
            0.8,
            i === 8 && j % 2 ? black : cream,
          );
      }
      for (let j = 0; j < 24; j++) {
        const a = (pi * (j + 0.5)) / 24;
        const m = mesh(
          new T.BoxGeometry(0.52, 0.7, 0.86),
          4.12 * cos(a),
          b.y - 1.65 + 1.75 * sin(a),
          z,
          i === 8 && j % 2 ? cream : black,
        );
        m.rotation.z = a - pi / 2;
      }
    }
  }
  for (const s of [-1, 1]) {
    if (i === 11 || i === 8) {
      let x = s * 16,
        z = s * 31;
      box(x, 3, z, 12, 7, 10, cream, 1, 4, 2);
      dome(x, 6.5, z, 5.7, 0x75858b);
      finial(x, 12.2, z);
      x += s * 6;
      cyl(x, 8, z, 0.67, 1, 18, cream);
      cyl(x, 13, z, 1.36, 0.95, 0.85, white);
      cyl(x, 19, z, 0.03, 0.83, 4, 0x445467);
      finial(x, 21, z);
    }
    for (let n = -2; n <= 2; n++) {
      const x = n * 12,
        z = 26.8 * s,
        y = elevation(x, z);
      if (i === 10) {
        cyl(x, y + 3, z, 0.16, 0.37, 6.5, wood);
        for (let k = 0; k < 9; k++) {
          let a = (2 * pi * k) / 9;
          let l = mesh(
            new T.SphereGeometry(1, 7, 4),
            x + 1.6 * sin(a),
            y + 5.92,
            z + 1.6 * cos(a),
            0x577638,
          );
          l.scale.set(0.47, 0.24, 2.12);
          l.rotation.y = a;
        }
      } else canopy(x, y, z, i === 11 ? 3.7 : 2.3);
    }
  }
}

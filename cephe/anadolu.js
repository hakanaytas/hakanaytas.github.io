// Every row defines a visual theme, player clusters, sites and a flanking waypoint.
const theme = (i) => [0, 1, 2, 3, 4, 5, 6, 7, 6, 0, 0, 1, 4, 5, 1, 5, 6, 1][i];
for (const [city, title, sky, tint, A, B, sp, op, a, b, flank] of [
  [
    "ÇANAKKALE",
    "Çanakkale Mevzisi",
    "#a4cae5",
    "#c69863",
    "Siper",
    "Sırt",
    [-24, 21],
    [24, -21],
    [-18, -9],
    [18, 9],
    [0, -12],
  ],
  [
    "İSTANBUL",
    "Galata Kulesi",
    "#8ecbff",
    "#ffc577",
    "Yokuş",
    "Pasaj",
    [0, 21],
    [0, -21],
    [-21, 0],
    [21, 0],
    [9, 0],
  ],
  [
    "İSTANBUL",
    "Kız Kulesi",
    "#8acbde",
    "#edb574",
    "İskele",
    "Fener",
    [-24, 0],
    [24, 0],
    [-9, -9],
    [9, 9],
    [0, -9],
  ],
  [
    "İSTANBUL",
    "Nargile Kafe",
    "#42364b",
    "#bb793a",
    "Şadırvan",
    "Loca",
    [-24, -18],
    [24, 18],
    [-18, 12],
    [18, -12],
    [0, 9],
  ],
  [
    "ANKARA",
    "AVM Otoparkı",
    "#435969",
    "#d6b779",
    "Asansör",
    "Rampa",
    [24, -21],
    [-24, 21],
    [-21, -12],
    [21, 12],
    [0, 6],
  ],
  [
    "ŞIRNAK",
    "Hudut Karakolu",
    "#a2cce4",
    "#e6ac62",
    "Kayalık",
    "Avlu",
    [-21, 21],
    [21, -21],
    [-21, -6],
    [21, 6],
    [0, -12],
  ],
  [
    "DİYARBAKIR",
    "On Gözlü Köprü",
    "#98c5eb",
    "#c4935e",
    "Batı kıyısı",
    "Doğu kıyısı",
    [-25.5, 15],
    [25.5, -15],
    [-21, -9],
    [21, 9],
    [0, 0],
  ],
]) {
  maps.push([title, sky, tint, A, B]);
  places.push(city);
  layouts.push([sp, op, a, b, flank, [0, 0, 6]]);
}
function newPlan(i, block) {
  bridges = [];
  const rows = (arr, k = 0, kind = "") =>
    arr.forEach(([x, z, w, d, h = 3]) =>
      block(x, z, w, d, h, k, { type: kind }),
    );
  const homes = (arr) => rows(arr, 7),
    crates = (arr) =>
      rows(
        arr.map((v) => [...v, 2, 2, 2]),
        4,
      );
  if (i === 10 || i === 14) {
    const depth = i === 10 ? 29 : 16;
    floorZones = [
      [-22.5, 0, 15, 52],
      [22.5, 0, 15, 52],
      [0, 0, 30, depth],
    ];
    for (let s of [-1, 1]) {
      block(0, (s * (26 + depth / 2)) / 2, 30, 26 - depth / 2, 1, 0, {
        water: true,
      });
      block(s * 30, 0, 1, 52, 1, 0);
      block(s * 22.5, s * 26, 15, 1, 1, 0);
      block(s * 22.5, -s * 26, 15, 1, 1, 0);
    }
  } else
    for (let s of [-1, 1]) {
      block(30 * s, 0, 1, 52, 5, 0);
      block(0, 26 * s, 60, 1, 5, 0);
    }
  switch (i) {
    case 8:
      rows(
        [
          [-24, 12, 12, 4],
          [-11, 18, 4, 14],
          [1, 14, 12, 5],
          [12, 18, 4, 15],
          [23, 17, 13, 3],
          [-21, 2, 16, 4],
          [-3, 4, 4, 12],
          [10, 1, 11, 4],
          [24, -2, 11, 4],
          [-23, -17, 14, 5],
          [-11, -11, 4, 12],
          [2, -18, 11, 4],
          [13, -12, 4, 8],
          [22, -13, 7, 3],
        ],
        0,
        "earth",
      );
      crates([
        [-20, 7],
        [4, -6],
        [20, 4],
        [-5, -21],
      ]);
      break;
    case 9:
      homes([
        [-14, -14, 11, 12, 10],
        [15, 14, 11, 12, 8],
        [13, -15, 10, 13, 9],
        [-15, 15, 10, 11, 9],
        [-26, 7, 6, 11, 11],
        [26, -7, 6, 11, 9],
        [-3, 13, 5, 5, 6],
        [3, -13, 5, 5, 6],
      ]);
      rows([[0, 0, 9, 9, 20]], 0, "galata");
      rows([
        [-13, 3, 6, 2],
        [13, -3, 6, 2],
        [-22, -14, 2, 8],
        [22, 14, 2, 8],
      ]);
      crates([
        [-7, -5],
        [7, 5],
        [5, 17],
        [-5, -17],
      ]);
      break;
    case 10:
      rows([[0, 0, 8, 8, 16]], 0, "maiden");
      homes([
        [-23, -16, 8, 12, 5],
        [23, 16, 8, 12, 5],
        [-23, 17, 10, 8, 5],
        [23, -17, 10, 8, 5],
      ]);
      rows([
        [-17, -3, 4, 10],
        [17, 3, 4, 10],
        [5, -9, 2, 7],
        [-5, 9, 2, 7],
        [-11, 4, 5, 2],
        [11, -4, 5, 2],
      ]);
      crates([
        [-19, 7],
        [19, -7],
        [-5, -6],
        [5, 6],
      ]);
      break;
    case 13:
      homes([
        [-16, 12, 15, 6, 5],
        [16, -12, 15, 6, 5],
        [4, 6, 8, 7, 5],
        [-5, -6, 8, 7, 6],
      ]);
      rows([
        [-24, 2, 11, 3],
        [-11, -16, 3, 11],
        [24, -2, 11, 3],
        [11, 16, 3, 11],
        [-5, 18, 3, 13],
        [5, -18, 3, 13],
      ]);
      rows(
        [
          [-24, -18, 6, 6, 9],
          [24, 18, 6, 6, 9],
        ],
        0,
        "watch",
      );
      crates([
        [0, 0],
        [-14, 1],
        [14, -1],
        [2, 15],
        [-2, -15],
      ]);
      break;
    case 14:
      homes([
        [-21, 5, 9, 6, 5],
        [21, -5, 9, 6, 5],
        [-24, -18, 9, 6, 6],
        [24, 18, 9, 6, 6],
      ]);
      rows([
        [-11, -4, 2, 7, 2.2],
        [0, 2, 3, 5, 2.4],
        [11, 4, 2, 7, 2.2],
      ]);
      crates([
        [-6, 4],
        [6, -4],
        [-17, 16],
        [17, -16],
        [-24, -4],
        [24, 4],
      ]);
      break;
  }
}
function landmarks(i, box) {
  const brass = 0xd29847,
    slate = 0x28333b,
    cream = 0xf6ddb4;
  scenery(i, box);
  function cyl(x, y, z, r, R, h, col, n = 16) {
    let o = new T.Mesh(
      new T.CylinderGeometry(r, R, h, n),
      new T.MeshStandardMaterial({ color: col }),
    );
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
    return o;
  }
  if ([10, 14].includes(i)) {
    const water = new T.Mesh(
      new T.PlaneGeometry(136, 136, 70, 70),
      new T.MeshPhongMaterial({
        color: i === 14 ? 0x166d78 : 0x1a729d,
        flatShading: true,
        shininess: 52,
      }),
    );
    water.geometry.rotateX(-pi / 2);
    water.position.y = -1.2;
    scene.userData.sea = water;
    scene.add(water);
    const dz = i === 10 ? 14.5 : 8;
    for (let s of [-1, 1]) {
      for (let x = -14.5; x < 15; x++)
        box(
          x,
          elevation(x, 0) + 0.36,
          dz * s,
          1,
          0.73,
          0.32,
          i === 14 ? 0x544f48 : cream,
          1,
        );
      for (let k = 0; k < 10; k++) {
        let x = -13.5 + 3 * k,
          y = elevation(x, 0);
        if (i === 14) {
          box(x - 1.45, (y - 1.45) / 2, 0, 0.36, y + 1.65, 16, 0x464442, 1);
          for (let j = 0; j < 13; j++) {
            let a = (pi * j) / 12;
            box(
              x + 1.35 * cos(a),
              y - 1.65 + 1.3 * sin(a),
              s * 7.94,
              0.43,
              0.46,
              0.32,
              0x877864,
              1,
            );
          }
        }
        box(x, y - 0.2, s * (dz - 0.1), 3.12, 0.53, 0.35, 0x625d53, 1);
      }
    }
  }
  for (let b of blocks) {
    const { x, z, w, d, h, type, car } = b,
      y = groundAt(b);
    if (type === "galata" || type === "maiden") {
      const gal = type === "galata",
        r = gal ? 5.1 : 3.05,
        H = gal ? 15 : 10;
      box(x, y + 2, z, w, 4, d, cream, 1, 4, 2);
      cyl(
        x,
        y + H / 2,
        z,
        r * 0.98,
        r,
        H,
        gal ? 0xb29b82 : cream,
        gal ? 32 : 8,
      );
      for (let t of [4, 7, H - 1, H])
        cyl(x, y + t, z, r + 0.25, r + 0.25, 0.31, slate);
      for (let n = 0; n < 16; n++) {
        let a = (n * pi) / 8;
        for (let t of [5.6, H - 2.2])
          cyl(
            x + r * 0.98 * cos(a),
            y + t,
            z + r * 0.98 * sin(a),
            0.36,
            0.36,
            1.34,
            0x233340,
            10,
          );
        cyl(
          x + (r + 0.3) * cos(a),
          y + H + 0.45,
          z + (r + 0.3) * sin(a),
          0.065,
          0.065,
          1,
          brass,
          6,
        );
      }
      cyl(x, y + H + 0.95, z, r + 0.5, r + 0.5, 0.14, slate);
      cyl(x, y + H + 1.5, z, r * 0.8, r * 0.84, 2.6, cream);
      cyl(x, y + H + (gal ? 6 : 4), z, 0.08, r, gal ? 7 : 3, slate, 32);
      let top = y + H + (gal ? 9.5 : 5.5);
      cyl(x, top + 1, z, 0.045, 0.09, 3, brass);
      box(x + 0.9, top + 1.9, z, 1.8, 1, 0.05, 0xcd1d28);
      if (!gal) {
        box(x, y + 4.1, z, 8.4, 0.25, 8.4, 0xb04224);
        for (let s of [-1, 1])
          for (let j of [-2, 0, 2])
            box(x + j, y + 2, z + 4.04 * s, 0.96, 1.7, 0.12, slate);
      }
    }
    if (type === "watch") {
      box(x, y + 4.5, z, w, 9, d, 0xb6a17a, 1);
      box(x, y + 9, z, 6.25, 1.4, 6.25, slate);
      box(x, y + 10, z, 7, 0.5, 7, 0x7a7246);
    }
    if (type === "earth") {
      let count = Math.ceil(Math.max(w, d) / 1.1);
      for (let j = 0; j < count; j++) {
        let t = (j + 0.5) / count - 0.5,
          X = x + (w > d ? t * w : 0),
          Z = z + (d > w ? t * d : 0),
          Y = elevation(X, Z);
        box(
          X,
          Y + 0.74,
          Z,
          w > d ? w / count + 0.01 : w + 0.12,
          4.15,
          w > d ? d + 0.12 : d / count + 0.01,
          0x815534,
          1,
        );
        for (let side of [-1, 1]) {
          box(
            X + (w > d ? 0 : (side * w) / 2),
            Y + 1.35,
            Z + (w > d ? (side * d) / 2 : 0),
            0.2,
            3.3,
            0.2,
            0x4e3321,
          );
          box(
            X + (w > d ? 0 : side * (w / 2 - 0.24)),
            Y + 3.1,
            Z + (w > d ? side * (d / 2 - 0.24) : 0),
            w > d ? 1.05 : 0.61,
            0.39,
            w > d ? 0.61 : 1.05,
            0xb5a175,
            1,
          );
        }
      }
    }
    if (car) {
      box(
        x,
        0.69,
        z,
        2.2,
        0.85,
        4.5,
        [0, 0xd8dee0, 0xb93124, 0x2f455d, 0xdab028][car],
      );
      box(x, 1.38, z, 1.94, 0.65, 2.9, 0x173345);
      box(x, 1.74, z, 2, 0.11, 3, 0xdedbd2);
      for (let s of [-1, 1])
        for (let q of [-1, 1]) {
          cyl(
            x + s * 1.04,
            0.4,
            z + q * 1.4,
            0.4,
            0.4,
            0.26,
            0x191c20,
          ).rotation.z = pi / 2;
          box(
            x + s * 0.7,
            0.8,
            z + q * 2.26,
            0.45,
            0.23,
            0.08,
            q > 0 ? 0xf04a30 : cream,
          );
        }
    }
  }
  if (i === 13 || i === 8)
    for (let n = 0; n < 21; n++) {
      let a = (2 * pi * n) / 21;
      cyl(
        48 * cos(a),
        2,
        48 * sin(a),
        1,
        15,
        12 + (n % 5) * 4,
        i === 13 ? 0x887765 : 0x536345,
        7,
      );
    }
}

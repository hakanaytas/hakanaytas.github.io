// Positions in metres. Each arena uses its own entrances, districts and crossing.
const theme = (i) => i;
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

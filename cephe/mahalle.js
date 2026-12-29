// Coordinates are in metres. Collision, radar, navigation and both renderers share these shapes.
function districtPlan(i) {
  const out = [];
  function home(x, z, w, d, h, tile) {
    out.push({ x, z, w, d, h, k: 7, tile });
  }
  function car(x, z, car = 1, cross = false) {
    out.push({
      x,
      z,
      w: cross ? 4.3 : 1.85,
      d: cross ? 1.85 : 4.3,
      h: car === 2 ? 2.36 : 1.55,
      k: 5,
      car,
      cross,
    });
  }
  if (i === 2) {
    // Plaster wall, setback courtyard and adjacent apartment
    home(3.65, 4.85, 0.35, 3.7, 3.05, 0);
    out.push({
      x: 6.36,
      z: 4.54,
      w: 1.46,
      d: 3.35,
      h: 2.1,
      k: 1,
      stairs: true,
    });
    home(6.7, 1.1, 6.4, 3.4, 6.7, 1);
    home(8.7, 6.1, 3.2, 6.6, 6.7, 1);
    home(6.9, 9.15, 6.8, 0.5, 3, 2);
    home(6.5, 13, 7, 6.9, 11.6, 3);
    home(-6.2, 6, 6, 7, 6.6, 4);
    home(-6.2, 12.9, 6, 6.8, 9, 5);
    home(-7.5, -4, 7, 6, 8.3, 7);
    home(-7.5, -13.4, 7, 5.5, 13, 3);
    home(6.1, -6.55, 6.4, 5.6, 8.2, 6);
    home(8, -13.8, 10.2, 5, 12, 2);
    home(-15.4, 9.6, 5, 10, 12, 3);
    home(-15.8, -9.1, 4.4, 9, 7, 1);
    home(15, 10, 5, 9, 9, 5);
    home(15.9, -5.4, 4, 6, 10.4, 3);
    home(-1.9, -15, 4.1, 2.3, 4, 5);
    car(-1.98, -4.9, 2);
    car(2.1, 13.2);
    car(-11.2, 6, 3);
    car(12.2, -0.1, 1, true);
  } else {
    home(-14.5, 4.8, 6, 6, 8, 7);
    home(-14, -13.2, 7, 7, 11, 8);
    home(14.1, 4.9, 7, 6, 9, 8);
    home(15, -12, 6, 7, 5.3, 5);
    for (const [x, z, c, d] of [
      [-5, 12, 2],
      [4, 9, 4],
      [6, -3, 1, 1],
      [-6, -6, 3],
      [-2, -13, 1, 1],
      [9, -14, 2],
      [1, 1, 2],
      [-14, -1, 1, 1],
      [14, -4, 4, 1],
      [9, 14, 1],
      [-10, 14, 3],
    ])
      car(x, z, c, d);
    for (let x of [-8, 8]) out.push({ x, z: 3, w: 1.4, d: 3.4, h: 2, k: 4 });
  }
  return out;
}
async function districtPhoto() {
  let im = new Image();
  im.src = "semt.webp";
  await im.decode();
  return im;
}
async function neighborhoodTiles() {
  const img = new Image();
  img.src = "duvar.webp";
  await img.decode();
  return Array.from({ length: 9 }, (_, j) => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const l = [0, 0.335, 0.67, 1],
      t = [0, 0.334, 0.668, 1],
      x = j % 3,
      y = Math.floor(j / 3);
    c.getContext("2d").drawImage(
      img,
      l[x] * img.width + 4,
      t[y] * img.height + 4,
      (l[x + 1] - l[x]) * img.width - 8,
      (t[y + 1] - t[y]) * img.height - 8,
      0,
      0,
      512,
      512,
    );
    return c;
  });
}
async function districtArt(tex, box, i) {
  (await neighborhoodTiles()).forEach((im, j) => {
    const map = new T.CanvasTexture(im);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    tex[8 + j] = map;
  });
  const dark = 0x343638,
    cream = 0xe9e1cf,
    grey = 0x938c81;
  function solid(geo, x, y, z, color) {
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.castShadow = true;
    scene.add(m);
    return m;
  }
  function wire(points, r = 0.019, color = dark) {
    solid(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        12,
        r,
        5,
        false,
      ),
      0,
      0,
      0,
      color,
    );
  }
  for (const b of blocks) {
    const { x, z, w, d, h, tile, car, cross } = b;
    if (tile != null) {
      box(x, h / 2, z, w, h, d, 0xffffff, 8 + tile);
      box(x, h + 0.05, z, w + 0.16, 0.13, d + 0.16, grey);
      if (tile === 0) {
        box(x - 0.25, 0.075, z - 0.88, 0.55, 0.15, 1.2, grey);
        for (let j = -2; j <= 2; j++)
          box(x, h + 0.43, z + j, 0.035, 0.82, 0.035, dark);
        for (let j = 0; j < 6; j++)
          box(x, h + 0.15 + j * 0.115, z, 0.018, 0.018, d, dark);
        continue;
      }
      if (w < 2 || d < 2 || tile === 2) continue;
      let s = Math.sign(x),
        front = x - s * w * 0.5;
      box(front - s * 0.04, h * 0.5, z + d * 0.46, 0.09, h, 0.08, grey);
      if (tile !== 1) {
        box(front - s * 0.19, 3.6, z + 0.7, 0.38, 0.56, 0.8, cream);
        box(front - s * 0.4, 3.6, z + 0.7, 0.04, 0.44, 0.47, grey);
        for (let y = 3; y < h - 1; y += 3.2) {
          box(front - s * 0.33, y, z - 1, 0.74, 0.14, 2.3, cream);
          box(front - s * 0.67, y + 0.8, z - 1, 0.044, 0.045, 2.3, cream);
          for (let j = -5; j <= 5; j++)
            box(
              front - s * 0.67,
              y + 0.4,
              z - 1 + j * 0.22,
              0.027,
              0.82,
              0.028,
              cream,
            );
        }
      }
      if (tile === 3 || tile === 5) {
        box(x, h + 0.53, z, 0.07, 1, 0.07, dark);
        const dish = solid(
          new T.SphereGeometry(0.55, 12, 8),
          x,
          h + 1,
          z,
          cream,
        );
        dish.scale.z = 0.13;
        dish.rotation.x = -0.5;
      }
    } else if (car) {
      const col = [0, 0xe8e7df, 0xf4f0e4, 0x516881, 0xffb428][car],
        base = elevation(x, z);
      const part = (u, y, v, a, b, c, k) =>
        box(
          x + (cross ? v : u),
          base + y,
          z + (cross ? u : v),
          cross ? c : a,
          b,
          cross ? a : c,
          k,
        );
      part(0, 0.62, 0, 1.85, 0.76, 4.3, col);
      part(0, 1.15, -0.17, 1.67, 0.57, 3, 0x243640);
      part(0, 1.46, -0.17, 1.74, 0.11, 3.06, col);
      if (car === 2) {
        part(0, 1.56, -0.68, 1.85, 1.55, 2.95, col);
        part(0, 1.83, 1.12, 1.76, 0.7, 0.54, 0x334653);
        part(0, 2.25, 0.7, 1.85, 0.2, 1.6, col);
      }
      for (let s of [-1, 1]) {
        part(0, 0.35, 2.16 * s, 1.78, 0.13, 0.08, 0x333737);
        part(0, 0.53, 2.17 * s, 0.62, 0.15, 0.05, 0xc4c6c0);
        part(s * 0.97, 1.07, 0.98, 0.22, 0.15, 0.16, dark);
        part(s * 0.825, 1.21, 0.98, 0.09, 0.55, 0.12, col);
        part(s * 0.92, 0.89, -0.28, 0.04, 0.05, 0.18, dark);
      }
      part(0, 0.79, 2.17, 0.72, 0.21, 0.055, dark);
      if (car === 2) {
        part(0, 1.64, -2.17, 1.55, 0.75, 0.045, 0x283846);
        part(0, 1.64, -2.2, 0.08, 1.4, 0.05, col);
        for (let s of [-1, 1])
          part(s * 0.87, 1.03, -2.18, 0.11, 0.72, 0.06, 0xb12722);
      }
      if (car === 4) part(0, 1.59, 0, 0.6, 0.17, 0.27, 0xffb428);
      for (let s of [-1, 1]) {
        part(s * 0.83, 1.2, 0, 0.07, 0.54, 0.1, col);
        part(s * 0.64, 0.71, 2.16, 0.45, 0.21, 0.04, 0xffefbb);
        part(s * 0.68, 0.72, -2.16, 0.32, 0.21, 0.04, 0x9e2b21);
        for (let j of [-1, 1]) {
          const m = solid(
            new T.CylinderGeometry(0.36, 0.36, 0.25, 12),
            x + (cross ? j * 1.4 : s * 0.86),
            base + 0.36,
            z + (cross ? s * 0.86 : j * 1.4),
            0x242323,
          );
          m.rotation[cross ? "x" : "z"] = pi / 2;
          part(s * 0.99, 0.36, j * 1.4, 0.03, 0.31, 0.31, grey);
        }
      }
    }
  }
  if (i === 2) {
    for (let [x, z] of [
      [3.25, 2.65],
      [-3, 9.6],
      [2.7, -9.3],
      [-3.8, -1.5],
    ]) {
      box(x, 3.65, z, 0.21, 7.3, 0.21, 0xb6ac96);
      box(x, 6.9, z, 1.82, 0.1, 0.13, dark);
      for (let n of [-0.7, 0, 0.7])
        wire([
          [x + n, 7, z],
          [x * 0.4 + n, 5.75, z - 5],
          [-x + n, 6.5, z - 10],
        ]);
    }
    for (let n of [0, 1, 2])
      wire([
        [3.2 + n * 0.2, 7, 2.65],
        [3 + n * 0.25, 6, -3],
        [2.75 + n * 0.25, 7, -9.3],
      ]);
    for (let j = 0; j < 10; j++)
      box(
        6.36,
        0.16 + (9 - j) * 0.31,
        3.16 + j * 0.34,
        1.46,
        0.24,
        0.39,
        cream,
      );
    for (let n of [-1, 1])
      for (let j = -2; j <= 2; j++)
        box(j * 7, 5.9, n * 31, 7, 13, 5, 0xffffff, 8 + [5, 3, 2, 7, 6][j + 2]);
  } else boulevard(box, solid, wire);
  for (let s of [-1, 1])
    for (let j = -2; j <= 2; j++)
      box(
        s * 37,
        4,
        j * 10,
        8,
        12 + (j % 2) * 4,
        10,
        0xffffff,
        8 + (i === 3 ? 8 : 3),
      );
}
function boulevard(box, solid, wire) {
  const metal = 0x38434a,
    white = 0xe2dfcf;
  for (let j = -10; j <= 10; j++)
    box(j * 0.92, 0.022, -8, 0.54, 0.035, 2.6, white);
  for (let z = -22; z < 24; z += 0.24) {
    const y = elevation(0, z);
    if (z > -8 && z < 1) continue;
    for (let s of [-1, 1]) {
      if (Math.floor(z + 24) % 5 < 2)
        box(s * 4.65, y + 0.021, z, 0.11, 0.035, 0.25, white);
      box(s * 9.55, y + 0.025, z, 0.11, 0.04, 0.25, 0xeab955);
    }
    if (z > 5) {
      box(0, y + 0.09, z, 0.72, 0.2, 0.25, 0xb9b3a5);
      box(0, y + 0.67, z, 0.05, 0.95, 0.034, metal);
      box(0, y + 1.14, z, 0.06, 0.07, 0.26, metal);
    }
  }
  for (let s of [-1, 1]) {
    for (let z of [-18, -6, 9, 19]) {
      const x = 9.6 * s,
        y = elevation(x, z);
      wire(
        [
          [x, y, z],
          [x, y + 4, z],
          [x - 0.65 * s, y + 6.7, z],
          [x - 2.4 * s, y + 8, z],
        ],
        0.065,
        metal,
      );
      box(x - 2.4 * s, y + 8, z, 0.8, 0.14, 0.31, metal);
      if (z === -6) {
        box(x, 3, z, 0.59, 1.6, 0.49, metal);
        for (let q = -1; q <= 1; q++)
          box(
            x,
            3 + q * 0.45,
            z + 0.26,
            0.31,
            0.31,
            0.04,
            [0x1c6936, 0x916621, 0xff3311][q + 1],
          );
      }
    }
    for (let j = 0; j < 8; j++) {
      const x = s * (13 + (j % 3) * 6),
        z = -22 - ((j * 7) % 11);
      box(x, 1.6, z, 0.4, 5, 0.4, 0x73553b);
      for (let k = -1; k <= 1; k++)
        solid(
          new T.DodecahedronGeometry(2.3, 0),
          x + k * 1.45,
          4.3 + Math.cos(k * 2),
          z + k * 0.7,
          [0x68823b, 0x435b2c, 0x879542][k + 1],
        );
    }
  }
  // Domed skyline across the junction
  const cylinder = (x, y, z, r, h, c, top = r) =>
    solid(new T.CylinderGeometry(top, r, h, 24), x, y, z, c);
  cylinder(12, 4, -33, 7, 11, 0xa1907c);
  solid(
    new T.SphereGeometry(6.7, 24, 12, 0, 2 * pi, 0, pi / 2),
    12,
    9.5,
    -33,
    0x737a81,
  ).scale.y = 0.79;
  cylinder(12, 15, -33, 0.19, 2, 0xbb9541, 0.02);
  for (let j = 0; j < 24; j++) {
    let a = (j * pi) / 12;
    box(12 + 7 * sin(a), 8, -33 + 7 * cos(a), 0.58, 1.35, 0.58, 0x374452);
    if (j % 2 === 0)
      box(12 + 7 * sin(a), 4, -33 + 7 * cos(a), 0.92, 2.4, 0.92, 0x333838);
  }
  for (let y of [6.5, 9.5]) cylinder(12, y, -33, 7.25, 0.25, 0xe1d5be);
  for (let j = -6; j <= 6; j++) {
    const t = (j * pi) / 13;
    wire(
      [
        [12 + 6.72 * sin(t), 9.55, -33 + 6.72 * cos(t)],
        [12 + 4.76 * sin(t), 13.28, -33 + 4.76 * cos(t)],
        [12, 14.85, -33],
      ],
      0.055,
      metal,
    );
  }
  cylinder(4, 9, -31, 0.68, 20, white);
  for (let j = 0; j < 6; j++)
    box(
      4 + 0.67 * sin((j * pi) / 3),
      10,
      -31 + 0.67 * cos((j * pi) / 3),
      0.18,
      17,
      0.18,
      0x466383,
    );
  for (let y of [11, 16]) cylinder(4, y, -31, 0.7, 1, white, 1.15);
  cylinder(4, 21, -31, 0.76, 4, white, 0.02);
}

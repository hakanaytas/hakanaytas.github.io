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
    for (let z of [-14, 0, 14]) {
      for (let n of [0, 1, 2])
        wire([
          [-12, 7 + n * 0.22, z],
          [0, 5.4 + n * 0.22, z + 1],
          [12, 7 + n * 0.22, z],
        ]);
    }
    for (let n of [-1, 1])
      for (let j = -2; j <= 2; j++)
        box(j * 7, 5.9, n * 31, 7, 13, 5, 0xffffff, 8 + [5, 3, 2, 7, 6][j + 2]);
  }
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

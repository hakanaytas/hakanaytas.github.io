const interior = () => false;
const groundTile = (i) => (i === 11 ? 11 : i === 12 ? 13 : i === 15 ? 20 : 21);
async function venueImages() {
  const img = new Image();
  img.src = "yuzey23.webp";
  await img.decode();
  return Array.from({ length: 16 }, (_, k) => {
    const t = document.createElement("canvas");
    t.width = t.height = 300;
    t.getContext("2d").drawImage(
      img,
      (k % 4) * 312 + 6,
      Math.floor(k / 4) * 312 + 6,
      300,
      300,
      0,
      0,
      300,
      300,
    );
    return t;
  });
}
async function buildVenue(i, tex, box) {
  const images = await venueImages();
  for (let [n, c] of images.entries()) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    tex[n + 8] = t;
  }
  const indoor = interior(i),
    cafe = false,
    park = i === 12;
  const wood = 0x472719,
    gold = 0xcd9946,
    metal = 0x283139,
    white = 0xffedd1,
    gray = 0x717e83,
    basalt = 0x46464a,
    marble = 0xebd7b4;
  const shapes = new Map();
  function shape(
    id,
    geo,
    x,
    y,
    z,
    w,
    h,
    d,
    col,
    rx = 0,
    ry = 0,
    rz = 0,
    lit = false,
  ) {
    const key = id + lit;
    if (!shapes.has(key)) shapes.set(key, { geo: geo(), lit, list: [] });
    shapes
      .get(key)
      .list.push([
        new T.Matrix4().compose(
          new T.Vector3(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
          new T.Vector3(w, h, d),
        ),
        col,
      ]);
  }
  const bar = (...a) => shape("bar", () => new T.BoxGeometry(), ...a);
  const cyl = (x, y, z, r, h, col, rx = 0, rz = 0) =>
    shape(
      "drum",
      () => new T.CylinderGeometry(1, 1, 1, 16),
      x,
      y,
      z,
      r,
      h,
      r,
      col,
      rx,
      0,
      rz,
    );
  const cone = (x, y, z, r, h, col) =>
    shape("cone", () => new T.ConeGeometry(1, 1, 16), x, y, z, r, h, r, col);
  const globe = (x, y, z, r, h, col) =>
    shape(
      "round",
      () => new T.SphereGeometry(1, 14, 10),
      x,
      y,
      z,
      r,
      h,
      r,
      col,
    );
  const lamp = (x, y, z, w, h, d, c) => bar(x, y, z, w, h, d, c, 0, 0, 0, true);
  function sign(x, y, z, w, h, name, bg, rot = 0) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    let g = c.getContext("2d");
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#fff4ce";
    g.textAlign = "center";
    g.font = "bold 84px sans-serif";
    g.fillText(name, 256, 95, 480);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    m.position.set(x, y, z);
    m.rotation.y = rot;
    scene.add(m);
  }
  function tree(x, y, z) {
    cyl(x, y + 1.8, z, 0.17, 3.6, wood);
    globe(x, y + 3.75, z, 0.92, 3.1, 0x2c5036);
    cone(x, y + 6, z, 0.77, 4.3, 0x3c643e);
  }
  function pool(x, y, z, r, bright) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d"),
      a = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    a.addColorStop(0, bright || "#100900c4");
    a.addColorStop(1, "#00000000");
    g.fillStyle = a;
    g.fillRect(0, 0, 96, 96);
    const m = new T.Mesh(
      new T.PlaneGeometry(r, r),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(c),
        transparent: true,
        depthWrite: false,
        blending: bright ? T.AdditiveBlending : T.NormalBlending,
      }),
    );
    m.rotation.x = -pi / 2;
    m.position.set(x, y + 0.033, z);
    scene.add(m);
  }
  function dome(x, y, z, r) {
    cyl(x, y + 0.35, z, r, 0.74, gray);
    globe(x, y + 0.54, z, r, r * 0.68, 0x7e8e96);
    cyl(x, y + r * 0.69 + 0.83, z, 0.045, 1.4, gold);
    globe(x, y + r * 0.69 + 1.42, z, 0.16, 0.16, gold);
  }
  if (indoor) {
    scene.fog.color.set(cafe ? 0xab6340 : 0x718499);
    scene.fog.density = 0.014;
    for (let l of scene.children) {
      if (l.isDirectionalLight) {
        l.intensity = 0.66;
        l.castShadow = false;
      }
      if (l.isHemisphereLight) {
        l.color.set(cafe ? 0xffe1b5 : 0xf1fbff);
        l.groundColor.set(cafe ? 0xd78a63 : 0xa6b8c8);
        l.intensity = 1.97;
      }
    }
    const roof = new T.Mesh(
      new T.BoxGeometry(61, 0.22, 53),
      new T.MeshBasicMaterial({ color: cafe ? 0x291812 : 0x43494f }),
    );
    roof.position.y = 4.61;
    roof.name = "ceiling";
    scene.add(roof);
    for (let z = -24; z <= 24; z += 6) {
      bar(0, 4.36, z, 60, 0.31, 0.38, cafe ? wood : gray);
      if (park) {
        for (let n = 0; n < 3; n++)
          cyl(
            0,
            4.05,
            z + 0.35 + n * 0.24,
            0.074,
            59,
            n === 1 ? 0xa13728 : 0x596268,
            0,
            pi / 2,
          );
        bar(0, 4.15, z - 1.45, 60, 0.31, 0.9, 0x869497);
      }
      for (let x = -25; x <= 25; x += 10) {
        if (park) {
          bar(x, 3.91, z, 3.9, 0.13, 0.49, metal);
          lamp(x, 3.82, z, 3.7, 0.05, 0.39, 0xe6faff);
        } else {
          cyl(x, 3.96, z, 0.023, 1, wood);
          cyl(x, 3.47, z, 0.34, 0.48, gold);
          lamp(x, 3.48, z, 0.54, 0.38, 0.54, 0xffbd56);
          cone(x, 3.87, z, 0.44, 0.38, gold);
          globe(x, 3.16, z, 0.17, 0.18, gold);
        }
        if (z % 12 === 0) pool(x, 0, z, 10, cafe ? "#ff982a46" : "#bddfff33");
      }
    }
  }
  if (park) {
    for (let z of [-19, -5, 5, 18])
      for (let x = -28.5; x < 30; x += 3) {
        if (
          blocks.some(
            (b) =>
              !b.car &&
              Math.abs(b.x - x) < b.w / 2 + 1 &&
              Math.abs(b.z - z) < b.d / 2 + 2.8,
          )
        )
          continue;
        bar(x, 0.018, z, 0.085, 0.021, 5.12, 0xe7dfbb);
        bar(x + 1.5, 0.018, z + Math.sign(z) * 2.55, 3, 0.02, 0.1, 0xe7dfbb);
      }
    for (let z of [-12, 12])
      for (let x = -25; x < 27; x += 5)
        bar(x, 0.016, z, 2.35, 0.02, 0.12, 0xffcf57);
    for (let s of [-1, 1]) {
      const z = s * 11.5;
      sign(
        1,
        3.15,
        z,
        4.5,
        0.84,
        s > 0 ? "B2   →   ÇIKIŞ" : "←   A1   AVM",
        "#14546a",
        s > 0 ? pi : 0,
      );
      for (let x of [-0.8, 2.8]) bar(x, 3.95, z, 0.045, 1, 0.05, metal);
    }
  }
  for (let [j, b] of blocks.entries()) {
    const { x, z, w, d, h, type, skin } = b,
      y = groundAt(b),
      length = Math.max(w, d);
    if (type === "van") {
      const col = [0, 0xf3eee3, 0x9f3428, 0x3d526a, 0xa9b4b8][b.car];
      pool(x, 0, z, 6.4);
      bar(x, 0.72, z, 2.11, 0.78, 4.61, col);
      bar(x, 1.4, z - 0.38, 1.92, 0.77, 3.38, 0x233845);
      bar(x, 1.84, z - 0.46, 2.04, 0.145, 3.21, col);
      bar(x, 1.28, z + 1.37, 1.94, 0.85, 0.1, 0x314c59, -0.55);
      for (let s of [-1, 1]) {
        bar(x + s * 0.99, 1.4, z - 0.4, 0.11, 0.79, 0.135, col);
        bar(x + s * 0.99, 1.4, z - 1.98, 0.12, 0.85, 0.2, col);
        for (let t of [-1, 1]) {
          cyl(
            x + s * 0.96,
            0.408,
            z + 1.48 * t,
            0.41,
            0.28,
            0x131920,
            0,
            pi / 2,
          );
          cyl(x + s * 1.11, 0.408, z + 1.48 * t, 0.233, 0.04, gray, 0, pi / 2);
          bar(
            x + s * 0.735,
            0.89,
            z + t * 2.32,
            0.48,
            0.19,
            0.067,
            t > 0 ? white : 0xcd2420,
          );
        }
        bar(x, 0.5, z + s * 2.31, 2.1, 0.22, 0.14, metal);
        bar(x, 0.68, z + s * 2.332, 0.59, 0.16, 0.04, white);
      }
      bar(x, 0.89, z + 2.328, 0.92, 0.29, 0.048, metal);
      continue;
    }
    if (skin == null) continue;
    const repeat = Math.max(
      1,
      Math.round(length / (type === "lift" ? 6 : 3.7)),
    );
    if (type === "booth") {
      box(x, 0.34, z, w, 0.68, d, 0xebc094, 23, 2);
      box(x, 0.78, z, w, 0.2, d, 0xffedd2, 11, 2);
      bar(x, 0.58, z, w + 0.02, 0.05, d + 0.01, gold);
      for (let s of [-1, 1])
        for (let k = -2; k <= 2; k++)
          bar(
            x + s * w * 0.486,
            1.22,
            z + (k * d) / 5,
            0.17,
            0.75,
            d / 5 - 0.023,
            0x78251d,
          );
      box(x, 1.27, z - d * 0.42, w, 1.39, 0.38, 0xead6b9, 9, 2);
      for (let n of [-1, 1]) {
        bar(x + n * w * 0.42, 1, z, 0.59, 0.61, d, 0x842f24);
        for (let t of [-0.6, 0, 0.6])
          bar(
            x + n * w * 0.348,
            1.11,
            z + t,
            0.24,
            0.46,
            0.51,
            0xd68a44,
            0,
            0,
            0.16 * n,
          );
      }
      cyl(x, 0.93, z, 0.1, 0.94, gold);
      cyl(x, 1.32, z, 0.72, 0.13, wood);
      cyl(x, 1.41, z, 0.42, 0.05, gold);
      globe(x, 1.58, z, 0.18, 0.19, 0x237687);
      cyl(x, 1.91, z, 0.043, 0.56, gold);
      cyl(x, 2.17, z, 0.17, 0.034, gold);
      cyl(x, 2.25, z, 0.081, 0.16, wood);
      for (let n = 0; n < 14; n++) {
        const a = (pi * n) / 13;
        globe(
          x + 0.31 + 0.31 * cos(a),
          1.79 - 0.61 * sin(a),
          z + 0.11,
          0.044,
          0.09,
          metal,
        );
      }
      continue;
    }
    if (type === "stone") {
      box(x, y + 0.12, z, w, 1.23, d, 0xffffff, 16, repeat);
      const n = Math.round(length / 1.48);
      for (let m = 0; m < n; m++) {
        const t = (m + 0.5) / n - 0.5,
          u = x + (w > d ? w * t : 0),
          v = z + (w > d ? 0 : d * t),
          H = 2.06 + 0.12 * ((m + j) % 5);
        box(
          u,
          elevation(u, v) + H * 0.5,
          v,
          w > d ? 1.32 : 1.6,
          H,
          w > d ? 1.58 : 1.34,
          0xe4b899,
          22,
        );
        bar(u, elevation(u, v) + H, v, 1.37, 0.14, 1.51, 0x915d49);
      }
      continue;
    }
    if (type === "well" || type === "fountain") {
      cyl(x, y + 0.25, z, 2.28, 0.5, marble);
      cyl(x, y + 1.2, z, 2, 1.55, type === "well" ? basalt : 0x286564);
      for (let n = 0; n < 8; n++) {
        const a = (n * pi) / 4;
        cyl(x + 1.8 * sin(a), y + 2, z + 1.8 * cos(a), 0.097, 3.95, marble);
        globe(x + 2 * sin(a), y + 1.17, z + 2 * cos(a), 0.084, 0.097, gold);
      }
      cyl(x, y + 4, z, 2.66, 0.21, wood);
      cone(x, y + 4.98, z, 2.77, 1.82, gray);
      globe(x, y + 5.94, z, 0.15, 0.23, gold);
      continue;
    }
    if (type === "rock" || type === "pine") {
      box(x, y + 0.45, z, w, 2, d, 0xc8ac8b, skin);
      for (let n of [-1, 0, 1]) {
        const u = x + w * n * 0.29,
          v = z + d * n * 0.29;
        if (type === "rock") {
          globe(u, y + 1.18, v, 1.16, 1.52 + 0.45 * n, 0xa37951);
          cone(u, y + 2.52, v, 0.83, 1.47, 0xbc9865);
        } else tree(u, y - 0.12, v);
      }
      continue;
    }
    if (type === "ridge") {
      const n = Math.ceil(length / 2.5);
      for (let k = 0; k < n; k++) {
        const xx = x + (w > d ? w * ((k + 0.5) / n - 0.5) : 0),
          zz = z + (d > w ? d * ((k + 0.5) / n - 0.5) : 0),
          yy = elevation(xx, zz);
        box(
          xx,
          yy - 0.4,
          zz,
          w > d ? w / n : 1,
          5.1,
          d > w ? d / n : 1,
          0xffebce,
          skin,
        );
        bar(xx, yy + 2.5, zz, 0.1, 1.55, 0.1, metal);
        for (let j = 0; j < 4; j++)
          bar(
            xx,
            yy + 2.28 + j * 0.25,
            zz,
            w > d ? w / n + 0.02 : 0.03,
            0.034,
            d > w ? d / n + 0.02 : 0.03,
            metal,
          );
        if (i === 8 && k % 2) tree(xx * 1.15, yy - 1, zz * 1.15);
      }
      continue;
    }
    if (type === "station") {
      for (const s of [-1, 1]) {
        box(x + (w / 2) * s, y + 1.33, z, 0.18, 2.7, 1.64, 0xffffff, 23);
        sign(
          x + (w / 2 + 0.12) * s,
          y + 3.04,
          z,
          3.5,
          0.65,
          "HUDUT  •  " + (j + 1),
          "#3a4838",
          (s * pi) / 2,
        );
      }
      cyl(x, y + h + 3, z, 0.065, 6, metal);
      bar(x + 1.1, y + h + 5, z, 2.12, 1.28, 0.06, 0xb42122);
      globe(x + 0.77, y + h + 5, z, 0.38, 0.38, white);
      globe(x + 0.9, y + h + 5, z, 0.32, 0.32, 0xb42122);

      for (let s of [-1, 1])
        for (let n = 0; n < Math.floor(w / 3); n++) {
          const xx = x - w * 0.5 + 1.68 + n * 3;
          bar(xx, y + 2.2, z + s * d * 0.5, 1.68, 1.52, 0.12, metal);
          bar(
            xx,
            y + 2.2,
            z + s * (d * 0.5 + 0.08),
            1.47,
            1.27,
            0.09,
            0x50616a,
          );
          for (let k = -2; k <= 2; k++)
            bar(
              xx + k * 0.27,
              y + 2.2,
              z + s * (d * 0.5 + 0.15),
              0.046,
              1.43,
              0.05,
              metal,
            );
        }
      bar(x, y + h + 0.14, z, w + 0.51, 0.21, d + 0.51, 0x5c5e42);
    }
    if (["gate", "kiosk", "awning", "locker", "revet"].includes(type)) {
      for (let s of [-1, 1])
        bar(
          x + s * (w / 2 - 0.09),
          y + 1.19,
          z,
          0.19,
          2.5,
          d + 0.05,
          type === "gate" ? basalt : wood,
        );
      if (type === "kiosk" || type === "awning") {
        for (let n = 0; n < 12; n++)
          bar(
            x + w * ((n + 0.5) / 12 - 0.5),
            y + 2.51,
            z,
            w / 12,
            0.25,
            d + 0.84,
            n % 2 ? 0xeacf99 : 0x9f2d1b,
          );
        sign(
          x,
          y + 1.87,
          z + d / 2 + 0.025,
          w * 0.9,
          0.48,
          [
            "BÜFE",
            "HAN",
            "BAKKAL",
            "BAKIRCI",
            "SİMİT",
            "VADİ",
            "YAYLA",
            "KAHVE",
            "BAKIRCI",
            "LOKUM",
            "TELKÂRİ",
            "SİMİT",
          ][i],
          "#294652",
        );
      } else if (type === "revet") {
        for (let a = 0; a < 4; a++)
          for (let n = 0; n < 5; n++)
            bar(
              x + w * ((n + 0.5) / 5 - 0.5),
              y + 1.59 + a * 0.24,
              z,
              w / 5 - 0.012,
              0.22,
              d + 0.12,
              a % 2 ? 0x978363 : 0xb5a17e,
            );
      } else if (type === "locker")
        for (let q of [-1, 1])
          bar(x, y + 1.34 + q * 0.52, z, w + 0.08, 0.15, d + 0.08, 0xef992a);
    }
    const base = indoor ? 0 : y - 0.65;
    box(
      x,
      (base + y + h) / 2,
      z,
      w,
      y + h - base,
      d,
      0xffffff,
      skin,
      repeat,
      type === "portico" || (i === 17 && type === "edge") ? 2 : 1,
    );
    bar(
      x,
      y + h,
      z,
      w + 0.09,
      0.14,
      d + 0.09,
      cafe ? gold : park ? gray : i === 17 ? basalt : marble,
    );
    if (type === "cypress" || type === "garden" || type === "tomb") {
      for (let s of [-1, 1]) tree(x + s * w * 0.3, y + h - 1.5, z);
      if (type === "tomb") {
        cyl(x, y + 5.5, z, 2.5, 1.1, 0xba805c);
        cone(x, y + 7.46, z, 2.98, 3.25, 0x85442e);
      }
    }
    if (type === "tilegate" || type === "garden") {
      for (let s of [-1, 1]) {
        cyl(x + s * (w * 0.5 - 0.14), y + h * 0.49, z, 0.31, h, marble);
        globe(x + s * (w * 0.5 - 0.14), y + h + 0.22, z, 0.28, 0.35, marble);
      }
    }
    if (type === "mosque") {
      for (let s of [-1, 1]) {
        dome(x, 7.1, z + s * 4.4, 4.7);
        box(x + s * 7.02, 3.1, z, 0.11, 6, 5, 0xffffff, 18);
        box(x, 3.1, z + s * 9.02, 5, 6, 0.11, 0xffffff, 10);
      }
    }
    if (type === "shelf" || type === "tea" || (cafe && type === "edge")) {
      for (let a = 0; a <= repeat; a++)
        bar(
          x + (w > d ? (a / repeat - 0.5) * w : 0),
          h / 2,
          z + (d > w ? (a / repeat - 0.5) * d : 0),
          w > d ? 0.14 : w + 0.16,
          h,
          d > w ? 0.14 : d + 0.16,
          wood,
        );
      for (let t of [0.22, h - 0.27])
        bar(x, t, z, w + 0.13, 0.13, d + 0.13, gold);
      if (type === "tea")
        sign(
          x - Math.sign(x) * 1.56,
          2.1,
          z,
          4,
          0.69,
          "ÇAY OCAĞI",
          "#4c2117",
          x < 0 ? pi / 2 : -pi / 2,
        );
    }
    if (type === "pier23" || type === "lift") {
      const col = z > 0 ? 0x1886a2 : 0xb64a2b;
      bar(x, 0.37, z, w + 0.07, 0.7, d + 0.07, metal);
      bar(x, 2.83, z, w + 0.04, 0.99, d + 0.04, col);
      for (let s of [-1, 1])
        sign(
          x,
          2.8,
          z + s * (d / 2 + 0.04),
          Math.min(2.3, w),
          0.68,
          z > 0 ? "A1" : "B2",
          z > 0 ? "#156880" : "#b6472d",
          s > 0 ? 0 : pi,
        );
    }
    if (type === "portico" || type === "arc") {
      for (let s of [-1, 1])
        for (let m = 0; m <= repeat; m++) {
          const u = x + w * (m / repeat - 0.5),
            v = z + (d * s) / 2;
          cyl(u, y + h * 0.5, v, 0.18, h, basalt);
          for (let t of [0.33, h * 0.5, h - 0.38])
            cyl(u, y + t, v, 0.27, 0.24, marble);
        }
    }
  }
  if (i === 15) {
    for (let s of [-1, 1])
      for (let k = -4; k <= 4; k++) {
        const x = k * 6.9,
          z = s * (28 + ((k * k) % 5));
        tree(x, elevation(x, z) - 1, z);
        for (let j = 0; j < 4; j++)
          box(
            x + 1.65 * j,
            elevation(x, z) + 0.84,
            z - s,
            1.05,
            2.9 + 0.43 * Math.sin(j),
            0.55,
            0xb98a6f,
            22,
          );
      }
  }
  if (i === 16 || i === 17) {
    const square = i === 17,
      x = square ? -12 : 4,
      z = square ? -17 : 6,
      y = elevation(x, z);
    if (square) {
      for (let j = 0; j < 5; j++) {
        box(x, y + 8.5 + j * 2.5, z, 3.22, 2.5, 3.22, 0xffffff, 16);
        bar(x, y + 9.7 + j * 2.5, z, 3.39, 0.19, 3.39, marble);
      }
      cyl(x, y + 20.2, z, 2.41, 0.55, basalt);
      cone(x, y + 22.2, z, 2.46, 3.7, gray);
      for (let s of [-1, 1]) box(0, 2, s * 25.42, 5, 4, 0.2, 0xffffff, 18);
    } else {
      cyl(x, y + 14, z, 0.84, 19, marble);
      cyl(x, y + 18, z, 1.52, 0.64, gray);
      cone(x, y + 26, z, 1.05, 5.55, gray);
    }
  }
  for (const { geo, lit, list } of shapes.values()) {
    const mesh = new T.InstancedMesh(
      geo,
      lit ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial(),
      list.length,
    );
    list.forEach(([m, col], n) => {
      mesh.setMatrixAt(n, m);
      mesh.setColorAt(n, new T.Color(col));
    });
    mesh.castShadow = mesh.receiveShadow = !lit;
    scene.add(mesh);
  }
}

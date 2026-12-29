const T = THREE,
  $ = (s) => document.getElementById(s),
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const maps = [
  [
    "Rıhtım",
    "#92becb",
    "#dc7041",
    "355 371 393 723 743 775 793 975 995 562 582 551 184 814 114 1b4 b14 bb4",
  ],
  [
    "Hisar",
    "#ecc78e",
    "#eec58d",
    "332 432 532 352 372 392 492 592 732 832 932 952 972 992 892 792 662 164 b64 614 6b4",
  ],
  [
    "Kutup",
    "#afd3ee",
    "#a2c3d4",
    "215 235 285 2a5 a25 a45 a85 aa5 441 471 841 871 624 6a4 654 674",
  ],
  [
    "Kanyon",
    "#f1a36b",
    "#c78157",
    "232 332 432 542 552 762 772 882 982 a82 292 392 482 472 852 942 a42 664 114 bb4",
  ],
  [
    "Tersane",
    "#7894a6",
    "#50a7ac",
    "125 145 185 1a5 336 636 936 396 696 996 455 475 855 875 b25 b45 b85 ba5 664",
  ],
  [
    "Gece Üssü",
    "#334561",
    "#6983a0",
    "333 353 373 393 933 953 973 993 516 716 5b6 7b6 564 764 642 682 164 b64",
  ],
  [
    "Pazar",
    "#e6cca8",
    "#faf0cc",
    "212 422 822 a12 252 282 a52 a82 4a2 8a2 2b2 ab2 552 752 572 772 634 694 364 964",
  ],
  [
    "Depo 17",
    "#98b3ad",
    "#799a71",
    "265 465 865 a65 235 295 a35 a95 526 726 5a6 7a6 654 674 114 bb4 b14 1b4",
  ],
];
function plan(i) {
  let blocks = [],
    add = (x, z, w, d, h, k) => blocks.push({ x, z, w, d, h, k });
  for (let s of [-20, 20]) {
    add(s, 0, 1, 40, 3, 2);
    add(0, s, 40, 1, 3, 2);
  }
  for (let str of maps[i][3].split(" ")) {
    let [a, b, k] = [...str].map((c) => parseInt(c, 16));
    add(
      (a - 6) * 3,
      (b - 6) * 3,
      k === 6 ? 5.95 : k === 4 ? 1.9 : 2.8,
      k === 5 ? 5.95 : k === 4 ? 1.9 : 2.8,
      [0, 3, 4.6, 3.2, 1.94, 2.9, 2.9][k],
      k,
    );
  }
  return blocks;
}
let blocks,
  scene,
  cam,
  render,
  gun,
  flash,
  models = {},
  skins = [],
  sky,
  layer,
  eye,
  materials = [];
function preview(c, i) {
  let g = c.getContext("2d");
  g.fillStyle = "#122125";
  g.fillRect(0, 0, 160, 80);
  g.translate(80, 40);
  g.scale(2.6, 1.5);
  g.rotate(0.55);
  for (let v of plan(i)) {
    g.fillStyle = maps[i][2];
    g.fillRect(v.x - v.w / 2, v.z - v.d / 2, v.w, v.d);
  }
}
async function setup(i, w) {
  blocks = plan(i);
  const canvas = document.createElement("canvas");
  if (
    !canvas.getContext("webgl2", { antialias: true }) &&
    !canvas.getContext("webgl", { antialias: true })
  )
    return setupCanvas(i);
  try {
    render = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return setupCanvas(i);
  }
  document.body.append(render.domElement);
  render.autoClear = false;
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(66, 1, 0.04, 180);
  layer = new T.Scene();
  eye = new T.PerspectiveCamera(64, 1, 0.01, 5);
  onresize = () => {
    render.setPixelRatio(Math.min(devicePixelRatio, 1.6, 1500 / innerWidth));
    render.setSize(innerWidth, innerHeight);
    for (let c of [eye, cam]) {
      c.aspect = innerWidth / innerHeight;
      c.updateProjectionMatrix();
    }
  };
  onresize();
  let [, color, tint] = maps[i],
    night = i === 5;
  scene.background = new T.Color(color);
  scene.fog = new T.FogExp2(color, 0.021);
  let sun = new T.DirectionalLight(
    night ? 0x9ddaff : 0xffe2bb,
    night ? 1.55 : 2.35,
  );
  sun.position.set(25, 36, 15);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -31,
    right: 31,
    top: 31,
    bottom: -31,
    far: 110,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  scene.add(
    sun,
    new T.HemisphereLight(0xeaf7ff, 0x908576, night ? 0.83 : 1.52),
  );
  render.shadowMap.enabled = true;
  render.shadowMap.autoUpdate = false;
  render.shadowMap.needsUpdate = true;
  let [atlas, troops] = await Promise.all(
    ["doku.webp", "tim.webp"].map((url) =>
      new T.TextureLoader().loadAsync(url),
    ),
  );
  let tex = [];
  for (let j = 0; j < 4; j++) {
    let canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    canvas
      .getContext("2d")
      .drawImage(
        atlas.image,
        (j % 2) * 512 + 5,
        Math.floor(j / 2) * 512 + 8,
        502,
        497,
        0,
        0,
        512,
        512,
      );
    let t = new T.CanvasTexture(canvas);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    tex.push(t);
    let [a, b] = [
        [0, 435],
        [437, 798],
        [807, 1400],
        [1410, 1765],
      ][j],
      f = troops.clone();
    f.colorSpace = T.SRGBColorSpace;
    f.offset.set(a / 1774, 0.046);
    f.repeat.set((b - a) / 1774, 0.922);
    f.needsUpdate = true;
    skins.push(f);
  }
  let cube = new T.BoxGeometry(),
    batches = {};
  function box(x, y, z, w, h, d, col, k = -1, r = 1, s = 1) {
    let id = [col, k, r, s].join("/");
    if (!batches[id]) {
      let map = k < 0 ? null : tex[k].clone();
      if (map) {
        map.repeat.set(r, s);
        map.needsUpdate = true;
      }
      batches[id] = {
        mat: new T.MeshLambertMaterial({ color: col, map }),
        items: [],
      };
    }
    batches[id].items.push(
      new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
    );
  }
  box(
    0,
    -0.15,
    0,
    42,
    0.3,
    42,
    i === 2 ? 0xffffff : i % 2 ? 0xffe2bf : 0xb9bfbd,
    0,
    11,
    11,
  );
  let urban = [1, 3, 6].includes(i);
  blocks.forEach(({ x, z, w, d, h, k }, j) => {
    let crate = k === 4,
      stone = k === 2 && urban,
      wall = j < 4,
      paint = crate
        ? 0xffffff
        : wall
          ? 0xbcbab1
          : stone
            ? tint
            : [tint, 0xa84732, 0x32637b, 0x56645a][j % 4];
    box(
      x,
      h / 2,
      z,
      w,
      h,
      d,
      paint,
      crate ? 3 : stone ? 1 : wall ? 0 : 2,
      wall ? 10 : k >= 5 ? 2 : 1,
      stone ? 2 : 1,
    );
    if (crate) return;
    for (let y of [0.1, h - 0.06])
      box(x, y, z, w + 0.09, 0.14, d + 0.09, stone ? 0x987457 : 0x384347);
    if (stone && !wall) {
      for (let a of [-1, 1]) {
        box(x, 3.3, z + a * 1.41, 0.77, 1, 0.08, 0x273739);
        box(x + a * 1.41, 3.3, z, 0.08, 1, 0.77, 0x273739);
      }
    } else if (!wall)
      for (let a of [-1, 1])
        for (let b of [-1, 1])
          box(x + (a * w) / 2, h / 2, z + (b * d) / 2, 0.09, h, 0.09, 0x495256);
  });
  for (let j = 0; j < 48; j++) {
    let a = (j * pi) / 24,
      x = sin(a) * 32,
      z = cos(a) * 32,
      h = 5 + 5 * sin(j * 17 + i) + 6;
    box(x, h / 2, z, 6, h, 6, urban ? 0xb7a28a : 0x859298, urban ? 1 : 2, 2, 4);
    for (let y = 4; y < h; y += 3)
      box(x, y, z, 6.05, 0.85, 6.05, night ? 0xffba75 : 0x35434c);
    if (j % 5 === 0) {
      box(x, h + 3, z, 0.16, 7, 0.16, 0x25252a);
      box(x, h + 6.6, z, 0.3, 0.3, 0.3, 0xff481c);
    }
  }
  for (let m of [-1, 1])
    for (let n of [-1, 1]) {
      let x = m * 19,
        z = n * 19;
      box(x, 5, z, 0.16, 10, 0.16, 0x333739);
      box(x, 10, z, 2, 1, 0.3, 0x272d33);
      for (let a of [-0.6, 0, 0.6])
        box(x + a, 10, z - n * 0.17, 0.5, 0.68, 0.1, 0xfff4c3);
      if (!urban) box(x * 0.88, 0.009, 0, 0.13, 0.012, 37, 0xffb436);
    }
  for (let { mat, items } of Object.values(batches)) {
    let mesh = new T.InstancedMesh(cube, mat, items.length);
    items.forEach((q, j) => mesh.setMatrixAt(j, q));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
  layer.add(new T.HemisphereLight(0xffffff, 0x9b9283, 1.8));
  let key = new T.DirectionalLight(0xffebce, 2);
  key.position.set(-3, 6, -2);
  layer.add(key);
  gun = new T.Group();
  layer.add(gun);
  let metal = 0x242a30,
    body = [0x63645a, 0x363e45, 0xaa885c][w];
  function part(x, y, z, a, b, c, color = metal, round = false) {
    let o = new T.Mesh(
      round ? new T.CylinderGeometry(a, a, c, 16) : cube,
      new T.MeshPhongMaterial({ color, shininess: 22 }),
    );
    o.position.set(x, y, z);
    if (round) o.rotation.x = pi / 2;
    else o.scale.set(a, b, c);
    gun.add(o);
    return o;
  }
  part(0, 0, -0.34, 0.095, 0.115, 0.49, body);
  part(0, 0.045, -0.39, 0.1, 0.036, 0.53);
  part(0, -0.04, -0.15, 0.09, 0.14, 0.28);
  part(0, 0, -0.69, 0.071, 0.083, 0.26, body);
  for (let j = 0; j < 29; j++)
    part(0, 0.071, -0.17 - j * 0.022, 0.068, 0.015, 0.012);
  for (let j = 0; j < 8; j++)
    part(-0.037, 0, -0.61 - j * 0.025, 0.004, 0.024, 0.013);
  part(0, 0, -0.86, 0.022, 0, w === 1 ? 0.21 : 0.45, metal, true);
  part(0, 0, -1.02, 0.033, 0, 0.17, metal, true);
  part(0, -0.13, -0.46, 0.073, 0.2, 0.107).rotation.x = -0.22;
  for (let s of [-1, 1]) part(s * 0.047, 0.122, -0.37, 0.013, 0.097, 0.06);
  part(0, 0.17, -0.37, 0.105, 0.014, 0.063);
  part(0, 0.083, -0.37, 0.105, 0.02, 0.08);
  part(0, 0.114, -0.73, 0.008, 0.012, 0.01, 0xff4400);
  if (w === 2)
    for (let j = 0; j < 3; j++)
      part(0, 0.13, -0.39 + j * 0.08, 0.07, 0, 0.079, metal, true);
  part(-0.16, -0.22, -0.4, 0.069, 0, 0.52, 0x635c44, true).rotation.set(
    1.05,
    0.47,
    0,
  );
  part(-0.066, -0.067, -0.62, 0.112, 0.103, 0.16, 0x282722);
  for (let j = 0; j < 4; j++)
    part(
      -0.062,
      -0.018,
      -0.57 - j * 0.03,
      0.06,
      0.082,
      0.026,
      0x474436,
    ).rotation.z = 0.19;
  flash = new T.Mesh(
    new T.OctahedronGeometry(0.085),
    new T.MeshBasicMaterial({ color: 0xffc342 }),
  );
  flash.position.set(0, 0, -1.14);
  gun.add(flash);
}
function draw() {
  if (render.paint) return render.paint();
  let t = performance.now(),
    fov = zoom ? (wp === 2 ? 23 : 43) : 66;
  cam.fov = fov;
  cam.updateProjectionMatrix();
  cam.position.set(me.x, 1.52 + Math.sin(step) * 0.022, me.z);
  cam.rotation.set(pitch, me.a, 0, "YXZ");
  for (let id in models) models[id].visible = false;
  for (let p of Object.values(team)) {
    if (p === me || p.hp <= 0) continue;
    let obj = models[p.id];
    if (!obj) {
      obj = models[p.id] = new T.Group();
      scene.add(obj);
      let man = new T.Mesh(
        new T.PlaneGeometry(1, 1),
        new T.MeshBasicMaterial({
          transparent: true,
          alphaTest: 0.3,
          side: T.DoubleSide,
        }),
      );
      let sh = new T.Mesh(
        new T.CircleGeometry(0.46, 16),
        new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.46 }),
      );
      sh.rotation.x = -pi / 2;
      sh.position.y = 0.016;
      man.position.y = 0.96;
      obj.add(man, sh);
      obj.position.set(p.x, 0, p.z);
    }
    obj.visible = true;
    let dx = me.x - p.x,
      dz = me.z - p.z,
      a = Math.atan2(dx, dz),
      angle = a - p.a - pi;
    let moving = Math.hypot(obj.position.x - p.x, obj.position.z - p.z) > 0.018;
    let j =
      cos(angle) < -0.65
        ? 3
        : Math.abs(sin(angle)) > 0.76
          ? 2
          : moving && sin(t * 0.018) > 0
            ? 1
            : 0;
    let man = obj.children[0];
    man.material.map = skins[j];
    man.scale.set(
      (j === 2 ? 1.43 : j === 1 ? 0.86 : 1.02) *
        (j === 2 && sin(angle) < 0 ? -1 : 1),
      1.98,
      1,
    );
    obj.rotation.y = a;
    obj.position.lerp(
      new T.Vector3(p.x, 0, p.z),
      dist({ x: obj.position.x, z: obj.position.z }, p) > 3 ? 1 : 0.45,
    );
  }
  gun.position.set(
    (zoom ? 0.06 : Math.min(0.17, eye.aspect * 0.19)) + 0.009 * sin(step),
    -0.214 + 0.008 * cos(step) - 0.25 * (loading > 0),
    -0.105 + kick * 0.04,
  );
  gun.rotation.set(kick * 0.08, 0.145, loading > 0 ? -0.6 : 0);
  flash.visible = kick > 0.68;
  render.clear();
  render.render(scene, cam);
  render.clearDepth();
  if (!zoom || wp !== 2) render.render(layer, eye);
}

// Software projection for devices without a WebGL driver.
async function setupCanvas(index) {
  let c = document.createElement("canvas"),
    g = c.getContext("2d");
  document.body.append(c);
  onresize = () => {
    let ratio = Math.min(
      1050 / innerWidth,
      680 / innerHeight,
      devicePixelRatio,
    );
    c.width = innerWidth * ratio;
    c.height = innerHeight * ratio;
    c.style.width = "100vw";
    c.style.height = "100dvh";
  };
  onresize();
  let [tex, men] = await Promise.all(
    ["doku.webp", "tim.webp"].map(async (src) => {
      let img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }),
  );
  let [, sky, tint] = maps[index],
    depth = new Float32Array(1100);
  render = {
    domElement: c,
    paint() {
      let W = c.width,
        H = c.height,
        f =
          (H * 0.5) / Math.tan(((zoom ? (wp === 2 ? 23 : 43) : 66) * pi) / 360),
        mid = H * 0.5 + Math.tan(pitch) * f + sin(step) * 2,
        S = sin(me.a),
        C = cos(me.a);
      let bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, sky);
      bg.addColorStop(0.6, index === 5 ? "#535566" : "#f0d9b9");
      bg.addColorStop(1, "#998777");
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      let ground = g.createLinearGradient(0, mid, 0, mid + H * 0.65);
      ground.addColorStop(0, "#b3aa97");
      ground.addColorStop(1, index === 2 ? "#dae1ed" : "#493f36");
      g.fillStyle = ground;
      g.fillRect(0, mid, W, H * 4);
      for (let k = 1; k < 55; k++) {
        g.fillStyle = "#0002";
        g.fillRect(0, mid + (1.52 * f) / k, W, 1);
      }
      const stride = 2;
      for (let u = 0; u < W; u += stride) {
        let t = (u - W / 2) / f,
          dx = C * t - S || 1e-7,
          dz = -C - S * t || 1e-7,
          best = 100,
          obj,
          side;
        for (let o of blocks) {
          let a = (o.x - me.x) / dx,
            b = (o.z - me.z) / dz,
            da = Math.abs(o.w / 2 / dx),
            db = Math.abs(o.d / 2 / dz),
            d = Math.max(a - da, b - db);
          if (d > 0 && d < best && d <= Math.min(a + da, b + db)) {
            best = d;
            obj = o;
            side = a - da > b - db;
          }
        }
        depth[u] = best;
        if (!obj) continue;
        let { x, z, k, h, w, d } = obj,
          crate = k === 4,
          stone = k === 2 && [1, 3, 6].includes(index),
          height = (f * h) / best,
          y = mid + ((1.52 - h) * f) / best;
        let a = side ? (me.z + best * dz - z) / d : (me.x + best * dx - x) / w;
        let sx = (a + 0.5) * (crate ? 1 : Math.ceil((side ? d : w) / 4));
        g.drawImage(
          tex,
          (crate || stone ? 512 : 0) + 5 + (sx - Math.floor(sx)) * 499,
          stone ? 6 : 520,
          2,
          494,
          u,
          y,
          stride,
          height,
        );
        g.globalAlpha = crate ? 0.05 : 0.44;
        g.fillStyle = stone ? tint : k % 2 ? tint : "#384c54";
        g.fillRect(u, y, stride, height);
        g.globalAlpha = Math.min(0.64, (side ? 0.25 : 0.02) + best * 0.009);
        g.fillStyle = "#0a1623";
        g.fillRect(u, y, stride, height);
        g.globalAlpha = 1;
        g.fillStyle = "#273036";
        g.fillRect(u, y, stride, height * 0.035);
        g.fillRect(u, y + height * 0.965, stride, height * 0.035);
      }
      let others = [];
      for (let p of Object.values(team)) {
        if (p === me || !p.hp) continue;
        let dx = p.x - me.x,
          dz = p.z - me.z,
          d = -dx * S - dz * C;
        if (d > 0.15)
          others.push({ p, d, u: W / 2 + (f * (dx * C - dz * S)) / d });
      }
      for (let { p, d, u } of others.sort((a, b) => b.d - a.d)) {
        let size = f / d,
          left = u - size * 0.5,
          y = mid - 0.4 * size,
          j =
            cos(Math.atan2(me.x - p.x, me.z - p.z) - p.a) > 0
              ? 3
              : sin(performance.now() * 0.013) > 0
                ? 1
                : 0;
        g.save();
        g.beginPath();
        for (
          let i = Math.max(0, Math.floor(left / 2) * 2);
          i < Math.min(W, left + size);
          i += stride
        )
          if (depth[i] > d) g.rect(i, 0, stride, H);
        g.clip();
        g.drawImage(
          men,
          [0, 442, 0, 1410][j],
          40,
          [430, 355, 0, 360][j],
          806,
          left,
          y,
          size,
          size * 1.93,
        );
        g.restore();
      }
      if (zoom && wp === 2) return;
      g.save();
      g.translate(W * 0.5, H * 0.5);
      g.scale(H / 400, H / 400);
      g.translate(
        zoom ? -28 : sin(step) * 3,
        loading > 0 ? 120 : kick * 12 + cos(step) * 2,
      );
      function poly(color, ...points) {
        g.fillStyle = color;
        g.beginPath();
        for (let i = 0; i < points.length; i += 2)
          g.lineTo(points[i], points[i + 1]);
        g.closePath();
        g.fill();
      }
      if (kick > 0.65) poly("#ffd983", 18, 48, -2, 4, 26, 23, 38, -5, 44, 48);
      poly("#171c20", 17, 30, 38, 30, 254, 205, 75, 205);
      poly(
        ["#535855", "#353b44", "#916e46"][wp],
        28,
        45,
        47,
        45,
        243,
        200,
        120,
        200,
      );
      poly("#0e1216", 30, 44, 51, 44, 254, 190, 159, 188);
      for (let j = 0; j < 18; j++) {
        let n = j * 6;
        poly(
          "#4a5052",
          33 + n,
          46 + n,
          51 + 1.5 * n,
          46 + n,
          54 + 1.5 * n,
          49 + n,
          36 + n,
          49 + n,
        );
      }
      poly("#423e31", -37, 210, 30, 102, 67, 99, 86, 144, 48, 210);
      poly("#232527", 19, 125, 22, 83, 55, 74, 84, 114, 68, 142);
      g.lineWidth = 9;
      g.strokeStyle = "#242729";
      g.strokeRect(49, 36, 53, 47);
      g.fillStyle = "orange";
      g.fillRect(71, 57, 4, 4);
      g.restore();
    },
  };
}

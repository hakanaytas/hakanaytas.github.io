const T = THREE,
  $ = (s) => document.getElementById(s),
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const maps = [
  [
    "Boğaz İskelesi",
    "#92becb",
    "#dc7041",
    "355 371 393 723 743 775 793 975 995 562 582 551 184 814 114 1b4 b14 bb4",
  ],
  [
    "Sur İçi",
    "#ecc78e",
    "#eec58d",
    "332 432 532 352 372 392 492 592 732 832 932 952 972 992 892 792 662 164 b64 614 6b4",
  ],
  [
    "Palandöken",
    "#afd3ee",
    "#a2c3d4",
    "215 235 285 2a5 a25 a45 a85 aa5 441 471 841 871 624 6a4 654 674",
  ],
  [
    "Taş Sokak",
    "#f1a36b",
    "#c78157",
    "232 332 432 542 552 762 772 882 982 a82 292 392 482 472 852 942 a42 664 114 bb4",
  ],
  [
    "Kordon",
    "#7894a6",
    "#50a7ac",
    "125 145 185 1a5 336 636 936 396 696 996 455 475 855 875 b25 b45 b85 ba5 664",
  ],
  [
    "Atakule",
    "#334561",
    "#6983a0",
    "333 353 373 393 933 953 973 993 516 716 5b6 7b6 564 764 642 682 164 b64",
  ],
  [
    "Balat",
    "#e6cca8",
    "#faf0cc",
    "212 422 822 a12 252 282 a52 a82 4a2 8a2 2b2 ab2 552 752 572 772 634 694 364 964",
  ],
  [
    "Çay Vadisi",
    "#98b3ad",
    "#799a71",
    "265 465 865 a65 235 295 a35 a95 526 726 5a6 7a6 654 674 114 bb4 b14 1b4",
  ],
];
function plan(i) {
  let blocks = [],
    add = (x, z, w, d, h, k) => blocks.push({ x, z, w, d, h, k });
  for (let s of [-20, 20]) {
    add(s, 0, 1, 40, 0.97, 0);
    add(0, s, 40, 1, 0.97, 0);
  }
  const house = (x, z, w, d, h, k) => add(x, z, w, d, h, k + 7);
  if (i === 0) {
    house(-14, -6, 6, 7, 6, 0);
    house(-14, 1, 6, 7, 6, 2);
    house(-14, 11, 6, 6, 5.7, 0);
    house(4, -4, 6, 6, 5.8, 2);
    house(12, 9, 7, 6, 6.3, 0);
    house(4, 13, 5, 5, 5.2, 2);
    add(-4, 4, 5, 2.5, 2.5, 6);
    add(12, -8, 2.6, 6, 2.8, 5);
    for (let [x, z] of [
      [-8, -12],
      [0, -13],
      [5, 3],
      [16, -3],
      [-5, 14],
      [-8, -2],
      [9, -15],
      [0, 9],
      [14, 15],
    ])
      add(x, z, 1.9, 1.9, 1.94, 4);
    return blocks;
  }
  if (i === 1) {
    for (let sign of [-1, 1]) {
      house(sign * 12.5, -12, 7, 6, 6, 1);
      house(sign * 12.5, 12, 7, 6, 6, 1);
      house(sign * 13, 0, 6, 6, 5.6, 1);
      house(sign * 4, sign * 6, 6, 5, 5.7, 1);
      add(sign * 4, -sign * 7, 4, 1.5, 2.55, 2);
      for (let [x, z] of [
        [15, 6],
        [0, 13],
        [7, 0],
        [6, 16],
        [13, -6],
      ])
        add(sign * x, sign * z, 1.9, 1.9, 1.94, 4);
    }
    return blocks;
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
  blocks.slice(4).forEach((b, j) => {
    if (b.k !== 4 && (i === 3 || i === 6 || j % 3 !== 1)) {
      b.k = 7 + [0, 1, 1, 3, j % 2 ? 0 : 2, 2, j % 2 ? 2 : 0, 0][i];
      b.h = 4.3 + (j % 3) * 0.5;
    }
  });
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
  let [atlas, homes, panorama] = await Promise.all(
    ["doku.webp", "evler.webp", "sehir.webp"].map((url) =>
      new T.TextureLoader().loadAsync(url),
    ),
  );
  let strip = document.createElement("canvas");
  strip.width = 884;
  strip.height = 216;
  strip
    .getContext("2d")
    .drawImage(
      panorama.image,
      (i % 2) * 887 + 2,
      Math.floor(i / 2) * 221.75 + 3,
      883,
      216,
      0,
      0,
      884,
      216,
    );
  let ctx = strip.getContext("2d"),
    fade = ctx.createLinearGradient(0, 0, 0, 33);
  fade.addColorStop(0, color);
  fade.addColorStop(1, color + "00");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 884, 34);
  let skyMap = new T.CanvasTexture(strip);
  skyMap.colorSpace = T.SRGBColorSpace;
  skyMap.wrapS = T.MirroredRepeatWrapping;
  skyMap.repeat.x = 4;
  let dome = new T.Mesh(
    new T.CylinderGeometry(62, 62, 39, 100, 1, true),
    new T.MeshBasicMaterial({ map: skyMap, side: T.BackSide, fog: false }),
  );
  dome.geometry.scale(-1, 1, 1);
  dome.material.side = T.DoubleSide;
  dome.position.y = 14;
  scene.add(dome);
  sky = dome;
  scene.fog.density = 0.014;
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
    tex[j] = t;
    let tile = document.createElement("canvas");
    tile.width = tile.height = 512;
    tile
      .getContext("2d")
      .drawImage(
        homes.image,
        (j % 2) * 627 + 3,
        Math.floor(j / 2) * 627 + 3,
        621,
        621,
        0,
        0,
        512,
        512,
      );
    let face = new T.CanvasTexture(tile);
    face.colorSpace = T.SRGBColorSpace;
    tex[4 + j] = face;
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
  // Extend the landscape below the playable boundary for the aerial camera.
  const waterfront = i === 0 || i === 4;
  box(
    0,
    -1.25,
    0,
    150,
    0.5,
    150,
    waterfront ? 0x256077 : i === 7 ? 0x39573d : 0x777169,
    0,
    21,
    21,
  );
  if (!waterfront)
    for (let a of [-1, 1])
      for (let n = -5; n <= 5; n++) {
        let h = 1.4 + 0.5 * cos(n * 7 + i);
        box(a * 29, h / 2 - 1, n * 6, 6, h, 5.6, 0x686462, 1);
        box(n * 6, h / 2 - 1, a * 29, 5.6, h, 6, 0x766457, 1);
      }
  scenery(i, box);
  for (let { mat, items } of Object.values(batches)) {
    let mesh = new T.InstancedMesh(cube, mat, items.length);
    items.forEach((q, j) => mesh.setMatrixAt(j, q));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
}
const REVIVE_TIME = 2.2;
let overhead = null;
function deathView() {
  const dead = me.hp === 0 && me.life > 0;
  if (!dead) {
    if (overhead) {
      $("hud").classList.remove("fallen");
      $("revive").hidden = true;
      overhead = null;
    }
    return null;
  }
  if (!overhead) {
    overhead = { yaw: me.a, tilt: pitch, life: me.life, progress: 0 };
    $("hud").classList.add("fallen");
    $("revive").hidden = false;
    $("hands").hidden = true;
    fire = sprint = zoom = false;
    jx = jz = 0;
    keys = {};
    pointers = {};
    $("pad").firstElementChild.style.transform = "none";
  }
  let remain = Math.max(0, me.respawn ?? REVIVE_TIME);
  let u = Math.max(0, Math.min(1, 1 - remain / REVIVE_TIME));
  if (!host && !paused)
    u = Math.min(
      1,
      u +
        Math.min(0.1, Math.max(0, performance.now() - lastPacket) / 1000) /
          REVIVE_TIME,
    );
  u = overhead.progress = Math.max(u, overhead.progress);
  $("seconds").textContent = ((1 - u) * REVIVE_TIME).toFixed(1) + " sn";
  $("progress").style.transform = "scaleX(" + (1 - u) + ")";
  let turn = Math.min(1, u * 1.68);
  turn = turn * turn * (3 - 2 * turn);
  let rise = 1 - Math.pow(1 - u, 2);
  return {
    height: 1.52 + 21 * rise,
    tilt: overhead.tilt * (1 - turn) - (pi / 2) * turn,
    yaw: overhead.yaw,
    focus: 1 - 0.62 * turn * rise,
    u,
  };
}
function draw() {
  const view = deathView();
  if (view) {
    if (render.paint) return render.above(view);
    cam.fov = 66;
    cam.updateProjectionMatrix();
    cam.position.set(me.x * view.focus, view.height, me.z * view.focus);
    cam.rotation.set(view.tilt, view.yaw, 0, "YXZ");
    drawActors(performance.now());
    waveFlags(performance.now());
    render.clear();
    render.render(scene, cam);
    return;
  }

  weaponView(performance.now());
  if (render.paint) return render.paint();
  let t = performance.now(),
    fov = zoom ? (wp === 2 ? 23 : 43) : 66;
  cam.fov = fov;
  cam.updateProjectionMatrix();
  cam.position.set(me.x, 1.52 + Math.sin(step) * 0.022, me.z);
  cam.rotation.set(pitch, me.a, 0, "YXZ");
  drawActors(t);
  sky.position.x = me.x;
  sky.position.z = me.z;
  waveFlags(t);
  render.clear();
  render.render(scene, cam);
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
  let [tex, homes, pano] = await Promise.all(
    ["doku.webp", "evler.webp", "sehir.webp"].map(async (src) => {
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
    above(view) {
      let W = c.width,
        H = c.height;
      let zoom = H / (view.height * 1.45);
      g.fillStyle = "#142733";
      g.fillRect(0, 0, W, H);
      g.save();
      g.translate(W / 2, H / 2);
      g.scale(zoom, zoom);
      g.rotate(-view.yaw);
      g.translate(-me.x * view.focus, -me.z * view.focus);
      for (let x = -20; x < 20; x += 5)
        for (let z = -20; z < 20; z += 5)
          g.drawImage(tex, 5, 6, 495, 495, x, z, 5.02, 5.02);
      for (let b of blocks) {
        let x = b.x - b.w / 2,
          z = b.z - b.d / 2;
        g.fillStyle = "#07151b77";
        g.fillRect(x - b.h * 0.34, z - b.h * 0.22, b.w, b.d);
      }
      for (let b of blocks) {
        let x = b.x - b.w / 2,
          z = b.z - b.d / 2;
        g.drawImage(
          tex,
          b.k === 4 ? 520 : 5,
          b.k === 0 ? 6 : 520,
          494,
          494,
          x,
          z,
          b.w,
          b.d,
        );
        g.fillStyle = b.k >= 7 ? "#813824be" : "#14344355";
        g.fillRect(x, z, b.w, b.d);
        g.lineWidth = 0.08;
        g.strokeStyle = "#152530";
        g.strokeRect(x, z, b.w, b.d);
      }
      for (let p of Object.values(team)) {
        if (!p.hp) continue;
        g.save();
        g.translate(p.x, p.z);
        g.rotate(-p.a);
        g.fillStyle = "#222";
        g.fillRect(-0.41, -0.16, 0.82, 0.46);
        g.fillRect(0.08, -1, 0.13, 1);
        g.fillStyle = p.side ? "#fc483b" : "#31bfff";
        g.beginPath();
        g.arc(0, 0, 0.26, 0, pi * 2);
        g.fill();
        g.restore();
      }
      g.strokeStyle = "#ffb745";
      g.lineWidth = 0.11;
      g.beginPath();
      g.arc(me.x, me.z, 0.64, 0, pi * 2);
      g.stroke();
      g.restore();
    },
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
      let sw = 2 * f,
        sh = sw / 4,
        offset = ((((me.a * 4) / pi) % 2) + 2) % 2;
      for (let k = -5; k <= 4; k++) {
        let px = W / 2 + sw * (offset + k - 0.5);
        if (px + sw < 0 || px > W) continue;
        g.save();
        g.translate(px, mid - sh * 0.8);
        if (k % 2) {
          g.translate(sw, 0);
          g.scale(-1, 1);
        }
        g.drawImage(
          pano,
          (index % 2) * 887 + 3,
          Math.floor(index / 2) * 221.75 + 3,
          881,
          216,
          0,
          0,
          sw + 1,
          sh,
        );
        g.restore();
      }
      let top = mid - sh * 0.8,
        fade = g.createLinearGradient(0, top, 0, top + 0.22 * sh);
      fade.addColorStop(0, sky);
      fade.addColorStop(1, sky + "00");
      g.fillStyle = fade;
      g.fillRect(0, 0, W, Math.max(0, top + 0.22 * sh));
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
        if (k >= 7) {
          let face = k - 7,
            ratio = side ? 1 - a - 0.5 : a + 0.5;
          g.drawImage(
            homes,
            (face % 2) * 627 + 3 + ratio * 619,
            Math.floor(face / 2) * 627 + 3,
            2,
            621,
            u,
            y,
            stride,
            height,
          );
        } else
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
        g.globalAlpha = crate || k >= 7 ? 0.05 : 0.44;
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
          width = size * 1.55;
        left = u - width / 2;
        g.save();
        g.beginPath();
        for (
          let i = Math.max(0, Math.floor(left / 2) * 2);
          i < Math.min(W, left + width);
          i += stride
        )
          if (depth[i] > d) g.rect(i, 0, stride, H);
        g.clip();
        paintActor(g, p, f, mid, W, S, C);
        g.restore();
      }
    },
  };
}

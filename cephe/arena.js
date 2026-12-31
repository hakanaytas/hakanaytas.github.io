const T = THREE,
  $ = (s) => document.getElementById(s),
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const maps = [
  [
    "Boğaz • Yük Vapuru",
    "#a6dafa",
    "#ffac69",
    "İskele güverte",
    "Sancak güverte",
  ],
  ["Sur • İkiz Burç", "#b1d2e4", "#d99652", "Burç", "Çarşı"],
  ["İstasyon • Arka Sokak", "#99d6ff", "#dcaa7e", "Avlu", "Minibüs"],
  ["Abbara • Taş Yokuş", "#f9bea1", "#f58c47", "Abbara", "Seyir terası"],
  ["Kordon • Son Tramvay", "#8fcff8", "#e3bf82", "Rıhtım", "Saat Kulesi"],
  ["Göreme • Kızıl Geçit", "#ffd6ba", "#ffa65b", "Kaya avlusu", "Balon vadisi"],
  ["Uzungöl • Dere Yatağı", "#b8d7dd", "#a1b283", "Yayla", "Dere köprüsü"],
  ["Kaleiçi • Sarnıç", "#96d5ed", "#df9860", "Yat limanı", "Sarnıç"],
  ["Ulu Cami • Revak", "#a3cde2", "#f5b269", "Han Kapısı", "Şadırvan"],
  ["Safranbolu • Konaklar", "#afd1ef", "#df9a67", "Taş Han", "Arasta"],
  ["Midyat • Beyaz Teras", "#c3e1f7", "#fad48a", "Kemer", "Seyirlik"],
  ["Üsküdar • Çınaraltı", "#9ed9ff", "#ddad84", "Çeşme", "Çarşı"],
];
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
  await loadHeads();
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
    night = i === 3;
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
    [
      "zemin18.webp",
      "cephe17.webp",
      i >= 15 || i === 13 ? "ufuk23.webp" : "ufuk17.webp",
    ].map((url) => new T.TextureLoader().loadAsync(url)),
  );
  let strip = document.createElement("canvas");
  strip.width = 884;
  strip.height = 216;
  strip
    .getContext("2d")
    .drawImage(panorama.image, ...skyRect(panorama.image, i), 0, 0, 884, 216);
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
    new T.CylinderGeometry(62, 62, 47, 100, 1, true),
    new T.MeshBasicMaterial({ map: skyMap, side: T.BackSide, fog: false }),
  );
  dome.geometry.scale(-1, 1, 1);
  dome.material.side = T.DoubleSide;

  dome.position.y = 14;
  scene.add(dome);
  sky = dome;
  scene.fog.density = 0.011;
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
    t.anisotropy = 4;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    tex[j] = t;
    let tile = document.createElement("canvas");
    tile.width = tile.height = 512;
    tile
      .getContext("2d")
      .drawImage(
        homes.image,
        ((theme(i) % 4) * homes.image.width) / 4 + 3,
        (Math.floor(theme(i) / 4) * homes.image.height) / 2 + 3,
        homes.image.width / 4 - 6,
        homes.image.height / 2 - 6,
        0,
        0,
        512,
        512,
      );
    let face = new T.CanvasTexture(tile);
    face.colorSpace = T.SRGBColorSpace;
    face.anisotropy = 4;
    face.wrapS = T.RepeatWrapping;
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
  await buildVenue(i, tex, box);
  if (i >= 8) district26(i, box);
  if (i === 2) await districtArt(tex, box, i);
  addTerrain(tex, box, i);
  box(
    0,
    -3.6,
    0,
    150,
    1,
    150,
    i === 0 || i === 4 ? 0x256077 : 0x514c46,
    0,
    20,
    20,
  );
  if (i === 0) ferry(box);
  else scenery(i, box);
  const tileRoof = await new T.TextureLoader().loadAsync("kiremit18.webp");
  tileRoof.colorSpace = T.SRGBColorSpace;
  tileRoof.wrapS = tileRoof.wrapT = T.RepeatWrapping;
  tileRoof.repeat.set(6, 1);
  laneArt(box, i, tileRoof);
  cityFinish(i, box);
  for (let { mat, items } of Object.values(batches)) {
    let mesh = new T.InstancedMesh(cube, mat, items.length);
    items.forEach((q, j) => mesh.setMatrixAt(j, q));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
}
const REVIVE_TIME = 3.4;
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
  const turn = smooth(u * 1.65),
    rise = 1 - (1 - u) ** 2;
  const yaw = overhead.yaw + turn * (0.62 + 0.42 * u);
  const focus = 1 - 0.83 * rise;
  const x = me.x * focus,
    z = me.z * focus;
  const offset = rise * rise * (14 + 5 * u);
  return {
    height: 1.52 + rise * 30 + (under(me.x, me.z) ? 4 * (1 - rise) : 0),
    tilt: overhead.tilt * (1 - turn) - turn * 1.01,
    yaw,
    focus,
    u,
    cx: x + offset * sin(yaw),
    cz: z + offset * cos(yaw),
  };
}
function draw() {
  if (mode === "V" && !render.paint) convoyModel();
  if (scene?.userData.sea) {
    const geo = scene.userData.sea.geometry,
      v = geo.attributes.position,
      t = performance.now() * 0.001;
    for (let i = 0; i < v.count; i++)
      v.setY(
        i,
        0.19 * sin(v.getX(i) * 1.28 + t) +
          0.11 * cos(v.getZ(i) * 1.4 + t * 1.6),
      );
    v.needsUpdate = true;
  }
  const view = deathView();
  if (view) {
    if (render.paint) return render.above(view);
    cam.fov = 66;
    cam.updateProjectionMatrix();
    cam.position.set(
      view.cx,
      view.height + groundAt(me) * (1 - view.u),
      view.cz,
    );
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
    fov = zoom ? (scoped(wp) ? 23 : 43) : 66;
  cam.fov = fov;
  cam.updateProjectionMatrix();
  cam.position.set(me.x, groundAt(me) + 1.52 + Math.sin(step) * 0.022, me.z);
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
    [
      "zemin18.webp",
      "cephe17.webp",
      index >= 15 || index === 13 ? "ufuk23.webp" : "ufuk17.webp",
    ].map(async (src) => {
      let img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }),
  );
  const detail = await venueImages();
  // Floor casting for devices without WebGL. Sample a half-resolution buffer.
  const floorTex =
    detail[
      (interior(index) || index >= 15
        ? groundTile(index)
        : [5, 6, 8, 13].includes(index)
          ? 20
          : 21) - 8
    ];
  const pixels = new Uint32Array(
    floorTex.getContext("2d").getImageData(0, 0, 300, 300).data.buffer,
  );
  const floor = document.createElement("canvas");
  floor.width = 400;
  floor.height = 225;
  const fg = floor.getContext("2d"),
    bitmap = fg.createImageData(400, 225),
    colors23 = new Uint32Array(bitmap.data.buffer);
  function floorCast(w, h, f, mid, S, C) {
    const start = Math.max(0, Math.floor((225 * (mid + f * 0.03)) / h));
    if (start >= 225) return;
    for (let row = start; row < 225; row++) {
      const d = (1.52 * f) / Math.max(0.1, ((row + 0.5) * h) / 225 - mid),
        step = (d * w) / (400 * f),
        k = 300 / 3.5;
      let x = (me.x - S * d - C * step * 200) * k + 90000,
        z = (me.z - C * d + S * step * 200) * k + 90000;
      for (let u = 0; u < 400; u++, x += C * step * k, z -= S * step * k)
        colors23[row * 400 + u] =
          pixels[((z | 0) % 300) * 300 + ((x | 0) % 300)];
    }
    fg.putImageData(bitmap, 0, 0, 0, start, 400, 225 - start);
    g.globalAlpha = 0.68;
    g.drawImage(
      floor,
      0,
      start,
      400,
      225 - start,
      0,
      (start * h) / 225,
      w,
      ((225 - start) * h) / 225,
    );
    g.globalAlpha = 1;
  }
  const tiles = index === 2 ? await neighborhoodTiles() : null;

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
      g.scale(zoom, zoom * (0.68 + 0.1 * view.u));
      g.rotate(-view.yaw);
      g.translate(-me.x * view.focus, -me.z * view.focus);
      for (let [x, z, w, d] of floorZones)
        g.drawImage(tex, 5, 6, 495, 495, x - w / 2, z - d / 2, w, d);
      for (let r of bridges)
        g.drawImage(
          tex,
          5,
          530,
          495,
          460,
          r.x - r.w / 2,
          r.z - r.d / 2,
          r.w,
          r.d,
        );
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
      if (!deathmatch() && !freeBomb()) for (const s of sites) zoneIcon(g, s);
      for (let p of Object.values(team)) {
        if (p.wait || !p.hp) continue;
        g.save();
        g.translate(p.x, p.z);
        g.rotate(-p.a);
        g.fillStyle = "#222";
        g.fillRect(-0.41, -0.16, 0.82, 0.46);
        g.fillRect(0.08, -1, 0.13, 1);
        g.fillStyle = enemies(p, me) ? "#fc483b" : "#31bfff";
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
          (H * 0.5) /
          Math.tan(((zoom ? (scoped(wp) ? 23 : 43) : 66) * pi) / 360),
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
        g.drawImage(pano, ...skyRect(pano, index), 0, 0, sw + 1, sh);
        g.restore();
      }
      let top = mid - sh * 0.8,
        fade = g.createLinearGradient(0, top, 0, top + 0.22 * sh);
      fade.addColorStop(0, sky);
      fade.addColorStop(1, sky + "00");
      g.fillStyle = fade;
      g.fillRect(0, 0, W, Math.max(0, top + 0.22 * sh));
      if (interior(index)) {
        g.fillStyle = index === 11 ? "#391e15" : "#364149";
        g.fillRect(0, 0, W, Math.max(0, mid));
      }
      let ground = g.createLinearGradient(0, mid, 0, mid + H * 0.65);
      ground.addColorStop(
        0,
        interior(index) ? (index === 11 ? "#9e573e" : "#606875") : "#b3aa97",
      );
      ground.addColorStop(1, index === 2 ? "#dae1ed" : "#493f36");
      g.fillStyle = ground;
      g.fillRect(0, mid, W, H * 4);
      for (let k = 1; k < 55; k++) {
        g.fillStyle = "#0002";
        g.fillRect(0, mid + (1.52 * f) / k, W, 1);
      }
      if (index !== 0) floorCast(W, H, f, mid, S, C);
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
          y = mid + ((1.52 + groundAt(me) - groundAt(obj) - h) * f) / best;
        let a = side ? (me.z + best * dz - z) / d : (me.x + best * dx - x) / w;
        let sx = (a + 0.5) * (crate ? 1 : Math.ceil((side ? d : w) / 4));
        if (obj.skin != null) {
          const img = detail[obj.skin - 8],
            r = (a + 0.5) * Math.max(1, Math.round((side ? d : w) / 3.5));
          g.drawImage(
            img,
            Math.min(img.width - 2, (r % 1) * img.width),
            0,
            2,
            img.height,
            u,
            y,
            stride,
            height,
          );
        } else if (obj.car) {
          let u0 = a + 0.5;
          let front = side === !!obj.cross;
          let van = obj.car === 2;
          let tint = ["", "#dddcd4", "#eeeadd", "#55677a", "#f8a913"][obj.car];
          g.fillStyle = tint;
          g.fillRect(u, y, stride, height * 0.88);
          if (u0 > 0.065 && u0 < 0.935 && (front || Math.abs(a) > 0.035)) {
            g.fillStyle = "#304352";
            g.fillRect(u, y + height * 0.08, stride, height * 0.34);
          }
          g.fillStyle = "#242628";
          g.fillRect(u, y + height * 0.84, stride, height * 0.16);
          if (front) {
            g.fillStyle = Math.abs(a) > 0.25 ? "#fbdfab" : "#474540";
            g.fillRect(u, y + height * 0.61, stride, height * 0.12);
          }
        } else if (obj.tile != null) {
          const tile = tiles[obj.tile],
            pos = (side ? (dx > 0 ? a : -a) : dz < 0 ? a : -a) + 0.5;
          g.drawImage(
            tile,
            Math.min(510, pos * 512),
            0,
            2,
            512,
            u,
            y,
            stride,
            height,
          );
        } else if (k >= 7) {
          let face = k - 7,
            ratio = side ? 1 - a - 0.5 : a + 0.5;
          g.drawImage(
            homes,
            (((theme(index) % 4) + ratio * 0.988) * homes.width) / 4 + 1,
            (Math.floor(theme(index) / 4) * homes.height) / 2 + 3,
            2,
            homes.height / 2 - 6,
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
        bridgeStrip(g, me.x, me.z, dx, dz, best, u, stride, f, mid);
      }
      let others = [];
      for (let p of Object.values(team)) {
        if (p === me || p.wait || !p.hp) continue;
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

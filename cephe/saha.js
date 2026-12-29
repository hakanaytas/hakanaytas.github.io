// Articulated poses in metres, shared by WebGL and the software renderer.
const places = ["İSTANBUL", "DİYARBAKIR", "DİYARBAKIR", "DİYARBAKIR"];
const poses = new Map();
function pose(p, t) {
  const k = agentIndex(p.agent),
    [, , , shirt, build, height, hat, hair, gait] = agents[k];
  const girth = Math.sqrt(build),
    sway = (build - 1) * 0.14;
  let m = poses.get(p.id);
  if (!m || p.life !== m.life) {
    m = {
      life: p.life,
      x: p.x,
      z: p.z,
      a: p.a,
      phase: 0,
      walk: 0,
      clock: t,
      shot: p.blast,
    };
    poses.set(p.id, m);
  }
  let dt = Math.min(0.1, (t - m.clock) / 1000),
    lerp = 1 - Math.exp(-dt * 23);
  m.clock = t;
  let dx = p.x - m.x,
    dz = p.z - m.z,
    delta = Math.hypot(dx, dz);
  m.x += dx * lerp;
  m.z += dz * lerp;
  m.a += Math.atan2(sin(p.a - m.a), cos(p.a - m.a)) * lerp;
  m.walk += (Math.min(1, delta * 11) - m.walk) * lerp;
  m.phase += Math.min(delta * lerp, 0.35) * 4.9;
  if (m.shot !== p.blast) {
    m.shot = p.blast;
    m.shotTime = t;
  }
  let recoil = Math.max(0, 1 - (t - (m.shotTime ?? -999)) / 145);
  let parts = [],
    a = m.a,
    C = cos(a),
    S = sin(a),
    phase = m.phase * gait,
    stride = m.walk,
    bob = 0.036 * stride * sin(phase * 2) + 0.008 * sin(t * 0.004);
  let black = 0x191d20,
    olive = shirt,
    vest = 0x393c33,
    trim = 0x82765e,
    orange = p.side === 0 ? 0x20baff : 0xff2921;
  let footHeight = groundAt(m);
  let point = (x, y, z) => [
    m.x + x * girth * C - z * S,
    y * height + footHeight,
    m.z - x * girth * S - z * C,
  ];
  function shape(color, x, y, z, w, h, d, tilt = 0, roll = 0, box = false) {
    parts.push({
      pos: point(x, y, z),
      color,
      w: w * girth,
      h: h * height,
      d: d * girth,
      tilt,
      roll,
      box,
      a,
    });
  }
  function limb(col, x, y, z, X, Y, Z, r) {
    let l = Math.hypot(X - x, Y - y, Z - z);
    shape(
      col,
      (X + x) / 2,
      (Y + y) / 2,
      (Z + z) / 2,
      r,
      l + r * 0.38,
      r,
      -Math.atan2(Z - z, Y - y),
      -Math.asin((X - x) / l),
    );
  }
  let hip = 0.87 + bob - 0.035 * stride;
  for (let side of [-1, 1]) {
    let x = 0.132 * side,
      sw = side * sin(phase) * stride,
      up = Math.max(0, side * cos(phase)) * stride;
    let footZ = (0.36 / gait) * sw + 0.105 * side * (1 - stride),
      footY = 0.11 + 0.19 * up,
      kneeZ = 0.13 + (0.19 / gait) * sw + 0.12 * up,
      kneeY = 0.48 + 0.1 * up + bob;
    limb(olive, x, hip, 0, x * 1.1, kneeY, kneeZ, 0.235);
    limb(olive, x * 1.1, kneeY, kneeZ, x * 1.24, footY, footZ, 0.185);
    shape(vest, x * 1.13, kneeY, kneeZ + 0.077, 0.172, 0.2, 0.114);
    shape(black, x * 1.24, footY, footZ + 0.042, 0.184, 0.19, 0.325, -up * 0.6);
    shape(black, x * 1.24, footY + 0.082, footZ, 0.169, 0.19, 0.18);
    shape(
      trim,
      x * 1.74,
      hip - 0.17,
      kneeZ * 0.5,
      0.088,
      0.18,
      0.145,
      0,
      0,
      true,
    );
  }
  let y = hip + 0.41,
    z = 0.065 + 0.062 * stride - 0.05 * recoil;
  shape(olive, 0, hip, 0.01, 0.5, 0.29, 0.33);
  shape(
    olive,
    0,
    y,
    z,
    0.52 * girth,
    0.69,
    0.38 * girth,
    -0.14,
    sway * stride * sin(phase),
  );
  if (build > 1.1)
    shape(
      olive,
      0,
      y - 0.15,
      z + 0.085,
      0.55 * girth,
      0.45,
      0.46 * girth,
      -0.11,
    );
  shape(shirt, 0, y + 0.16, z - 0.015, 0.62, 0.318, 0.39);
  shape(hat, 0, y + 0.2, z, 0.39, 0.095, 0.397);
  shape(black, 0, hip + 0.085, 0, 0.49, 0.093, 0.345, 0, 0, true);
  shape(vest, 0, y + 0.015, z, 0.36, 0.29, 0.352, -0.14, 0, true);
  shape(vest, 0, y, z - 0.197, 0.37, 0.46, 0.16);
  for (let j = -1; j <= 1; j++)
    shape(
      trim,
      0.128 * j,
      y - 0.067,
      z + 0.174,
      0.106,
      0.172,
      0.08,
      -0.1,
      0,
      true,
    );
  // Face, hair and accessories are articulated with the neck.
  const skin = [0xe0a06b, 0xcb8e61, 0xc98e65, 0xe5a374, 0x9e5f3f][k % 5];
  const lean = 0.018 * stride * sin(phase) + 0.006 * sin(t * 0.003),
    chin = y + 0.35 + 0.014 * recoil;
  function face(col, x, h, f, w, H, d, roll = 0, box = false) {
    shape(col, x + lean, chin + h, z + 0.065 + f, w, H, d, 0, roll, box);
  }
  face(skin, 0, -0.12, -0.02, 0.152, 0.165, 0.154);
  face(skin, 0, 0.008, 0, 0.306, 0.379, 0.308);
  face(skin, 0, -0.059, 0.013, 0.281, 0.235, 0.289);
  face(skin, 0, -0.012, 0.149, 0.061, 0.086, 0.064);
  face(0x633323, 0, -0.079, 0.151, 0.098, 0.017, 0.018);
  for (let side of [-1, 1]) {
    face(skin, side * 0.145, -0.012, 0.003, 0.052, 0.089, 0.059);
    face(black, side * 0.06, 0.023, 0.145, 0.035, 0.035, 0.016);
    face(black, side * 0.062, 0.057, 0.14, 0.076, 0.016, 0.016, -side * 0.14);
    if ([0, 2, 10].includes(k)) {
      face(
        k === 2 ? 0xf5bc49 : black,
        side * 0.069,
        0.02,
        0.153,
        0.137,
        0.103,
        0.044,
      );
      face(
        k === 0 ? 0x955018 : 0x253441,
        side * 0.069,
        0.023,
        0.169,
        0.117,
        0.08,
        0.022,
      );
      face(0xf5cd99, side * 0.069 - 0.018, 0.041, 0.181, 0.039, 0.007, 0.005);
    }
    if ([0, 1, 2, 5, 8, 14].includes(k))
      face(
        hair,
        side * 0.058,
        -0.047,
        0.152,
        k === 1 ? 0.115 : 0.159,
        k === 1 ? 0.024 : 0.063,
        0.047,
        side * 0.17,
      );
    if ([3, 6, 10, 13].includes(k))
      face(hair, side * 0.137, 0.007, -0.056, 0.083, 0.295, 0.19);
    if (k === 13) face(0x252036, side * 0.18, 0, 0.005, 0.099, 0.151, 0.139);
  }
  if ([4, 11, 12].includes(k))
    face(hair, 0, -0.098, 0.051, 0.302, k === 11 ? 0.32 : 0.219, 0.254);
  if (![2, 4].includes(k)) {
    face(hair, 0, 0.103, -0.035, 0.331, 0.197, 0.323);
    face(hat, 0, 0.138, 0, 0.346, 0.169, 0.343);
    if ([0, 1, 5, 8, 9, 12, 14].includes(k))
      face(hat, 0, 0.111, 0, 0.353, 0.066, 0.367, 0, true);
    if (k === 1) face(hat, 0, 0.18, 0.005, 0.274, 0.169, 0.282, 0, true);
    if ([3, 8, 9, 11, 12].includes(k))
      face(k === 8 ? black : hat, 0, 0.106, 0.142, 0.336, 0.036, 0.232);
    if (k === 5 || k === 7)
      for (let i = -1; i <= 1; i++)
        face(
          hat,
          i * 0.105,
          k === 5 ? 0.224 : 0.152,
          0.02,
          0.203,
          0.193,
          0.317,
        );
    if (k === 6 || k === 10) face(hair, 0, 0.055, -0.207, 0.193, 0.359, 0.22);
    if (k === 13) face(hair, -0.038, 0.182, 0.046, 0.342, 0.138, 0.241, 0.28);
  }
  for (let side of [-1, 1]) {
    shape(
      trim,
      side * 0.168,
      y + 0.156,
      z + 0.143,
      0.055,
      0.178,
      0.046,
      -0.14,
      0,
      true,
    );

    shape(
      black,
      side * 0.226,
      hip + 0.08,
      0.015,
      0.087,
      0.144,
      0.198,
      0,
      0,
      true,
    );
    for (let n = 0; n < 3; n++)
      shape(
        0x777663,
        side * 0.103,
        y + 0.048 + n * 0.031,
        z + 0.188,
        0.166,
        0.015,
        0.017,
        0,
        0,
        true,
      );
    let x = side * 0.262 * girth,
      ex = x * 1.26,
      ey = y - 0.086 + 0.025 * stride * sin(phase) * side,
      ez = z + (side > 0 ? 0.11 : 0.235);
    limb(olive, x, y + 0.173, z, ex, ey, ez, 0.173);
    shape(orange, x * 1.097, y + 0.09, z + 0.054, 0.204, 0.108, 0.204);
    limb(
      olive,
      ex,
      ey,
      ez,
      0.084,
      y + 0.119,
      z + (side > 0 ? 0.32 : 0.602),
      0.139,
    );
    shape(
      black,
      0.084,
      y + 0.119,
      z + (side > 0 ? 0.32 : 0.602),
      0.134,
      0.135,
      0.155,
    );
  }
  shape(
    black,
    0.084,
    y + 0.204,
    z + 0.39,
    0.095,
    0.112,
    0.65,
    -recoil * 0.1,
    0,
    true,
  );
  shape(
    gunPaint[p.w],
    0.084,
    y + 0.231,
    z + 0.48,
    0.104,
    0.074,
    p.w === 9 ? 0.21 : 0.44,
    -recoil * 0.1,
    0,
    true,
  );
  if (scoped(p.w)) shape(black, 0.084, y + 0.312, z + 0.406, 0.09, 0.09, 0.39);
  shape(black, 0.084, y + 0.117, z + 0.429, 0.071, 0.185, 0.112, 0.18, 0, true);
  shape(0x343837, 0.084, y + 0.295, z + 0.352, 0.072, 0.075, 0.151, 0, 0, true);
  shape(
    black,
    0.084,
    y + 0.216 + recoil * 0.04,
    z + 0.792,
    0.047,
    0.046,
    0.305,
    0,
    0,
    true,
  );
  if (recoil > 0.46)
    shape(0xffba37, 0.084, y + 0.23, z + 0.97, 0.133, 0.15, 0.255);
  shape(orange, 0, y + 0.09, z - 0.277, 0.25, 0.09, 0.025, 0, 0, true);
  shape(orange, 0, y + 0.11, z + 0.208, 0.22, 0.064, 0.018, 0, 0, true);
  return parts;
}
let rigs;
function drawActors(t) {
  if (!rigs) {
    let cloth = document.createElement("canvas");
    cloth.width = cloth.height = 128;
    let cg = cloth.getContext("2d");
    cg.fillStyle = "#e7e6de";
    cg.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1300; i++) {
      cg.fillStyle = ["#ffffff88", "#9b9b9777", "#5c5c5a99", "#161a1233"][
        i % 4
      ];
      cg.fillRect(
        Math.random() * 128,
        Math.random() * 128,
        Math.random() * 16,
        Math.random() * 7,
      );
    }
    let fabric = new T.CanvasTexture(cloth);
    rigs = [
      new T.SphereGeometry(0.5, 10, 8),
      new T.BoxGeometry(),
      new T.CircleGeometry(0.47, 12),
    ].map((geo, i) => {
      let mat =
        i === 2
          ? new T.MeshBasicMaterial({ transparent: true, opacity: 0.46 })
          : new T.MeshStandardMaterial({ roughness: 0.72, map: fabric });
      let mesh = new T.InstancedMesh(geo, mat, 1000);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });
  }
  for (let r of rigs) r.count = 0;
  let obj = new T.Object3D(),
    color = new T.Color();
  function put(r, col) {
    obj.updateMatrix();
    r.setMatrixAt(r.count, obj.matrix);
    r.setColorAt(r.count++, color.setHex(col));
  }
  for (let p of Object.values(team)) {
    if (p === me || p.hp <= 0) continue;
    for (let v of pose(p, t)) {
      obj.position.set(...v.pos);
      obj.scale.set(v.w, v.h, v.d);
      obj.rotation.set(v.tilt, v.a, v.roll, "YXZ");
      put(rigs[+v.box], v.color);
    }
    obj.position.set(p.x, groundAt(p) + 0.015, p.z);
    obj.scale.set(1, 1, 1);
    obj.rotation.set(-pi / 2, 0, 0);
    put(rigs[2], 0);
  }
  for (let r of rigs) {
    r.instanceMatrix.needsUpdate = true;
    if (r.instanceColor) r.instanceColor.needsUpdate = true;
  }
}
function paintActor(g, p, f, mid, W, S, C) {
  let parts = pose(p, performance.now());
  for (let v of parts) {
    let [x, y, z] = v.pos;
    x -= me.x;
    z -= me.z;
    v.dz = -x * S - z * C;
    v.px = ((x * C - z * S) * f) / v.dz + W / 2;
    v.py = mid + ((1.52 + groundAt(me) - y) * f) / v.dz;
  }
  for (let v of parts.sort((a, b) => b.dz - a.dz)) {
    if (v.dz < 0.06) continue;
    let scale = f / v.dz,
      c = cos(v.a - me.a),
      s = sin(v.a - me.a);
    g.save();
    g.translate(v.px, v.py);
    g.rotate(v.roll * c + v.tilt * s);
    let w = scale * Math.hypot(c * v.w, s * v.d),
      h = scale * v.h;
    let grad = g.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    grad.addColorStop(0, "#19181b");
    grad.addColorStop(0.7, "#" + v.color.toString(16).padStart(6, "0"));
    grad.addColorStop(1, "#312e29");
    g.fillStyle = grad;
    if (v.box) g.fillRect(-w / 2, -h / 2, w, h);
    else {
      g.beginPath();
      g.ellipse(0, 0, w / 2, h / 2, 0, 0, pi * 2);
      g.fill();
    }
    g.restore();
  }
}
function weaponView(t) {
  let scope = zoom && scoped(wp);
  $("optic").hidden = !scope;
  $("hands").hidden = scope || !me.hp;
  if (scope) return;
  let reload = sin((pi * Math.max(0, loading)) / 1.46),
    breath = sin(t * 0.0022) * 0.6;
  if ($("rifle").dataset.gun !== String(wp)) {
    $("rifle").dataset.gun = wp;
    $("rifle").style.backgroundImage = sheet(wp);
    $("rifle").style.backgroundPosition = gunPos(wp);
    $("burst").style.left =
      [13, 7, 6, 13, 21, 24, 16, 21, 20, 27, 15, 20][wp] + "%";
    $("burst").style.top =
      [18, 21, 18, 25, 23, 24, 20, 22, 22, 28, 20, 22][wp] + "%";
  }
  $("burst").hidden = kick < 0.63;
  $("hands").style.transform =
    "translate(" +
    ((zoom ? -11 : 0) + 1.2 * sin(step) + breath) +
    "%," +
    (19 +
      cos(step) * 1.3 +
      breath -
      4 * kick +
      reload * 43 +
      (sprint ? 12 : 0)) +
    "%) rotate(" +
    (kick * 4 - 29 * reload) +
    "deg)";
}
let flags = [];
function scenery(i, box) {
  let basalt = i === 1,
    stone = basalt ? 0x585963 : 0xd5c59e;
  blocks.forEach(({ x, z, w, d, h, k }, j) => {
    if (blocks[j].tile != null || blocks[j].stairs || blocks[j].car) return;
    if (k === 0 || Math.abs(x) > 18 || Math.abs(z) > 18) {
      const steps = Math.ceil(Math.max(w, d) / 1.5),
        dx = w > d ? w / steps : 0,
        dz = w > d ? 0 : d / steps;
      for (let n = 0; n < steps; n++) {
        let xx = x + dx * (n - (steps - 1) / 2),
          zz = z + dz * (n - (steps - 1) / 2);
        let top = elevation(xx, zz) + h;
        if (k === 4) {
          box(x, top - h / 2, z, w, h, d, 0xffffff, 3);
          break;
        }
        box(
          xx,
          (top - 3) / 2,
          zz,
          dx || w,
          top + 3,
          dz || d,
          k === 0 ? stone : 0x928778,
          1,
        );
        box(xx, top, zz, (dx || w) + 0.04, 0.11, (dz || d) + 0.04, 0x56534d);
      }
      return;
    }
    if (k >= 7) {
      box(x, h / 2, z, w, h, d, 0xffffff, k - 3);
      box(
        x,
        h + 0.055,
        z,
        w + 0.38,
        0.16,
        d + 0.38,
        i === 2 ? 0xfffbff : basalt ? 0x454443 : 0x854e39,
      );
      box(x, 0.12, z, w + 0.14, 0.24, d + 0.14, 0x706457);
      for (let a of [-1, 1]) {
        box(x + a * w * 0.49, h * 0.5, z - d * 0.504, 0.06, h, 0.06, 0x494442);
        if (k === 9) {
          for (let n = 0; n < 12; n++) {
            box(
              x - w / 2 + ((n + 0.5) * w) / 12,
              h * 0.405,
              z + a * (d / 2 + 0.28),
              w / 12,
              0.08,
              0.58,
              n % 2 ? 0xe8deb9 : 0xaf3421,
            );
            box(
              x - w / 2 + ((n + 0.5) * w) / 12,
              h * 0.385,
              z + a * (d / 2 + 0.57),
              w / 12,
              0.19,
              0.04,
              n % 2 ? 0xe8deb9 : 0xaf3421,
            );
          }
        }
      }
    } else if (k === 4) box(x, h / 2, z, w, h, d, 0xffffff, 3);
    else {
      let wall = k === 0 || k === 2;
      box(
        x,
        h / 2,
        z,
        w,
        h,
        d,
        wall ? stone : j % 2 ? 0x486976 : 0xa2462e,
        wall ? 1 : 2,
        k === 0 ? 12 : 2,
        1,
      );
      box(x, h, z, w + 0.08, 0.12, d + 0.08, wall ? stone : 0x31393a);
      if (k === 2 && basalt)
        for (let n = 0; n < 4; n++)
          box(x - 1.6 + n, h + 0.3, z, 0.55, 0.6, d, stone, 1);
    }
  });
  // Street lights, public signs and flags along the outside edge
  let f = document.createElement("canvas");
  f.width = 300;
  f.height = 200;
  let c = f.getContext("2d");
  c.fillStyle = "#e30a17";
  c.fillRect(0, 0, 300, 200);
  for (let [x, r, color] of [
    [100, 50, "white"],
    [112.5, 40, "#e30a17"],
  ]) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, 100, r, 0, pi * 2);
    c.fill();
  }
  c.fillStyle = "white";
  c.beginPath();
  for (let j = 0; j < 10; j++) {
    let a = (j * pi) / 5 + pi,
      r = j % 2 ? 10 : 25;
    c.lineTo(166 + r * cos(a), 100 + r * sin(a));
  }
  c.fill();
  let flag = new T.CanvasTexture(f);
  flag.colorSpace = T.SRGBColorSpace;
  for (let side of [-1, 1]) {
    for (let x of [-7, 0, 7]) {
      let z = side * 25.48;
      box(x, 2, z, 0.085, 4, 0.085, 0x252c31);
      box(x, 3.9, z, 0.33, 0.5, 0.33, 0xffe5a6);
      box(x, 4.2, z, 0.5, 0.13, 0.5, 0x252c31);
      if (x === 0) {
        box(x, 2.92, z, 2.6, 0.88, 0.13, 0x18344a);
        let sign = document.createElement("canvas");
        sign.width = 512;
        sign.height = 160;
        let ctx = sign.getContext("2d");
        ctx.fillStyle = "#18344a";
        ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 6;
        ctx.strokeRect(7, 7, 498, 146);
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "bold 36px Arial";
        ctx.fillText(places[i], 256, 57);
        ctx.font = "bold 56px Arial";
        ctx.fillText(maps[i][0], 256, 126, 476);
        let tx = new T.CanvasTexture(sign);
        tx.colorSpace = T.SRGBColorSpace;
        let board = new T.Mesh(
          new T.PlaneGeometry(2.59, 0.87),
          new T.MeshBasicMaterial({ map: tx }),
        );
        board.position.set(0, 2.92, z - side * 0.075);
        board.rotation.y = side > 0 ? pi : 0;
        scene.add(board);
      }
    }
    for (let n of [-1, 1]) {
      let x = (north - 1) * n,
        z = 25.48 * side;
      box(x, 3.6, z, 0.075, 7.2, 0.075, 0x999999);
      let obj = new T.Mesh(
        new T.PlaneGeometry(2.4, 1.6, 16, 3),
        new T.MeshBasicMaterial({ map: flag, side: T.DoubleSide }),
      );
      obj.position.set(x + 1.2, 6.33, z);
      scene.add(obj);
      flags.push(obj);
    }
  }
  if (basalt) {
    for (let x of [-16, -8, 7, 16]) {
      let tower = new T.Mesh(
        new T.CylinderGeometry(3.4, 3.8, 7, 20),
        new T.MeshLambertMaterial({ color: 0x535050 }),
      );
      tower.position.set(x, 3.5, 33);
      scene.add(tower);
      for (let j = 0; j < 12; j++)
        box(
          x + 3.1 * sin((j * pi) / 6),
          7.4,
          33 + 3.1 * cos((j * pi) / 6),
          0.85,
          0.88,
          0.84,
          0x555561,
          1,
        );
    }
  }
  if (i === 0 || i === 4) {
    for (let j = -9; j < 10; j++)
      box(j * 2, 0.013, 0, 0.067, 0.018, 35, 0x706356);
    for (let j = -4; j <= 4; j++)
      box(0, 0.014, j * 4, 35, 0.018, 0.046, 0x71675b);
  }
}
function waveFlags(t) {
  for (let obj of flags) {
    let v = obj.geometry.attributes.position;
    for (let j = 0; j < v.count; j++) {
      let x = v.getX(j) + 1.2;
      v.setZ(
        j,
        x * 0.115 * sin(4 * x - t * 0.006 + obj.position.x + v.getY(j) * 0.6),
      );
    }
    v.needsUpdate = true;
  }
}

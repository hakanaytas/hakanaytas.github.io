// Host sends only progress. The deterministic route is reconstructed on each client.
let convoy = null;
function planConvoy() {
  const start = baseAt(0),
    finish = baseAt(1);
  for (const radius of [1.52, 1.33, 1.14, 0.95, 0.8, 0.65, 0.5, 0.44]) {
    let nodes = new Map();
    for (let i = -39; i <= 39; i++)
      for (let j = -33; j <= 33; j++) {
        const x = i * 0.75,
          z = j * 0.75;
        if (free(x, z, radius))
          nodes.set(i * 100 + j, { x, z, id: i * 100 + j });
      }
    const near = (p) =>
      [...nodes.values()].reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b));
    const from = near(start),
      to = near(finish),
      open = [from];
    from.prev = null;
    for (let v of open) {
      if (v === to) break;
      for (let delta of [100, 1, -100, -1, 101, 99, -101, -99]) {
        let q = nodes.get(v.id + delta);
        if (!q || q.prev !== undefined || !clear(q, v, radius)) continue;
        q.prev = v;
        open.push(q);
      }
    }
    if (!to.prev) continue;
    let path = [to],
      v = to;
    while (v.prev) {
      let q = v.prev;
      while (q.prev && clear(v, q.prev, radius)) q = q.prev;
      path.unshift(q);
      v = q;
    }
    let total = 0;
    for (let j = 0; j < path.length; j++) {
      let p = path[j];
      if (j) total += dist(p, path[j - 1]);
      p.end = total;
      delete p.prev;
    }
    convoy = {
      path,
      total,
      radius,
      travel: 0,
      unattended: 0,
      speed: 0,
      state: "Eşlik bekliyor",
    };
    convoyAt(0);
    return;
  }
  throw Error("Araç rotası bulunamadı");
}
function convoyAt(distance) {
  const o = convoy,
    p = o.path;
  o.travel = distance;
  const j = p.findIndex((v, i) => i && v.end >= distance),
    a = p[j - 1],
    b = p[j],
    t = (distance - a.end) / (b.end - a.end);
  o.x = a.x + (b.x - a.x) * t;
  o.z = a.z + (b.z - a.z) * t;
  o.angle = Math.atan2(b.x - a.x, b.z - a.z);
}
function tickConvoy(dt) {
  const o = convoy;
  if (left <= 0) {
    scores[1] = 1;
    o.state = "Süre doldu";
    return;
  }
  let active = [0, 0];
  for (const p of Object.values(team))
    if (p.hp && !p.wait && dist(p, o) < (p.side ? 3.6 : 5) && clear(p, o))
      active[p.side]++;
  const was = o.unattended;
  o.unattended = active[0] ? 0 : was + dt;
  const reverse = !active[0] && o.travel > 0 && o.unattended > 1.5;
  const moving = active[0] && !active[1];
  const speed = Math.min(2.35, Math.max(1.05, o.total / 52));
  const target = moving
    ? speed * (1 + 0.13 * Math.min(2, active[0] - 1))
    : reverse
      ? -0.62 * speed
      : 0;
  if (!target || o.speed * target < 0) o.speed = 0;
  const step = reverse ? Math.min(dt, o.unattended - 1.5) : dt;
  o.speed += Math.max(-step * 2.2, Math.min(step * 2.2, target - o.speed));
  if (o.speed)
    convoyAt(Math.max(0, Math.min(o.total, o.travel + step * o.speed)));
  o.state = moving
    ? "İlerliyor"
    : reverse && o.travel > 0
      ? "Geri çekiliyor"
      : active[1]
        ? "Yol kesildi"
        : o.travel > 0
          ? "Eskort yok"
          : "Eşlik bekliyor";
  if (o.travel >= o.total) {
    scores[0] = 1;
    left = 0;
    o.state = "Araç ulaştı";
  }
}
function convoyHud() {
  const o = convoy;
  $("task").hidden = false;
  $("task").textContent =
    (me.side ? "DURDUR" : "KORU") +
    " • %" +
    Math.floor((100 * o.travel) / o.total) +
    " · " +
    o.state +
    " · " +
    Math.round(dist(o, me)) +
    " m";
}
function convoyBot(p, dt, enemy) {
  const o = convoy;
  if (enemy && (dist(p, o) < 6 || dist(p, enemy) < 8)) return false;
  if (dist(p, o) < (p.side ? 3 : 3.8) && clear(p, o)) {
    // Circulate around the hull to expose a line of sight instead of freezing on either side.
    if (!enemy && o.state === "Yol kesildi") {
      const a = Math.atan2(p.x - o.x, p.z - o.z),
        r = p.side ? 2.9 : 3.5;
      p.orbit ??= Number(p.id.slice(3)) % 2 ? 1 : -1;
      let t = a + 0.42 * p.orbit,
        q = { x: o.x + r * sin(t), z: o.z + r * cos(t) };
      if (!clear(p, q, 0.4)) p.orbit *= -1;
      else move(p, q.x - p.x, q.z - p.z, dt * 2.3);
    }
    const front = p.side ? o : baseAt(1);
    p.a = Math.atan2(p.x - front.x, p.z - front.z);
    return true;
  }
  if ((p.path -= dt) <= 0 || !p.goal || dist(p, p.goal) < 0.35) {
    p.goal = clear(p, o, 0.4) ? o : route(p, o);
    p.path = 0.3;
  }
  let x = p.goal.x - p.x,
    z = p.goal.z - p.z;
  p.a = Math.atan2(-x, -z);
  move(p, x, z, dt * (3.6 + config.diff * 0.35));
  return true;
}
function convoyRadar(g) {
  const o = convoy;
  g.beginPath();
  g.moveTo(o.x, o.z);
  for (let v of o.path) if (v.end > o.travel) g.lineTo(v.x, v.z);
  g.strokeStyle = "#ffd164";
  g.lineWidth = 0.55;
  g.stroke();
  g.save();
  g.translate(o.x, o.z);
  g.rotate(-o.angle);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(0, 4.1);
  g.lineTo(-1.5, 1.7);
  g.lineTo(1.5, 1.7);
  g.fill();
  g.restore();
  g.fillStyle = "#ffb027";
  g.fillRect(o.x - 1.25, o.z - 1.25, 2.5, 2.5);
}
// A fictional wheeled patrol carrier. Bake fixed panels into one mesh for mobile.
function patrolBody() {
  const body = new T.Group(),
    wheelset = [];
  const olive = 0x656c48,
    shade = 0x414a33,
    edge = 0x93906b,
    rubber = 0x191c1b,
    steel = 0x303632,
    glass = 0x183442;
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.14,
    flatShading: true,
    side: T.DoubleSide,
  });
  let verts = [],
    tones = [];
  function face(c, a, b, d, e) {
    const color = new T.Color(c);
    for (const v of e ? [a, b, d, a, d, e] : [a, b, d]) {
      verts.push(...v);
      tones.push(color.r, color.g, color.b);
    }
  }
  function bake() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
    geo.computeVertexNormals();
    verts = [];
    tones = [];
    const mesh = new T.Mesh(geo, mat);
    mesh.receiveShadow = true;
    body.add(mesh);
    return mesh;
  }
  function place(geo, c, x, y, z, rx = 0, ry = 0, rz = 0) {
    geo.rotateX(rx);
    geo.rotateY(ry);
    geo.rotateZ(rz);
    geo.translate(x, y, z);
    const ar = geo.index ? geo.toNonIndexed() : geo;
    const color = new T.Color(c);
    for (const f of ar.attributes.position.array) verts.push(f);
    for (let i = 0; i < ar.attributes.position.count; i++)
      tones.push(color.r, color.g, color.b);
  }
  const box = (x, y, z, w, h, d, c, ...angles) =>
    place(new T.BoxGeometry(w, h, d), c, x, y, z, ...angles);
  const disc = (x, y, z, r, h, c, ...angles) =>
    place(new T.CylinderGeometry(r, r, h, 20), c, x, y, z, ...angles);
  function shell(lo, hi, c) {
    const ring = ([w, y, z1, z2]) => [
      [-w, y, z1],
      [-w, y, z2],
      [w, y, z2],
      [w, y, z1],
    ];
    let a = ring(lo),
      b = ring(hi);
    face(c, ...b);
    face(c, ...a.reverse());
    a.reverse();
    for (let i = 0; i < 4; i++)
      face(c, a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
  }
  shell([0.69, 0.44, -1.83, 1.77], [1.02, 1.09, -2.01, 2.02], shade);
  shell([1.02, 1.09, -2.01, 2.02], [0.98, 1.47, -2.01, 1.85], olive);
  shell([0.98, 1.46, -2.01, 1.04], [0.8, 2.2, -1.94, 0.62], olive);
  box(0, 2.21, -0.66, 1.68, 0.085, 2.64, shade);
  box(0, 1.5, 1.42, 1.84, 0.08, 0.88, olive, 0.1);
  for (let j = -4; j <= 4; j++)
    box(j * 0.115, 1.55, 1.45, 0.072, 0.03, 0.45, steel, 0.1);
  box(0, 1.14, 2.02, 1.24, 0.45, 0.105, steel);
  for (let j = -5; j <= 5; j++)
    box(0.103 * j, 1.15, 2.086, 0.035, 0.38, 0.035, shade);
  box(0, 0.81, 2.09, 2.08, 0.21, 0.19, steel);
  box(0, 0.83, -2.08, 2.08, 0.2, 0.17, steel);
  box(0, 1.5, -2.015, 1.27, 1.23, 0.09, shade);
  box(0, 1.5, -2.07, 1.16, 1.18, 0.04, olive);
  disc(0, 1.43, -2.19, 0.48, 0.25, rubber, pi / 2);
  disc(0, 1.43, -2.33, 0.26, 0.05, shade, pi / 2);
  disc(0, 1.43, -2.37, 0.1, 0.05, steel, pi / 2);
  for (let sign of [-1, 1]) {
    const x = sign;
    box(x * 0.453, 1.845, 0.845, 0.83, 0.62, 0.055, steel, -0.52);
    box(x * 0.453, 1.845, 0.873, 0.754, 0.51, 0.055, glass, -0.52);
    box(x * 0.453, 2.01, 0.8, 0.75, 0.055, 0.04, 0x547381, -0.52);
    box(x * 0.45, 1.69, 0.99, 0.57, 0.022, 0.03, rubber, -0.19, 0.05, 0.18 * x);
    box(x * 0.81, 1.17, 2.014, 0.33, 0.24, 0.13, steel);
    disc(x * 0.81, 1.17, 2.09, 0.098, 0.05, 0xffebb6, pi / 2);
    box(x * 0.99, 1.18, 2.05, 0.073, 0.12, 0.06, 0xff8c17);
    box(x * 0.84, 1.07, -2.04, 0.19, 0.24, 0.105, 0x9a271e);
    box(x * 0.84, 1.12, -2.101, 0.17, 0.071, 0.02, 0xf1ad40);
    box(x * 0.6, 0.76, 2.22, 0.11, 0.14, 0.095, 0xa98136);
    box(x * 1.04, 1.71, 0.7, 0.41, 0.052, 0.056, steel);
    box(x * 1.24, 1.81, 0.7, 0.078, 0.25, 0.18, steel);
    for (let j = 0; j < 3; j++) {
      let z = 0.25 - j * 0.874;
      box(x * 1.006, 1.21, z, 0.04, 0.57, 0.84, shade);
      box(x * 1.032, 1.21, z, 0.023, 0.51, 0.78, j === 1 ? 0x565e40 : olive);
      box(x * 0.916, 1.81, z, 0.06, 0.46, 0.69, steel, 0, 0, 0.235 * x);
      box(x * 0.953, 1.815, z, 0.034, 0.325, 0.56, glass, 0, 0, 0.235 * x);
      box(x * 1.058, 1.38, z - 0.24, 0.04, 0.052, 0.17, rubber);
      for (let a of [-1, 1])
        box(x * 1.064, 1.19 + a * 0.16, z + 0.365, 0.045, 0.083, 0.105, edge);
    }
    box(x * 1.07, 0.63, 0, 0.19, 0.085, 1.28, steel);
    for (let z of [1.38, -1.38]) {
      box(x * 1.015, 1.135, z, 0.39, 0.103, 0.91, shade);
      for (let a of [-1, 1])
        box(x * 1.015, 1.02, z + a * 0.49, 0.381, 0.095, 0.35, shade, 0.72 * a);
    }
  }
  disc(0, 2.31, -0.45, 0.54, 0.13, olive);
  disc(0, 2.43, -0.45, 0.38, 0.13, shade);
  box(0, 2.59, -0.39, 0.56, 0.23, 0.52, olive);
  box(0, 2.59, -0.112, 0.29, 0.116, 0.056, glass);
  for (let s of [-1, 1]) {
    box(0.68 * s, 2.33, -1.7, 0.15, 0.18, 0.14, steel);
    box(0.68 * s, 2.92, -1.77, 0.021, 1.19, 0.021, rubber, 0.12);
  }
  box(0, 2.3, 0.51, 1.15, 0.11, 0.16, steel);
  for (let j = -3; j <= 3; j++)
    box(j * 0.148, 2.308, 0.597, 0.11, 0.063, 0.024, 0xffefd5);
  bake();
  for (let s of [-1, 1])
    for (let z of [-1.38, 1.38]) {
      disc(0, 0, 0, 0.512, 0.39, rubber, 0, 0, pi / 2);
      for (let j = 0; j < 22; j++) {
        const a = (j * pi) / 11;
        box(0, 0.511 * cos(a), 0.511 * sin(a), 0.41, 0.062, 0.092, 0x262927, a);
      }
      disc(0.2 * s, 0, 0, 0.32, 0.053, steel, 0, 0, pi / 2);
      disc(0.23 * s, 0, 0, 0.241, 0.058, olive, 0, 0, pi / 2);
      disc(0.27 * s, 0, 0, 0.105, 0.08, shade, 0, 0, pi / 2);
      for (let j = 0; j < 8; j++)
        box(
          0.27 * s,
          0.173 * cos((j * pi) / 4),
          0.173 * sin((j * pi) / 4),
          0.033,
          0.044,
          0.044,
          steel,
        );
      const wheel = bake();
      wheel.position.set(0.963 * s, 0.535, z);
      wheelset.push(wheel);
    }
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial({
      color: 0x080909,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -pi / 2;
  shadow.position.y = 0.032;
  shadow.scale.set(1.3, 2.5, 1);
  body.add(shadow);
  body.userData.wheels = wheelset;
  return body;
}
function convoyModel() {
  const o = convoy,
    t = performance.now();
  if (!o.mesh) {
    o.mesh = patrolBody();
    scene.add(o.mesh);
    o.mesh.scale.setScalar(Math.min(0.94, o.radius * 0.87));
    o.yaw = o.angle;
    o.last = t;
    o.roll = o.travel;
  }
  const dt = Math.min(0.15, (t - o.last) * 0.001);
  o.last = t;
  o.yaw +=
    Math.atan2(sin(o.angle - o.yaw), cos(o.angle - o.yaw)) *
    (1 - Math.exp(-dt * 9));
  const h = (d) => elevation(o.x + d * sin(o.yaw), o.z + d * cos(o.yaw)),
    heel = (d) => elevation(o.x + d * cos(o.yaw), o.z - d * sin(o.yaw));
  o.mesh.rotation.set(
    -Math.atan2(h(1) - h(-1), 2),
    o.yaw,
    Math.atan2(heel(0.8) - heel(-0.8), 1.6),
    "YXZ",
  );
  const ease = 1 - Math.exp(-dt * 24);
  if (
    !o.mesh.userData.placed ||
    Math.hypot(o.mesh.position.x - o.x, o.mesh.position.z - o.z) > 1
  ) {
    o.mesh.position.set(o.x, groundAt(o) + 0.02, o.z);
    o.mesh.userData.placed = true;
  } else
    o.mesh.position.lerp(new T.Vector3(o.x, groundAt(o) + 0.02, o.z), ease);
  o.roll += (o.travel - o.roll) * (1 - Math.exp(-dt * 22));
  for (let w of o.mesh.userData.wheels)
    w.rotation.x = o.roll / (0.535 * o.mesh.scale.x);
}
const patrolViews = new Image();
patrolViews.src = "devriye22.webp";
function convoyOverlay(g, project, tag, scale) {
  const o = convoy,
    v = project(o, groundAt(o) + 2.45);
  if (render.paint && clear(me, o) && patrolViews.naturalWidth) {
    const center = project(o, groundAt(o) + 1.3);
    if (center) {
      const j =
        ((Math.round(
          (8 * (o.angle - Math.atan2(me.x - o.x, me.z - o.z))) / pi,
        ) %
          16) +
          16) %
        16;
      const w = (scale * 6 * Math.min(0.94, o.radius * 0.87)) / center.d;
      g.drawImage(
        patrolViews,
        (j % 4) * 400,
        Math.floor(j / 4) * 300,
        400,
        300,
        center.x - w / 2,
        center.y - 0.39 * w,
        w,
        w * 0.75,
      );
    }
  }
  if (!v) return;
  tag(v, "ZIRHLI · " + Math.round(dist(me, o)) + " m", "#ffd357");
}
function separateEscort(p) {
  const o = convoy;
  if (dist(p, o) > 3.3) return;
  const size = Math.min(0.94, o.radius * 0.87),
    s = sin(o.angle),
    c = cos(o.angle);
  const w = size * 1.18 + 0.36,
    l = size * 2.37 + 0.38;
  const x = (p.x - o.x) * c - (p.z - o.z) * s,
    z = (p.x - o.x) * s + (p.z - o.z) * c;
  if (Math.abs(x) >= w || Math.abs(z) >= l) return;
  const side = Math.sign(x) || 1,
    dir = Math.sign(z) || 1;
  const opts = [
    [w * side, z],
    [x, l * dir],
    [-w * side, z],
    [x, -l * dir],
  ];
  if (l - Math.abs(z) < w - Math.abs(x)) opts.unshift(opts.splice(1, 1)[0]);
  for (let [u, v] of opts) {
    const q = { x: o.x + u * c + v * s, z: o.z + v * c - u * s };
    if (free(q.x, q.z) && clear(p, q, 0.36)) {
      Object.assign(p, q);
      return;
    }
  }
}
// Intersect the sight segment with the vehicle in its local coordinates.
function patrolCover(a, b, y) {
  if (mode !== "V" || !convoy) return false;
  const o = convoy,
    s = Math.min(0.94, o.radius * 0.87),
    c = cos(o.angle),
    u = sin(o.angle);
  const local = (p, h) => [
    (p.x - o.x) * c - (p.z - o.z) * u,
    (p.x - o.x) * u + (p.z - o.z) * c,
    h - groundAt(o),
  ];
  const p = local(a, groundAt(a) + 1.52),
    q = local(b, y);
  function hits(lo, hi) {
    let start = 0,
      end = 1;
    for (let i = 0; i < 3; i++) {
      const d = q[i] - p[i] || 1e-9,
        l = (lo[i] * s - p[i]) / d,
        r = (hi[i] * s - p[i]) / d;
      start = Math.max(start, Math.min(l, r));
      end = Math.min(end, Math.max(l, r));
      if (start > end) return false;
    }
    return true;
  }
  return (
    hits([-0.95, -2, 0.46], [0.95, 2, 1.45]) ||
    hits([-0.85, -2, 1.45], [0.85, 0.8, 2.2])
  );
}

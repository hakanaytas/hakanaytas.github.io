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
    convoy = { path, total, radius, travel: 0, state: "Eşlik bekliyor" };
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
  o.state = active[1]
    ? "Yol kesildi"
    : active[0]
      ? "İlerliyor"
      : "Eşlik bekliyor";
  if (active[0] && !active[1])
    convoyAt(
      Math.min(
        o.total,
        o.travel + dt * (1.42 + 0.24 * Math.min(2, active[0] - 1)),
      ),
    );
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
  if (enemy && dist(p, o) < 6) return false;
  if (dist(p, o) < (p.side ? 2.65 : 3.6) && clear(p, o)) return true;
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
  g.fillStyle = "#ffb027";
  g.fillRect(o.x - 1.25, o.z - 1.25, 2.5, 2.5);
}
function convoyModel() {
  const o = convoy;
  if (!o.mesh) {
    const group = (o.mesh = new T.Group());
    scene.add(group);
    function part(x, y, z, w, h, d, col) {
      let mesh = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshStandardMaterial({ color: col, roughness: 0.68 }),
      );
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    }
    const green = 0x707449,
      black = 0x172123;
    part(0, 0.8, 0, 1.66, 0.74, 2.5, green);
    part(0, 1.43, -0.27, 1.55, 0.72, 1.81, green);
    part(0, 1.85, -0.28, 1.64, 0.13, 1.98, 0x484d31);
    part(0, 1.48, 0.66, 1.45, 0.45, 0.08, black);
    part(0, 1.5, 0.72, 0.065, 0.46, 0.06, green);
    part(0, 0.66, 1.28, 1.68, 0.15, 0.15, black);
    part(0, 0.91, 1.28, 0.95, 0.29, 0.09, black);
    for (let s of [-1, 1]) {
      part(s * 0.65, 1, 1.26, 0.26, 0.17, 0.1, 0xffe799);
      part(s * 0.63, 0.86, -1.26, 0.27, 0.17, 0.09, 0xc53921);
      part(s * 0.52, 1.99, 0, 0.25, 0.15, 0.32, 0xf79920);
      part(s * 0.79, 1.48, -0.25, 0.06, 0.4, 1.5, black);
      for (let z of [-0.81, 0.81])
        for (let r of [0.42, 0.22]) {
          let tire = new T.Mesh(
            new T.CylinderGeometry(r, r, r > 0.3 ? 0.27 : 0.28, 14),
            new T.MeshStandardMaterial({ color: r > 0.3 ? black : green }),
          );
          tire.rotation.z = pi / 2;
          tire.position.set(s * 0.75, 0.46, z);
          group.add(tire);
        }
    }
    group.scale.setScalar(o.radius / 1.55);
  }
  o.mesh.position.set(o.x, groundAt(o), o.z);
  o.mesh.rotation.y = o.angle;
}
function convoyOverlay(g, project, tag, scale) {
  const o = convoy,
    v = project(o, groundAt(o) + 2.45);
  if (!v) return;
  if (render.paint && clear(me, o)) {
    const base = project(o, groundAt(o));
    if (base) {
      const w = (scale * o.radius * 1.45) / v.d;
      g.fillStyle = "#666e41";
      g.fillRect(v.x - w / 2, base.y - w * 0.79, w, w * 0.72);
      g.fillStyle = "#18252c";
      g.fillRect(v.x - w * 0.43, base.y - w * 0.7, w * 0.86, w * 0.25);
      for (const s of [-1, 1])
        g.fillRect(
          v.x + s * w * 0.37 - w * 0.1,
          base.y - w * 0.2,
          w * 0.2,
          w * 0.2,
        );
    }
  }
  tag(v, "ZIRHLI · " + Math.round(dist(me, o)) + " m", "#ffd357");
}

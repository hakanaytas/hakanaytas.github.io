// Host advances the two independent objectives. A contested point stops earning.
let pointTime = 0;
const zoneColor = (s) => ["#ffc24e", "#55ccff", "#ff7261"][s.owner + 1];
function advanceZones(dt) {
  pointTime += dt;
  const score = pointTime >= 3;
  if (score) pointTime -= 3;
  for (const s of sites) {
    const active = new Set(
      Object.values(team)
        .filter((p) => p.hp && !p.wait && dist(p, s) < 3.25 && clear(p, s))
        .map((p) => p.side),
    );
    if (active.size > 1) continue;
    if (active.size === 1) {
      const side = [...active][0],
        delta = ((side ? -1 : 1) * dt) / 3;
      s.charge = Math.max(-1, Math.min(1, s.charge + delta));
      if (s.charge >= 0.9999) s.owner = 0;
      else if (s.charge <= -0.9999) s.owner = 1;
      else if (
        (s.owner === 0 && s.charge <= 0) ||
        (s.owner === 1 && s.charge >= 0)
      )
        s.owner = -1;
    }
    if (score && s.owner >= 0 && (!active.size || active.has(s.owner)))
      scores[s.owner]++;
  }
}
function zoneIcon(g, s) {
  g.beginPath();
  g.arc(s.x, s.z, 3.45, 0, Math.PI * 2);
  g.fillStyle = zoneColor(s);
  g.fill();
  g.fillStyle = "#07101c";
  g.font = "bold 4.8px Arial";
  g.textAlign = "center";
  g.fillText(s.name, s.x, s.z + 1.7);
}
function zoneHUD() {
  const tag = $("task");
  tag.hidden = false;
  const near = sites.find((s) => dist(s, me) < 3.25 && clear(me, s));
  const label = sites
    .map((s) => s.name + " " + (s.owner === -1 ? "◇" : colors[s.owner]))
    .join("  ·  ");
  const str = near
    ? near.name +
      " · " +
      (near.owner === me.side ? "KORU" : "ELE GEÇİR") +
      " " +
      Math.max(0, Math.round(near.charge * (me.side ? -100 : 100))) +
      "%"
    : label;
  if (tag.textContent !== str) tag.textContent = str;
}
function tacticalBot(p, dt, enemy) {
  const slot = Number(p.id.slice(3)) % 5;
  const goal = dualOpen()
    ? sites[(slot + p.side) % 2]
    : objective || sites[(slot + p.side) % 2];
  const working = objective && p.side === Number(objective.armed);
  if (working && atSite(p) && (!objective.actor || objective.actor === p.id))
    return true;
  if (enemy) return false;
  if (!p.flank && slot === 2 && Math.abs(p.z) > 19)
    p.flank = { x: Math.sign(goal.x) * 22.5, z: -Math.sign(p.z) * 10.5 };
  if (p.flank && Math.abs(p.x) < 19 && Math.abs(p.z) > 14 && !p.entered) {
    p.flank.z = Math.sign(p.z) * 15;
    p.entered = true;
  }
  if (p.flank && dist(p, p.flank) < 1.6) {
    if (p.entered && Math.abs(p.flank.z) === 15)
      p.flank.z = -Math.sign(p.flank.z) * 10.5;
    else p.flank = null;
    p.path = 0;
  }
  const dest = p.flank || goal;
  if (
    !p.flank &&
    clear(p, goal, 0.4) &&
    dist(p, goal) < (working ? 1.6 : objective ? 4.3 : 2.3)
  ) {
    p.a = p.side ? Math.PI : 0;
    return true;
  }
  if ((p.path -= dt) <= 0 || !p.goal || dist(p, p.goal) < 0.25) {
    p.goal = clear(p, dest, 0.4) ? dest : route(p, dest);
    p.path = 0.35;
  }
  let x = p.goal.x - p.x,
    z = p.goal.z - p.z;
  p.a = Math.atan2(-x, -z);
  move(p, x, z, dt * (3.2 + 0.25 * config.diff));
  return true;
}
function routeLine(side, target) {
  const start = grid.find((p) => p.x === 0 && p.z === (side ? -21 : 21));
  const queue = [start],
    via = new Map([[start, null]]);
  for (let v of queue) {
    if (dist(v, target) < 0.3) {
      const chain = [];
      for (let q = v; q; q = via.get(q)) chain.unshift(q);
      return chain;
    }
    for (let q of v.edges)
      if (!via.has(q)) {
        queue.push(q);
        via.set(q, v);
      }
  }
  return [];
}
function briefing(side) {
  const dialog = $("loadingMap");
  dialog.oncancel = (e) => e.preventDefault();
  city($("briefArt"), mi);
  $("briefSide").textContent =
    places[mi] +
    " / " +
    modes[mode][0] +
    (soloMode() ? "" : " • " + (colors[side] || "5v5"));
  $("briefName").textContent = maps[mi][0];
  $("briefTask").textContent =
    deathmatch() || mode === "X"
      ? modes[mode][1]
      : config.site && side === null
        ? config.site + " • AKIN kurar, KALE imha eder."
        : config.site
          ? config.site +
            (side
              ? " bölgesini koru. Kurulan bombayı 5 sn basılı tutarak imha et."
              : " bölgesine ulaş. Bombayı kurmak için 3 sn basılı tut.")
          : "Bölgede 3 sn kal ve ele geçir. Her bölge 3 saniyede 1 puan kazandırır.";
  $("briefWay").textContent = deathmatch()
    ? "Yüksek köprü  /  Alt geçit  /  Orta yol"
    : "A  •  " + maps[mi][3] + "     /     B  •  " + maps[mi][4];
  $("loadText").textContent = "Harita yükleniyor";
  const g = $("blueprint").getContext("2d");
  g.save();
  g.clearRect(0, 0, 600, 520);
  g.translate(300, 260);
  g.scale(10, 10);
  for (let [x, z, w, d] of floorZones) {
    g.fillStyle = "#102633ed";
    g.fillRect(x - w / 2, z - d / 2, w, d);
  }
  for (let b of blocks) {
    g.fillStyle = b.k === 4 ? "#a77b53" : "#506775";
    g.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  }
  for (let s of sites) {
    const sign = Math.sign(s.x),
      z = side ? -1 : 1;
    g.strokeStyle =
      mode === "B" && config.site !== s.name ? "#84959a" : "#ffcc63";
    g.lineWidth = 0.34;
    g.setLineDash([0.7, 0.54]);
    g.beginPath();
    if (!deathmatch()) for (let v of routeLine(side, s)) g.lineTo(v.x, v.z);
    g.stroke();
    g.setLineDash([]);
    if (!deathmatch()) zoneIcon(g, s);
  }
  g.textAlign = "center";
  g.font = "bold 2.3px Arial";
  for (let n = 0; n < 2; n++) {
    g.fillStyle = n ? "#ff877b" : "#71d7ff";
    if (!soloMode())
      g.fillText(colors[n] + (n === side ? " • SEN" : ""), 0, n ? -23.5 : 24.5);
  }
  g.restore();
  dialog.showModal();
}
function laneArt(box, i) {
  const steel = 0x284653,
    brass = 0xe8aa41;
  function sign(x, y, z, width, height, label, col, rotation = 0) {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = col;
    g.fillRect(0, 0, 768, 256);
    g.strokeStyle = g.fillStyle = "#fff1cf";
    g.lineWidth = 9;
    g.strokeRect(13, 13, 742, 230);
    g.textAlign = "center";
    g.font = "900 133px Arial";
    g.fillText(label, 384, 177, 690);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ map: t }),
    );
    m.position.set(x, y, z);
    m.rotation.y = rotation;
    scene.add(m);
  }
  for (let s of [-1, 1]) {
    const high = highSide(i) === s,
      x = 24 * s;
    sign(
      0,
      2.35,
      17.56 * s,
      5.9,
      1.45,
      s > 0 ? "←  A     |     B  →" : "←  B     |     A  →",
      "#153c47",
      s > 0 ? 0 : pi,
    );
    for (let t of [-1, 1]) {
      const y = groundAt({ x, z: t * 9 });
      sign(
        s * 20,
        2.5,
        t *
          (Math.max(
            ...blocks
              .filter((o) => o.x === s * 20 && o.pier)
              .map((o) => Math.abs(o.z) + o.d / 2),
          ) +
            0.06),
        2,
        0.8,
        s > 0 ? "B" : "A",
        "#9c411e",
        t > 0 ? 0 : pi,
      );
      if (!high) {
        sign(
          x,
          2.53,
          t * (bridges[0].d / 2 + 0.13),
          4.9,
          0.64,
          (s > 0 ? "B" : "A") + "    ALT GEÇİT",
          "#123448",
          t > 0 ? 0 : pi,
        );
        for (let side of [-1, 1])
          box(
            x + side * 3.42,
            -0.23,
            t * (bridges[0].d / 2),
            0.25,
            4.8,
            0.23,
            brass,
          );
      }
      box(x + 3 * s, y + 2.7, t * 9, 0.1, 5.4, 0.1, steel);
      box(x + 2.6 * s, y + 5.4, t * 9, 1, 0.15, 0.3, 0xffda95);
    }
    // Walkable elevated deck follows the same continuous surface as the physics.
    if (high) {
      for (
        let j = -Math.floor([10, 11.5, 9, 12.5][i]);
        j <= Math.floor([10, 11.5, 9, 12.5][i]);
        j++
      ) {
        const y = elevation(x, j);
        for (let k of [-1, 1]) {
          box(x + k * 3.15, y + 0.58, j, 0.09, 1.22, 0.09, steel);
          box(x + k * 3.15, y + 1.18, j, 0.14, 0.14, 1.07, brass);
        }
        if (Math.abs(j) < [6, 5, 7, 4][i])
          box(x, y + 0.025, j, 6.5, 0.07, 0.97, 0xa7825c, 2, 3, 1);
      }
    }
    for (let k = -2; k <= 2; k++) {
      if (i !== 2)
        box(
          k * 9,
          4,
          s * 34,
          9,
          10 + 2 * Math.cos(k * 3),
          8,
          0xffffff,
          4 + [0, 1, 2, 3][i],
        );
    }
  }
  for (const s of sites) {
    if (deathmatch()) continue;
    const disc = new T.Mesh(
      new T.RingGeometry(2.95, 3.18, 48),
      new T.MeshBasicMaterial({ color: 0xffc450, side: T.DoubleSide }),
    );
    disc.rotation.x = -pi / 2;
    disc.position.set(s.x, 0.045, s.z);
    scene.add(disc);
    const dir = Math.sign(s.x);
    sign(
      19.27 * dir,
      1.9,
      highSide(i) === dir ? s.z : 5 * dir,
      2.2,
      1.9,
      s.name,
      "#964021",
      (-dir * pi) / 2,
    );
  }
  if (i === 0) {
    for (const s of [-1, 1]) {
      box(31 * s, 8, 4, 1, 16, 1, brass);
      box(30 * s, 15, 4, 1, 1, 25, brass);
      for (let j = 0; j < 9; j++)
        box(s * 31, 9 + j * 0.6, 4, 0.13, 0.12, 3, steel);
      sign(4 * s, 4.1, 7.31 * s, 5, 1.18, "KARAKÖY", "#146675", s < 0 ? pi : 0);
    }
  } else if (i === 1) {
    for (let b of blocks.filter((b) => b.k === 8)) {
      for (let x = -b.w / 2 + 0.5; x < b.w / 2; x += 1.5)
        for (let side of [-1, 1])
          box(
            b.x + x,
            b.h + 0.35,
            b.z + side * (b.d / 2 - 0.27),
            0.8,
            0.77,
            0.64,
            0x736861,
            1,
          );
      for (let side of [-1, 1])
        for (let n = 0; n < 12; n++)
          box(
            b.x + b.w * ((n + 0.5) / 12 - 0.5),
            3.2,
            b.z + side * (b.d / 2 + 0.52),
            b.w / 12,
            0.12,
            1.14,
            n % 2 ? 0xa02d22 : 0xefc18e,
          );
    }
  } else if (i === 3) {
    for (let side of [-1, 1]) {
      for (let n = -10; n <= 10; n++) {
        if (Math.abs(n) < 4) continue;
        box(side * 7.01, 2, n, 0.07, 0.91, 0.74, 0xffd293);
        box(side * 7.03, 0.66, n, 0.08, 0.21, 1, brass);
      }
      for (let n = -3; n <= 3; n++)
        box(side * 9, 0.05, n * 3, 1.88, 0.06, 0.28, steel);
      for (let x of [-0.69, 0.69])
        box(side * 9 + x, 0.09, 0, 0.09, 0.13, 21, 0x888e8f);
      sign(
        0,
        4,
        2.1 * side,
        5.6,
        1.3,
        "DİYARBAKIR",
        "#14456d",
        side > 0 ? 0 : pi,
      );
      const light = new T.PointLight(0xffba69, 32, 11);
      light.position.set(0, 4.5, side * 12);
      scene.add(light);
    }
  }
}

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
  tag.textContent = "BÖLGE " + scores[0] + " – " + scores[1] + "  /  " + str;
}
function tacticalBot(p, dt, enemy) {
  const slot = Number(p.id.slice(3)) % 5;
  if (objective?.reset) return false;
  if (
    freeBomb() &&
    !objective.armed &&
    p.side === 1 &&
    slot >= 2 &&
    matchElapsed > 4
  )
    return false;
  const goal =
    mode === "H"
      ? hotSite()
      : freeBomb()
        ? mobileGoal(p, slot)
        : dualOpen()
          ? sites[(slot + p.side) % 2]
          : objective || sites[(slot + p.side) % 2];
  const working =
    objective &&
    p.side === Number(objective.armed) &&
    (!freeBomb() || objective.armed || objective.carrier === p.id);
  const recover =
    freeBomb() && !objective.armed && objective.dropped && !p.side;
  const planting = freeBomb() && working && !objective.armed;
  if (working && eligible(p) && (!objective.actor || objective.actor === p.id))
    return true;
  if (
    enemy &&
    !(mode === "H" && slot < 2 && dist(p, goal) > 3.1 && dist(p, enemy) > 7)
  )
    return false;
  if (!p.entered && slot === 2 && !freeBomb()) {
    p.entered = true;
    const wing = point(layouts[mi][4]),
      walk = fieldFor(goal);
    const start = grid.reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b));
    const via = grid.find((v) => dist(v, wing) < 0.01);
    if (
      via &&
      fieldFor(wing).cost.get(start) + walk.cost.get(via) <=
        walk.cost.get(start) + 13
    )
      p.flank = wing;
  }
  if (p.flank && (dist(p, p.flank) < 1.6 || objective?.armed)) {
    p.flank = null;
    p.path = 0;
  }
  const dest = p.flank || goal;
  if (
    !p.flank &&
    clear(p, goal, 0.4) &&
    dist(p, goal) <
      (recover || planting ? 1.1 : working ? 1.6 : objective ? 4.3 : 2.3)
  ) {
    const threat = baseAt(1 - p.side);
    p.a = Math.atan2(p.x - threat.x, p.z - threat.z);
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
// Weighted graph distances are in metres. Diagonal steps cost sqrt(2) more.
const distanceFields = new Map();
function fieldFor(target) {
  const key = target.x + "/" + target.z;
  if (distanceFields.has(key)) return distanceFields.get(key);
  const end = grid.find((v) => dist(v, target) < 0.01);
  if (!end) return null;
  const queue = [end],
    cost = new Map([[end, 0]]),
    next = new Map();
  for (const v of queue)
    for (const n of v.edges) {
      const d = cost.get(v) + dist(v, n);
      if (d + 1e-6 < (cost.get(n) ?? Infinity)) {
        cost.set(n, d);
        next.set(n, v);
        queue.push(n);
      }
    }
  const result = { cost, next };
  distanceFields.set(key, result);
  return result;
}
function routeLine(side, target) {
  const start = grid.find((p) => dist(p, baseAt(side)) < 0.01),
    path = [],
    field = fieldFor(target);
  for (let v = start; v; v = field.next.get(v)) path.push(v);
  return path;
}
const aerial = new Image();
function tacticalPreview(side) {
  const c = $("blueprint"),
    g = c.getContext("2d"),
    X = (p) => 465 + 15 * p.x,
    Y = (p) => 405 + 15 * (0.9355 * p.z - 0.3534 * groundAt(p));
  g.drawImage(aerial, 0, 0, 930, 810);
  if (mode === "V") {
    g.strokeStyle = "#ffcf58";
    g.lineWidth = 10;
    g.beginPath();
    for (let p of convoy.path) g.lineTo(X(p), Y(p));
    g.stroke();
  }
  g.fillStyle = "#03112638";
  g.fillRect(0, 0, 930, 810);
  function marker(p, label, ink, w) {
    let x = Math.min(920 - w / 2, Math.max(w / 2 + 10, X(p))),
      y = Math.max(46, Math.min(764, Y(p)));
    g.beginPath();
    g.roundRect(x - w / 2, y - 36, w, 72, 24);
    g.fillStyle = "#071626";
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 5;
    g.stroke();
    g.fillStyle = ink;
    g.font = "900 " + (w === 78 ? 51 : 30) + "px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, x, y + 2, w - 12);
  }
  if (mode !== "V" && !deathmatch() && !freeBomb())
    for (const [j, s] of sites.entries()) {
      const path = routeLine(side, s);
      g.beginPath();
      for (const p of path) g.lineTo(X(p), Y(p));
      g.lineJoin = "round";
      g.strokeStyle = "#10141dbb";
      g.lineWidth = 12;
      g.stroke();
      g.strokeStyle = j ? "#fff4d6" : "#ffbd43";
      g.setLineDash([13, 9]);
      g.lineWidth = 7;
      g.stroke();
      g.setLineDash([]);
      marker(s, s.name, g.strokeStyle, 78);
    }
  if (!soloMode())
    for (let j = 0; j < 2; j++)
      marker(
        baseAt(j),
        colors[j] + (side === j ? " • SEN" : ""),
        j ? "#ff9685" : "#6ae4ff",
        side === j ? 188 : 113,
      );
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
    deathmatch() || mode === "H" || mode === "V" || mode === "X" || freeBomb()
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
    ? maps[mi][3] + "   •   " + maps[mi][4]
    : "A  •  " + maps[mi][3] + "     /     B  •  " + maps[mi][4];
  $("loadText").textContent = "Harita yükleniyor";
  if (freeBomb())
    $("briefWay").textContent =
      "3 sn kurulum   /   35 sn geri sayım   /   5 sn imha";
  aerial.onload = () => tacticalPreview(side);
  aerial.src = (mi < 8 ? "rota25-" : "rota26-") + mi + ".webp?v=26";
  if (mode !== "V" && !deathmatch() && !freeBomb()) {
    $("briefWay").textContent = sites
      .filter((s) => mode !== "B" || s.name === config.site)
      .map((s) => {
        const path = routeLine(side, s);
        const length = fieldFor(s).cost.get(path[0]);
        return (
          s.name +
          "  ·  " +
          maps[mi][3 + sites.indexOf(s)] +
          "   ≈ " +
          Math.round(length / 4.6) +
          " sn"
        );
      })
      .join("    /    ");
  }
  if (mode === "V")
    $("briefWay").textContent =
      "Koru 5 m · Durdur 3,6 m · " + Math.round(convoy.total) + " m güzergâh";
  $("briefHint").textContent = [
    "Kapalı salon iki yan güverteyi birbirine bağlar.",
    "İkiz burçların arasından geçebilir veya dış avluyu dolaşabilirsin.",
    "Minibüslerin arkasındaki dar sokak iki avluya açılır.",
    "Yokuştan inenleri görmek için taş geçidin iki çıkışını da kontrol et.",
    "Saat kulesi çevresinde tramvayları siper olarak kullan.",
    "Kaya bacalarının arası kısa, dış kanyon yolu daha geniş.",
    "Dere yatağı alçakta kalır. Köprü altından diğer yakaya geçebilirsin.",
    "Çeşmeli avludan iki yana ayrılan sokakları takip et.",
    "Çizgili revaktan geç veya dükkânların arkasındaki yolu kullan.",
    "Konakların arasındaki kestirme, taş duvarın öbür ucuna açılır.",
    "Üst teras avluya bakar. Beyaz evlerin arası daha korunaklıdır.",
    "Çınarlı meydanı dükkânların arkasından dolaşabilirsin.",
  ][mi];
  dialog.showModal();
}
function laneArt(box, i, tileRoof) {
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
  function solid(geo, x, y, z, color) {
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  const cyl = (x, y, z, r, b, h, col, n = 12) =>
    solid(new T.CylinderGeometry(r, b, h, n), x, y, z, col);
  const stone = 0xe2c597,
    basalt = 0x454449;
  for (const b of blocks) {
    let { x, z, h, w, d, kind, k } = b,
      y = elevation(x, z);
    if (i === 1 && k === 0) {
      const count = Math.ceil(Math.max(w, d) / 1.8);
      for (let n = 0; n < count; n++) {
        const gap = (n + 0.5) / count - 0.5,
          xx = x + (w > d ? w * gap : 0),
          zz = z + (w > d ? 0 : d * gap);
        box(xx, elevation(xx, zz) + h + 0.35, zz, 0.85, 0.76, 0.85, basalt, 1);
      }
    }
    if (k === 7 && b.tile == null) {
      if ([0, 6, 7, 9, 11].includes(i)) {
        const roof = cyl(
          x,
          y + h + 0.88,
          z,
          0,
          1,
          1.85,
          i === 6 ? 0x52372a : 0xa84929,
          4,
        );
        roof.material.map = tileRoof;
        roof.material.color.setHex(i === 6 ? 0x866e61 : 0xffffff);
        roof.geometry.rotateY(Math.PI / 4);
        roof.scale.set((w + 0.55) * 0.71, 1, (d + 0.55) * 0.71);
      }
      if (i === 1 && x * z > 0)
        solid(
          new T.SphereGeometry(2.6, 18, 10, 0, 2 * pi, 0, pi / 2),
          x,
          y + h,
          z,
          0xb7b2a6,
        );
      if (i === 1 || i === 4 || i === 7 || i === 3) {
        for (let s of [-1, 1])
          for (let j = 0; j < 14; j++)
            box(
              x + w * ((j + 0.5) / 14 - 0.5),
              y + 3,
              z + s * (d / 2 + 0.53),
              w / 14,
              0.19,
              1.16,
              j % 2 ? 0xffebc2 : i === 4 ? 0x147793 : 0xb12e1f,
            );
      }
    }
    if (kind === "tower") {
      cyl(x, y + h / 2, z, w / 2, w * 0.54, h, basalt, 18);
      for (let j = 0; j < 12; j++)
        box(
          x + w * 0.46 * sin((j * pi) / 6),
          y + h + 0.33,
          z + w * 0.46 * cos((j * pi) / 6),
          0.67,
          0.7,
          0.67,
          basalt,
        );
    }
    if (kind === "fountain") {
      cyl(x, y + 0.55, z, 2.05, 2, 1.1, stone, 8);
      cyl(x, y + 1.12, z, 1.8, 1.8, 0.06, 0x319ead);
      cyl(x, y + 1.4, z, 0.38, 0.6, 2.8, stone);
      cyl(x, y + 2, z, 1.2, 0.38, 0.6, stone);
      if (!i) cyl(x, y + 3.38, z, 0.25, 2, 1.3, 0x485661, 8);
    }
    if (kind === "clock") {
      box(x, y + 4, z, 3.7, 8, 3.7, stone, 1, 1, 3);
      box(x, y + 9, z, 4.1, 2.6, 4.1, stone);
      for (let s of [-1, 1])
        sign(
          x,
          y + 9,
          z + s * 2.07,
          2.5,
          1.6,
          "10:35",
          "#392c23",
          s > 0 ? 0 : pi,
        );
      cyl(x, y + 11, z, 0.1, 2.9, 2, 0x805339, 8);
    }
    if (kind === "tram") {
      box(x, y + 1.45, z, 2.7, 2.6, 7, 0xa61f18);
      box(x, y + 2.04, z, 2.74, 1.18, 7.04, 0x233948);
      box(x, y + 2.99, z, 2.9, 0.45, 7.3, 0xffe1ab);
      for (let n = -3; n <= 3; n++) box(x, y + 2, z + n, 2.8, 1.3, 0.12, stone);
      for (let s of [-1, 1]) {
        sign(
          x,
          y + 2.94,
          z + s * 3.67,
          2,
          0.45,
          "BOĞAZ",
          "#221e16",
          s > 0 ? 0 : pi,
        );
        box(x + s * 0.82, y + 0.04, z, 0.09, 0.09, 14, steel);
      }
    }
    if (kind === "cone") {
      cyl(x, y + 4, z, w * 0.27, w * 0.65, 9, 0xe0aa79, 9);
      cyl(x, y + 9, z, 0.4, w * 0.52, 2.2, 0x774438, 8);
    }
  }
  const bridge = bridges[0];
  if (i !== 0)
    for (const s of [-1, 1]) {
      for (const end of [-1, 1]) {
        const x = bridge.x + s * 4.26,
          z = bridge.z + end * (bridge.d / 2 - 0.28);
        box(
          x,
          (bridge.y - 3) / 2,
          z,
          0.42,
          bridge.y + 3,
          0.42,
          i === 6 ? 0x654735 : 0x948472,
          1,
        );
      }
      sign(
        bridge.x,
        bridge.y + 0.33,
        bridge.z + s * (bridge.d / 2 + 0.12),
        5,
        0.66,
        [
          "SAHİL",
          "BURÇ",
          "ALT GEÇİT",
          "ABBARA",
          "KORDON",
          "VADİ",
          "DERE",
          "KALEİÇİ",
          "REVAK",
          "KONAK",
          "TERAS",
          "MEYDAN",
        ][i],
        "#153945",
        s > 0 ? 0 : pi,
      );
    }
  if (i === 4 || i === 7) {
    box(0, -0.57, -40, 85, 0.95, 28, 0x157993);
    for (let u = -28; u <= 28; u += 2)
      box(u, 1.35, -25.87, 0.09, 0.8, 0.09, steel);
    box(0, 1.73, -25.87, 57, 0.09, 0.1, steel);
  }
  if (mode !== "V" && !deathmatch() && !freeBomb())
    for (const site of sites) {
      const geo = new T.RingGeometry(2.88, 3.14, 64);
      geo.rotateX(-pi / 2);
      const v = geo.attributes.position;
      for (let j = 0; j < v.count; j++)
        v.setY(j, elevation(site.x + v.getX(j), site.z + v.getZ(j)) + 0.064);
      const ring = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: 0xff7623, side: T.DoubleSide }),
      );
      ring.position.set(site.x, 0, site.z);
      if (mode === "H") hotRings.push(ring);
      scene.add(ring);
    }
  if (i !== 0)
    for (const s of [-1, 1])
      for (let n = 0; n < 7; n++) {
        const x = s * 31.5,
          z = n * 7 - 22;
        cyl(x, 2, z, 0.23, 0.34, 6, 0x634229);
        if (i === 6) cyl(x, 6, z, 0.1, 2.4, 9, 0x264e38);
        else
          solid(
            new T.IcosahedronGeometry(2.6, 1),
            x,
            4 + (n % 3),
            z,
            n % 2 ? 0x738637 : 0x465f2a,
          );
      }
}
// Roof trim, window ledges, rain pipes and street furniture share the batched scene.
function cityFinish(i, box) {
  const red = 0xae472d,
    iron = 0x293542;
  for (const [n, b] of blocks.entries()) {
    const { x, z, w, d, h, k } = b;
    if (k !== 7) continue;
    const y = groundAt(b),
      e = y + h;
    if (![0, 6, 7, 9, 11].includes(i)) {
      box(x, e + 0.105, z, w - 0.35, 0.13, d - 0.35, 0xe9cfb0, 1, 2, 2);
      for (let s of [-1, 1]) {
        box(x + s * (w / 2 - 0.16), e + 0.25, z, 0.2, 0.4, d, 0xb69971);
        box(x, e + 0.25, z + s * (d / 2 - 0.16), w, 0.4, 0.2, 0xb69971);
      }
      if (i !== 1) {
        box(x + 0.45, e + 0.56, z, 1.65, 0.88, 1.35, 0x766254, 1);
        box(x + 0.45, e + 1, z, 1.8, 0.1, 1.45, iron);
      }
    }
    if (b.tile != null) continue;
    for (let s of [-1, 1]) {
      const col = i === 1 ? 0xe0b686 : 0x59372b;
      box(
        x + s * (w * 0.5 - 0.2),
        y + h * 0.5,
        z + s * (d * 0.5 + 0.055),
        0.12,
        h,
        0.12,
        iron,
      );
      box(x, y + h * 0.505, z + s * d * 0.5, w + 0.2, 0.12, 0.3, col);
      box(x + s * w * 0.5, y + h * 0.505, z, 0.3, 0.12, d + 0.2, col);
      if ([0, 4, 7].includes(i)) {
        box(x, e + 0.78, z, w * 0.8, 0.13, 0.24, red);
        const u = x + s * w * 0.28,
          v = z + s * (d * 0.5 + 0.23);
        box(u, y + 3.45, v, 1.6, 0.17, 0.58, iron);
        for (let j = -3; j <= 3; j++)
          box(u + j * 0.235, y + 3.8, v + 0.24 * s, 0.04, 0.78, 0.04, iron);
        box(u, y + 4.18, v + 0.24 * s, 1.6, 0.06, 0.07, iron);
        box(u, y + 3.68, v, 1.3, 0.22, 0.33, 0x35662d);
        for (let j = -2; j <= 2; j++)
          box(
            u + j * 0.24,
            y + 3.82 + 0.06 * (j % 2),
            v,
            0.17,
            0.2,
            0.18,
            n % 2 ? 0xff4771 : 0xf98a2b,
          );
      }
    }
  }
}

// Choose the next visible section of the shortest walkable path, including
// when an objective is between navigation nodes or behind a building.
function guidance(p) {
  if (mode === "H") return hotSite();
  if (mode === "V") return convoy;
  if (objective?.armed) return objective;
  if (freeBomb() && !p.side && objective) {
    if (objective.dropped) return objective;
    const carrier = team[objective.carrier];
    if (carrier && carrier !== p) return carrier;
  }
  if (deathmatch() || freeBomb()) return baseAt(1 - p.side);
  const v = nearestWalk(p);
  const cost = (s) =>
    (fieldFor(s)?.cost.get(v) ?? Infinity) +
    (mode === "T" && s.owner === p.side ? 100 : 0);
  return cost(sites[0]) <= cost(sites[1]) ? sites[0] : sites[1];
}
function nearestWalk(p) {
  let best = null,
    d = Infinity;
  for (let v of grid) {
    let s = dist(v, p);
    if (s < d && clear(p, v, 0.37)) {
      best = v;
      d = s;
    }
  }
  return best;
}
function spawnHeading(p) {
  const goal = guidance(p),
    toward = clear(p, goal, 0.38) ? goal : route(p, goal);
  let aim = Math.atan2(p.x - toward.x, p.z - toward.z);
  if (dist(p, toward) < 0.3)
    aim = Math.atan2(p.x - baseAt(1 - p.side).x, p.z - baseAt(1 - p.side).z);
  let yaw = aim,
    best = -Infinity;
  for (let j = -12; j <= 12; j++) {
    const a = aim + (j * pi) / 12;
    let reach = 0.5;
    for (; reach <= 6; reach += 0.5)
      if (!clear(p, { x: p.x - sin(a) * reach, z: p.z - cos(a) * reach }, 0.36))
        break;
    const score =
      Math.min(5.5, reach) + 2.6 * cos(a - aim) - (reach < 3.5 ? 8 : 0);
    if (score > best) {
      best = score;
      yaw = a;
    }
  }
  return yaw;
}
let guideAt = -Infinity,
  guidePath = [];
function radarGuide(g) {
  if (
    !me.hp ||
    deathmatch() ||
    objective?.reset ||
    (freeBomb() && !objective.armed && (me.side || objective.carrier === me.id))
  )
    return;
  const now = performance.now();
  if (now - guideAt > 190) {
    guideAt = now;
    guidePath = [];
    const goal = guidance(me),
      end = nearestWalk(goal),
      from = nearestWalk(me);
    if (!from || !end || dist(me, goal) < 2) return;
    const next = fieldFor(end).next;
    let v = from;
    while (next.has(v) && clear(me, next.get(v), 0.38)) v = next.get(v);
    while (v) {
      guidePath.push(v);
      v = next.get(v);
    }
    guidePath.push(goal);
  }
  if (!guidePath.length) return;
  g.save();
  g.strokeStyle = "#70faff";
  g.lineWidth = 0.64;
  g.setLineDash([1.1, 0.62]);
  g.beginPath();
  g.moveTo(me.x, me.z);
  for (const v of guidePath) g.lineTo(v.x, v.z);
  g.stroke();
  g.restore();
}

// The room host resolves special attacks, pickups and the final match report.
let reserve = 0,
  special = 0,
  actionTime = 0,
  stockSeen = 0,
  grenades = [],
  flames = [],
  crates = [],
  shake = 0,
  flashSeen = new Set(),
  nextId = 0;
const matchStats = new Map(),
  historyLog = [];
function enlist(p) {
  let row = matchStats.get(p.id);
  if (!row) {
    row = {
      id: p.id,
      n: p.n,
      bot: p.bot,
      side: p.side,
      k: 0,
      d: 0,
      assist: 0,
      damage: 0,
      heads: 0,
      best: 0,
    };
    matchStats.set(p.id, row);
  }
  Object.assign(p, {
    row,
    k: row.k,
    d: row.d,
    frags: 3,
    stock: 0,
    action: 0,
    delay: 0,
  });
}
function credit(p, q, amount, method) {
  p.row.damage += Math.min(q.hp, amount);
  q.hits.set(p.id, matchElapsed);
  if (amount < q.hp) return;
  p.row.k++;
  q.row.d++;
  for (let [id, stamp] of q.hits)
    if (id !== p.id && matchElapsed - stamp <= 8) matchStats.get(id).assist++;
  historyLog.push([Math.floor(matchElapsed), p.id, q.id, method]);
}
function report() {
  return {
    rows: [...matchStats.values()].map((p) => ({ ...p, out: !team[p.id] })),
    log: historyLog,
  };
}
function showReport(data) {
  const out = $("report");
  out.hidden = false;
  $("result").classList.add("final");
  $("regular").hidden = true;
  out.replaceChildren();
  function node(tag, txt, par = out, cls = "") {
    let el = document.createElement(tag);
    el.className = cls;
    el.textContent = txt;
    par.append(el);
    return el;
  }
  saveCareer(data, node);
  const rows = data.rows,
    lookup = new Map(rows.map((p) => [p.id, p]));
  const points = personal;
  const sorted = [...rows].sort(
    (a, b) => points(b) - points(a) || b.damage - a.damage || a.d - b.d,
  );
  let best = sorted[0],
    top = sorted.filter(
      (p) =>
        points(p) === points(best) &&
        p.damage === best.damage &&
        p.d === best.d,
    );
  if (mode === "V")
    node(
      "p",
      convoy.state +
        " • " +
        Math.round(convoy.travel) +
        " / " +
        Math.round(convoy.total) +
        " m",
    );
  if (objective)
    node(
      "p",
      "AKIN  " +
        scores[0] +
        " patlama   /   KALE  " +
        scores[1] +
        " imha" +
        (objective.armed ? " · Süre doldu, son bomba sayılmadı" : ""),
    );
  let high = node("div", "", out, "mvp");
  node("small", "MAÇIN EN YÜKSEK PUANI", high);
  node(
    "strong",
    points(best)
      ? top.map((p) => p.n).join(" • ") + "   /   " + points(best) + " puan"
      : "Puan kazanılmadı",
    high,
  );
  if (!soloMode()) {
    let duel = node("div", "", out, "duel");
    for (let s of [0, 1]) {
      let side = rows.filter((p) => p.side === s),
        sum = (k) => side.reduce((n, p) => n + p[k], 0),
        part = node("section", "", duel, "t" + s);
      node(
        "strong",
        colors[s] +
          "   " +
          (objective
            ? scores[s] + " puan"
            : mode === "V"
              ? scores[s]
                ? "KAZANDI"
                : ""
              : scores[s] +
                (mode === "H"
                  ? " saniye"
                  : mode === "T"
                    ? " bölge puanı"
                    : " eleme")),
        part,
      );
      node(
        "div",
        sum("k") +
          " eleme • " +
          sum("damage") +
          " hasar • " +
          sum("assist") +
          " asist",
        part,
      );
    }
  }
  node(
    "p",
    "Eleme +100 • Kafa +50 • Asist +40 • " + modes[mode][0],
    out,
    "legend",
  );
  if (rows.some((p) => p.best))
    node(
      "p",
      "En uzun seri • " +
        sorted.reduce((a, b) => (a.best >= b.best ? a : b)).n +
        " ×" +
        Math.max(...rows.map((p) => p.best)),
      out,
    );
  let table = node("table", "", out);
  function line(labels, header, cls) {
    let tr = node("tr", "", table, cls);
    for (let label of labels) node(header ? "th" : "td", label, tr);
  }
  line(
    ["Oyuncu", "Rütbe", "Eleme", "Kafa", "Ölüm", "Asist", "Hasar", "Puan"],
    true,
  );
  for (let p of sorted)
    line(
      [
        (p.id === uid ? "★ " : p.bot ? "BOT · " : "") +
          p.n +
          (p.out ? " (ayrıldı)" : ""),
        rankName(p),
        p.k,
        p.heads,
        p.d,
        p.assist,
        p.damage,
        points(p),
      ],
      false,
      soloMode() ? "" : "t" + p.side,
    );
  let log = node("details", "", out);
  log.open = !!objective;
  node("summary", "Eleme kaydı (" + data.log.length + ")", log);
  for (let [sec, k, v, w] of [...data.log].reverse()) {
    let entry = node("div", "", log, "event");
    node(
      "time",
      Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"),
      entry,
    );
    for (let id of [k, v]) {
      let p = lookup.get(id);
      if (id === v) node("b", w + " ›", entry);
      node("strong", p.n, entry, soloMode() ? "" : "t" + p.side);
    }
  }
}
function makeCrates() {
  const taken = [];
  for (const [x, z, med] of [
    [-24, 0],
    [24, 0],
    [0, 18],
    [0, -18],
    [-10, 5, true],
    [10, -5, true],
  ]) {
    let spot = grid
      .filter(
        (v) =>
          sites.every((s) => dist(s, v) > 5) &&
          [0, 1].every((t) => dist(baseAt(t), v) > 7) &&
          taken.every((p) => dist(p, v) > 6) &&
          v.edges.length >= 5,
      )
      .sort((a, b) => dist({ x, z }, a) - dist({ x, z }, b))[0];
    taken.push(spot);
    crates.push({ x: spot.x, z: spot.z, cool: 0, med });
  }
}
function takeAction(kind) {
  if (!playing || paused || !me.hp || actionTime > 0) return;
  if (kind === 1 && !me.frags) {
    message("Bomba yok • İkmal sandığı bul");
    return;
  }
  special = (Math.abs(special) + 1) * (kind === 1 ? 1 : -1);
  actionTime = kind === 1 ? 0.88 : 0.55;
  zoom = false;
  $("scope").classList.remove("on");
  fire = false;
  if (kind === 2) {
    $("slash").animate(
      [
        { opacity: 0, transform: "translate(30%,25%) rotate(42deg)" },
        {
          opacity: 1,
          transform: "translate(-15%,-12%) rotate(-24deg)",
          offset: 0.42,
        },
        { opacity: 0, transform: "translate(-70%,40%) rotate(-82deg)" },
      ],
      { duration: 450 },
    );
    audio(0.13, 0.14);
  } else {
    audio(0.09, 0.08, 500);
    message("Bomba atıldı");
  }
  if (host) specialAttack(me, special, pitch);
}
function specialAttack(p, cmd, aim) {
  if (
    !Number.isSafeInteger(cmd) ||
    !cmd ||
    Math.abs(cmd) <= Math.abs(p.action) ||
    !p.hp
  )
    return;
  if (p.delay > 0) return;
  p.action = cmd;
  let dx = -sin(p.a),
    dz = -cos(p.a);
  if (cmd > 0) {
    if (!p.frags) return;
    p.frags--;
    p.delay = 0.78;
    p.immune = 0;
    let angle = Math.max(-0.8, Math.min(0.95, aim + 0.34));
    grenades.push({
      owner: p,
      id: ++nextId,
      x: p.x,
      z: p.z,
      y: groundAt(p) + 1.42,
      vx: dx * 12 * cos(angle),
      vz: dz * 12 * cos(angle),
      vy: 12 * sin(angle),
      fuse: 1.65,
    });
  } else {
    p.delay = 0.48;
    p.immune = 0;
    let target = Object.values(team)
      .filter((q) => {
        let d = dist(p, q);
        return (
          enemies(p, q) &&
          !q.wait &&
          q.hp &&
          d < 2.35 &&
          clear(p, q) &&
          dx * (q.x - p.x) + dz * (q.z - p.z) > 0.55 * d
        );
      })
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (target) damage(p, target, 65, "Bıçak");
  }
}
function explode(b) {
  flames.push({ id: b.id, x: b.x, z: b.z, y: b.y, ttl: 0.62 });
  for (let q of Object.values(team)) {
    if (!enemies(b.owner, q) || q.wait || !q.hp) continue;
    let range = Math.hypot(dist(q, b), groundAt(q) + 0.8 - b.y);
    if (b.id < 0) {
      if (range < 4.2 && clear(b, q))
        damage(
          b.owner,
          q,
          Math.round(72 * (1 - Math.max(0, range - 0.9) / 3.4)),
          "Havai Fişek",
        );
      continue;
    }
    if (range < 6 && clear(b, q))
      damage(b.owner, q, Math.round(Math.min(120, 25 * (6 - range))), "Bomba");
  }
}
function advanceBomb(b, t) {
  let x = b.x + b.vx * t,
    z = b.z + b.vz * t;
  if (b.id < 0) {
    const y = b.y + b.vy * t,
      roof = under(x, z);
    if (
      !free(x, z, 0.12) ||
      y <= elevation(x, z) + 0.15 ||
      (roof && y >= roof.y - 0.1)
    ) {
      b.fuse = 0;
      return;
    }
    b.x = x;
    b.z = z;
    b.y = y;
    b.vy -= 2 * t;
    if (
      Object.values(team).some(
        (q) =>
          q.hp &&
          !q.wait &&
          enemies(b.owner, q) &&
          dist(q, b) < 0.64 &&
          Math.abs(groundAt(q) + 1 - b.y) < 1.05,
      )
    )
      b.fuse = 0;
    return;
  }
  if (free(x, b.z, 0.1)) b.x = x;
  else b.vx *= -0.41;
  if (free(b.x, z, 0.1)) b.z = z;
  else b.vz *= -0.41;
  b.vy -= 15 * t;
  let floor = groundAt(b) + 0.12,
    roof = under(b.x, b.z);
  b.y += b.vy * t;
  if (roof && b.y >= roof.y - 0.1) {
    b.y = roof.y - 0.1;
    b.vy = -Math.abs(b.vy) * 0.43;
  }
  if (b.y < floor) {
    b.y = floor;
    b.vy = Math.abs(b.vy) * 0.35;
    b.vx *= 0.72;
    b.vz *= 0.72;
  }
}
function combatTick(dt) {
  actionTime = Math.max(0, actionTime - dt);
  shake = Math.max(0, shake - dt * 2);
  if (host) {
    for (let p of Object.values(team)) p.delay = Math.max(0, p.delay - dt);
    for (let c of crates) {
      c.cool = Math.max(0, c.cool - dt);
      if (c.cool) continue;
      for (let p of Object.values(team)) {
        if (p.bot || p.wait || !p.hp || dist(p, c) > 1.65 || !clear(p, c))
          continue;
        if (c.med) {
          if (p.hp >= 100) continue;
          p.hp = Math.min(100, p.hp + 35);
          c.cool = 25;
          if (p === me) {
            message("İlk yardım • " + p.hp + " can");
            audio(0.08, 0.25, 690);
          }
          break;
        }
        let needsAmmo =
          p === me ? reserve < guns[wp][1] * 3 : live[p.id]?.r === 1;
        if (!needsAmmo && p.frags >= 3) continue;
        c.cool = 22;
        p.stock++;
        p.frags = Math.min(3, p.frags + 1);
        break;
      }
    }
    flames = flames.filter((b) => (b.ttl -= dt) > 0);
    grenades = grenades.filter((b) => {
      for (let t = dt; t > 0 && b.fuse > 0; t -= 0.016)
        advanceBomb(b, Math.min(0.016, t));
      b.fuse -= dt;
      if (b.fuse > 0) return true;
      explode(b);
      return false;
    });
  }
  if (me.stock > stockSeen) {
    stockSeen = me.stock;
    reserve = Math.min(guns[wp][1] * 3, reserve + guns[wp][1]);
    message("Mühimmat alındı");
    audio(0.09, 0.18, 890);
  }
  for (let b of flames) {
    if (flashSeen.has(b.id)) continue;
    flashSeen.add(b.id);
    let intensity = clamp01(1 - dist(me, b) / 17);
    if (under(me.x, me.z) && under(me.x, me.z) === under(b.x, b.z))
      intensity = Math.min(1, intensity * 1.32);
    audio(0.35 * intensity + 0.015, 0.55);
    audio(0.22 * intensity + 0.01, 0.55, 92);
    if ($("vibrate").checked && intensity > 0.08) {
      shake = Math.max(shake, intensity);
      navigator.vibrate?.(Math.round(105 * intensity));
    }
  }
  let t = performance.now();
  render.domElement.style.transform = shake
    ? "scale(1.045) translate(" +
      shake * 6 * sin(t * 0.094) +
      "px," +
      shake * 5 * cos(t * 0.13) +
      "px)"
    : "";
}
function kitState() {
  const pos = (b) => [
    b.id,
    +b.x.toFixed(2),
    +b.y.toFixed(2),
    +b.z.toFixed(2),
    +(b.ttl ?? b.fuse).toFixed(2),
  ];
  return {
    bombs: grenades.map(pos),
    fx: flames.map(pos),
    cool: crates.map((c) => Math.ceil(c.cool)),
  };
}
function applyKit(k) {
  if (!k) return;
  grenades = k.bombs.map(([id, x, y, z, fuse]) => ({ id, x, y, z, fuse }));
  flames = k.fx.map(([id, x, y, z, ttl]) => ({ id, x, y, z, ttl }));
  crates.forEach((c, i) => (c.cool = k.cool[i]));
}
// Project from the same interpolated head position used by the character renderer.
function fieldOverlay() {
  let c = $("labels"),
    W = innerWidth,
    H = innerHeight,
    r = Math.min(1.6, devicePixelRatio),
    g = c.getContext("2d");
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) {
    c.width = Math.round(W * r);
    c.height = Math.round(H * r);
  }
  g.setTransform(r, 0, 0, r, 0, 0);
  g.clearRect(0, 0, W, H);
  if (!me.hp) return;
  let eyeY = groundAt(me) + 1.52,
    scale =
      (H * 0.5) / Math.tan(((zoom ? (scoped(wp) ? 23 : 43) : 66) * pi) / 360);
  function project(p, h) {
    let dx = p.x - me.x,
      dz = p.z - me.z,
      d = -dx * sin(me.a) - dz * cos(me.a);
    if (d < 0.15) return;
    let x, y;
    if (render.paint) {
      x = W * 0.5 + ((dx * cos(me.a) - dz * sin(me.a)) * scale) / d;
      y =
        H * 0.5 +
        Math.tan(pitch) * scale +
        sin(step) * 2 +
        ((eyeY - h) * scale) / d;
    } else {
      let v = new T.Vector3(p.x, h, p.z).project(cam);
      if (v.z > 1 || v.z < -1) return;
      x = (v.x + 1) * W * 0.5;
      y = (1 - v.y) * H * 0.5;
    }
    if (x < 0 || x > W || y < 0 || y > H) return;
    return { x, y, d };
  }
  function tag(v, text, color, player) {
    let font = Math.max(11, Math.min(15, H / 42 + 4));
    g.font = "bold " + font + "px Arial";
    g.textAlign = "center";
    let w = g.measureText(text).width + 14,
      x = Math.min(W - w / 2 - 1, Math.max(w / 2 + 1, v.x)),
      y = Math.max(21, v.y);
    g.fillStyle = "#05131df0";
    g.fillRect(x - w / 2, y - font - 7, w, font + 6);
    g.fillStyle = color;
    g.fillRect(x - w / 2, y - 2, w, 2);
    g.fillText(text, x, y - 5);
    if (player && v.d < 14) {
      const size = font + 8,
        left = x - w / 2 - size - 2;
      profiles.draw(g, player, left, y - size, size);
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.strokeRect(left, y - size, size, size);
    }
  }
  signalOverlay(project, tag);
  if (mode === "H") {
    const s = hotSite(),
      p = project(s, groundAt(s) + 1);
    if (p) tag(p, s.name + " · " + Math.round(dist(me, s)) + " m", "#ffcd48");
  } else if (dualOpen())
    for (const site of sites) drawSite(g, project, tag, scale, site);
  else if (mode === "V") convoyOverlay(g, project, tag, scale);
  else if (objective) drawSite(g, project, tag, scale);
  else if (!deathmatch())
    for (const s of sites) {
      const v = project(s, groundAt(s) + 0.8);
      if (v && v.d < 25 && clear(me, s))
        tag(v, s.name + " · " + Math.round(v.d) + " m", zoneColor(s));
    }
  for (let p of Object.values(team)) {
    if (p === me || p.wait || !p.hp || (!enemies(me, p) && dist(me, p) < 1.15))
      continue;
    let pos = render.paint ? p : poses.get(p.id) || p;
    if (!clear(me, pos) || patrolCover(me, pos, groundAt(pos) + 1.8)) continue;
    let v = project(pos, groundAt(pos) + 2.04);
    if (v) tag(v, p.n, enemies(p, me) ? "#ff8179" : "#66d6ff", p);
  }
  for (let c of crates) {
    if (
      c.cool ||
      !clear(me, c) ||
      Object.values(team).some(
        (p) => p !== me && p.hp && !p.wait && dist(p, c) < 1.2,
      )
    )
      continue;
    let v = project(c, groundAt(c) + 0.34);
    if (!v) continue;
    let w = Math.min(44, Math.max(10, (scale * 0.68) / v.d)),
      x = v.x,
      y = v.y;
    if (c.med) {
      g.fillStyle = "#08392f";
      g.fillRect(x - w / 2, y - w * 0.35, w, w * 0.7);
      g.strokeStyle = "#68ffc2";
      g.strokeRect(x - w / 2, y - w * 0.35, w, w * 0.7);
      g.fillStyle = "#87ffd6";
      g.fillRect(x - w * 0.25, y - w * 0.07, w * 0.5, w * 0.14);
      g.fillRect(x - w * 0.07, y - w * 0.25, w * 0.14, w * 0.5);
      if (v.d < 9) tag({ ...v, y: y - w * 0.38 }, "+35 CAN", "#68ffc2");
      continue;
    }
    g.fillStyle = "#182422";
    g.fillRect(x - w / 2, y - w * 0.32, w, w * 0.64);
    g.strokeStyle = "#eec364";
    g.lineWidth = 1.5;
    g.strokeRect(x - w / 2, y - w * 0.32, w, w * 0.64);
    g.fillStyle = "#ffe28b";
    for (let j of [-1, 0, 1])
      g.fillRect(x + w * (j * 0.17 - 0.045), y - w * 0.18, w * 0.09, w * 0.36);
    if (v.d < 10) tag({ ...v, y: y - w * 0.35 - 2 }, "İKMAL", "#ffdc7b");
  }
  for (let b of grenades) {
    let v = project(b, b.y);
    if (!v || !clear(me, b)) continue;
    if (b.id < 0) {
      g.fillStyle = "#fffdd3";
      g.shadowBlur = 14;
      g.shadowColor = "#ff5912";
      g.beginPath();
      g.arc(v.x, v.y, Math.max(4, (scale * 0.13) / v.d), 0, 2 * pi);
      g.fill();
      g.shadowBlur = 0;
      continue;
    }
    let radius = Math.max(5, (scale * 0.115) / v.d);
    g.beginPath();
    g.arc(v.x, v.y, radius, 0, pi * 2);
    g.fillStyle = "#21251c";
    g.fill();
    g.strokeStyle = "#ff7244";
    g.stroke();
    tag({ ...v, y: v.y - radius - 3 }, "! " + b.fuse.toFixed(1), "#ff8357");
  }
  for (let b of flames) {
    let v = project(b, b.y + 0.45);
    if (!v || !clear(me, b)) continue;
    let progress = 1 - b.ttl / 0.62,
      size = Math.min(W * 0.8, (scale * (0.65 + progress * 3.6)) / v.d);
    g.globalAlpha = 1 - progress;
    if (b.id < 0) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.lineWidth = 2;
      for (let j = 0; j < 58; j++) {
        let angle = j * 2.4,
          ray = size * (0.45 + (0.54 * (j % 9)) / 8),
          dx = cos(angle) * ray,
          dy = sin(angle) * ray + size * progress * 0.29;
        g.strokeStyle = ["#ff3a49", "#ffc526", "#18ddff", "#dd40ff", "#80ff77"][
          j % 5
        ];
        g.beginPath();
        g.moveTo(v.x + dx * 0.66, v.y + dy * 0.66);
        g.lineTo(v.x + dx, v.y + dy);
        g.stroke();
        g.fillStyle = "#fff6b4";
        g.fillRect(v.x + dx, v.y + dy, 3, 3);
      }
      g.restore();
      g.globalAlpha = 1;
      continue;
    }
    let glow = g.createRadialGradient(v.x, v.y, 0, v.x, v.y, size);
    for (let [stop, color] of [
      [0, "#fffdda"],
      [0.23, "#ffc340"],
      [0.52, "#ff5401d9"],
      [0.84, "#41363077"],
      [1, "#34282000"],
    ])
      glow.addColorStop(stop, color);
    g.fillStyle = glow;
    g.fillRect(v.x - size, v.y - size, 2 * size, 2 * size);
    g.fillStyle = "#ffe290";
    for (let i = 0; i < 18; i++)
      g.fillRect(
        v.x + cos(i * 8) * size * 0.93,
        v.y + sin(i * 8) * size * 0.93,
        3,
        3,
      );
    g.globalAlpha = 1;
  }
}

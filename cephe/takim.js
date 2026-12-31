// Scoring is authoritative on the room host. late joiners use the host clock.
const hotRings = [],
  pulse = [0, 0];
let occupied = -1,
  hotRound = 0;
function hotSite() {
  return sites[hotRound % 2];
}
function tickHot(dt) {
  let start = Math.max(0, config.min * 60 - left - dt);
  hotRound = Math.max(hotRound, Math.floor((start + 1e-8) / 30));
  while (dt > 1e-8) {
    const step = Math.min(dt, (hotRound + 1) * 30 - start),
      s = hotSite();
    const active = new Set(
      Object.values(team)
        .filter((p) => p.hp > 0 && !p.wait && dist(p, s) < 3.25 && clear(p, s))
        .map((p) => p.side),
    );
    occupied = active.size === 2 ? 2 : active.size ? [...active][0] : -1;
    s.owner = occupied === 2 ? -1 : occupied;
    if (occupied === 0 || occupied === 1) {
      pulse[occupied] += Math.max(0, step);
      const points = Math.floor(pulse[occupied] + 1e-8);
      scores[occupied] += points;
      pulse[occupied] -= points;
    }
    start += step;
    dt -= step;
    if (start + 1e-8 >= (hotRound + 1) * 30 && left + dt > 1e-7) {
      s.owner = -1;
      hotRound++;
      occupied = -1;
      for (const p of Object.values(team))
        if (p.bot) {
          p.path = 0;
          p.goal = p.flank = null;
        }
    } else if (step <= 1e-8) break;
  }
}
function syncRings() {
  hotRings.forEach((r, i) => {
    r.visible = i === hotRound % 2;
    r.material.color.set(
      occupied === 0 ? 0x55cdff : occupied === 1 ? 0xff6d59 : 0xffb630,
    );
  });
}
function hotHUD() {
  let s = hotSite(),
    n = Math.max(
      0,
      Math.ceil((hotRound + 1) * 30 - config.min * 60 + left - 1e-7),
    );
  $("task").hidden = false;
  $("task").textContent =
    s.name +
    "  ·  " +
    n +
    " sn   /   " +
    (occupied === 2
      ? "ÇEKİŞMELİ"
      : occupied < 0
        ? "BOŞ"
        : colors[occupied] + " +1/sn") +
    "  ·  " +
    Math.round(dist(me, s)) +
    " m" +
    (n <= 5 && left > n ? "  → " + (s.name === "A" ? "B" : "A") : "");
}
// Signals are short-lived and do not require an extra database path.
let signals = [null, null],
  type24 = 0,
  pending24,
  seq24 = 0,
  relock = false;
function activeSignal(side) {
  const v = signals[side];
  return v && left > v.until ? v : null;
}
function acceptMark(p, m) {
  if (
    !p ||
    !p.hp ||
    p.wait ||
    soloMode() ||
    !Array.isArray(m) ||
    m.length !== 4 ||
    !m.every(Number.isInteger)
  )
    return;
  const [id, t, x, z] = m;
  if (
    id <= 0 ||
    p.lastMark >= id ||
    t < 0 ||
    t > 1 ||
    Math.abs(x) > 60 ||
    Math.abs(z) > 52
  )
    return;
  p.lastMark = id;
  if (p.markTime != null && p.markTime - left < 1.3) return;
  const pos = { x: x / 2, z: z / 2 },
    spot = grid.reduce((a, b) => (dist(pos, a) < dist(pos, b) ? a : b));
  p.markTime = left;
  signals[p.side] = { x: spot.x, z: spot.z, t, n: p.n, until: left - 8 };
}
function rallyBot(p, dt, enemy) {
  if (
    enemy ||
    objective ||
    mode === "V" ||
    mode === "H" ||
    soloMode() ||
    Number(p.id.slice(3)) % 5 >= 2
  )
    return false;
  const v = activeSignal(p.side);
  if (!v || v.t) return false;
  if (dist(v, p) < 2.3 && clear(v, p)) return true;
  if (
    p.rally !== v ||
    !p.goal ||
    (p.path -= dt) <= 0 ||
    dist(p, p.goal) < 0.3
  ) {
    p.goal = clear(p, v, 0.4) ? v : route(p, v);
    p.rally = v;
    p.path = 0.25;
  }
  let x = p.goal.x - p.x,
    z = p.goal.z - p.z;
  p.a = Math.atan2(-x, -z);
  move(p, x, z, dt * 4.1);
  return true;
}
function toggleTactical() {
  if (!$("tac24").hidden) return closeTactical();
  if (!me?.hp || me.wait) return;
  if (soloMode()) {
    message("Takım işareti tekli maçta kapalı");
    return;
  }
  fire = sprint = false;
  keys = {};
  jx = jz = 0;
  stopUse();
  $("pad").firstElementChild.style.transform = "none";
  pointers = {};
  $("tac24").hidden = false;
  relock = !!document.pointerLockElement;
  if (relock) document.exitPointerLock();
  chooseSignal(0);
  updateTactical();
}
function closeTactical(lock = true) {
  if ($("tac24").hidden) return;
  $("tac24").hidden = true;
  if (lock && relock) render.domElement.requestPointerLock?.()?.catch(() => {});
  relock = false;
}
function chooseSignal(t) {
  type24 = t;
  $("join24").classList.toggle("picked", !t);
  $("warn24").classList.toggle("picked", !!t);
}
$("join24").onclick = () => chooseSignal(0);
$("warn24").onclick = () => chooseSignal(1);
$("back24").onclick = () => closeTactical();
$("big24").onclick = (e) => {
  const r = e.target.getBoundingClientRect(),
    x = Math.round((((e.clientX - r.left) / r.width - 0.5) * 320) / 2.55),
    z = Math.round((((e.clientY - r.top) / r.height - 0.5) * 320) / 2.55);
  if (pending24 && pending24.at - left < 1.3) {
    closeTactical();
    message("İşaret için biraz bekle");
    return;
  }
  const m = [
    ++seq24,
    type24,
    Math.max(-58, Math.min(58, x)),
    Math.max(-50, Math.min(50, z)),
  ];
  pending24 = { at: left, m };
  if (host) acceptMark(me, m);
  closeTactical();
};
function updateTactical() {
  if (!$("tac24").hidden) {
    if (!me.hp || choosing || paused) return closeTactical(false);
    $("big24").getContext("2d").drawImage($("radar"), 0, 0);
  }
}
function drawSignals(g) {
  const s = activeSignal(me.side);
  if (!s) return;
  g.save();
  g.translate(s.x, s.z);
  g.strokeStyle = s.t ? "#ff724c" : "#71ffbc";
  g.lineWidth = 0.78;
  g.beginPath();
  g.arc(0, 0, 3.2 + 0.6 * sin(performance.now() * 0.009), 0, 2 * pi);
  g.stroke();
  g.fillStyle = "#071622";
  g.fill();
  g.fillStyle = g.strokeStyle;
  g.font = "bold 4.8px sans-serif";
  g.textAlign = "center";
  g.fillText(s.t ? "!" : "+", 0, 1.6);
  g.restore();
}
function signalOverlay(project, tag) {
  const s = activeSignal(me.side);
  if (!s) return;
  const p = project(s, groundAt(s) + 1.9);
  if (p)
    tag(
      p,
      s.n +
        " · " +
        (s.t ? "TEHLİKE" : "TOPLAN") +
        " · " +
        Math.round(dist(me, s)) +
        " m",
      s.t ? "#ff8660" : "#6efebd",
    );
}
const careerKey = "baskin.career.v1";
let recorded = false;
function careerData() {
  try {
    const c = JSON.parse(localStorage.getItem(careerKey));
    if (Array.isArray(c?.recent)) return c;
  } catch {}
  return {
    matches: 0,
    wins: 0,
    k: 0,
    d: 0,
    heads: 0,
    best: 0,
    hot: 0,
    high: 0,
    recent: [],
  };
}
function medals(c) {
  return [
    ["İlk zafer", c.wins, 1],
    ["Üçlü seri", c.best, 3],
    ["Keskin göz", c.heads, 10],
    ["Nokta ustası", c.hot, 3],
    ["Yüz eleme", c.k, 100],
  ];
}
function saveCareer(data, node) {
  if (recorded) return;
  const p = data.rows.find((r) => r.id === uid);
  if (!p) return;
  recorded = true;
  const c = careerData(),
    before = medals(c),
    pts = personal(p),
    max = Math.max(...data.rows.map((r) => r.k));
  const outcome = soloMode()
    ? p.k !== max
      ? -1
      : max === 0 || data.rows.filter((r) => r.k === max).length > 1
        ? 0
        : 1
    : Math.sign(scores[p.side] - scores[1 - p.side]);
  c.matches++;
  if (outcome === 1) {
    c.wins++;
    if (mode === "H") c.hot++;
  }
  for (const key of ["k", "d", "heads"]) c[key] += p[key] || 0;
  c.best = Math.max(c.best, p.best || 0);
  c.high = Math.max(c.high, pts);
  c.recent.unshift({
    map: maps[mi][0],
    mode,
    pts,
    outcome,
    k: p.k,
    d: p.d,
    online,
    date: Date.now(),
  });
  c.recent.length = Math.min(8, c.recent.length);
  const unlocked = medals(c)
    .filter(([, v, t], i) => v >= t && before[i][1] < t)
    .map(([name]) => name);
  try {
    localStorage.setItem(careerKey, JSON.stringify(c));
  } catch {
    node("p", "Kariyer bu cihaza kaydedilemedi.");
    return;
  }
  if (unlocked.length) node("p", "Yeni rozet • " + unlocked.join(" / "));
}
function openCareer() {
  const c = careerData(),
    body = $("careerBody");
  body.replaceChildren();
  function add(tag, txt, parent = body, cls = "") {
    let el = document.createElement(tag);
    el.className = cls;
    el.textContent = txt;
    parent.append(el);
    return el;
  }
  const grid = add("div", "", body, "cStats");
  for (const [title, val] of [
    ["MAÇ", c.matches],
    ["GALİBİYET", c.wins],
    ["ELEME / ÖLÜM", c.k + " / " + c.d],
    ["KAFA ATIŞI", c.heads],
    ["EN İYİ SERİ", c.best],
    ["REKOR PUAN", c.high],
  ]) {
    const cell = add("div", "", grid);
    add("small", title, cell);
    add("b", val, cell);
  }
  add("h4", "ROZETLER");
  const badges = add("div", "", body, "cBadges");
  medals(c).forEach(([name, v, t], i) => {
    const card = add(
      "div",
      v >= t ? "✓ " + name : name,
      badges,
      v >= t ? "earned" : "",
    );
    add(
      "small",
      [
        "Galibiyet",
        "Eleme serisi",
        "Kafa atışı",
        "Sıcak Nokta zaferi",
        "Eleme",
      ][i] +
        " • " +
        Math.min(v, t) +
        "/" +
        t,
      card,
    );
  });
  add("h4", "SON MAÇLAR");
  if (!c.matches)
    add("p", "İlk maçını tamamladığında sonuçların burada görünecek.");
  for (const m of c.recent) {
    const line = add("div", "", body, "cRow");
    add(
      "b",
      ["Yenilgi", "Berabere", "Zafer"][m.outcome + 1],
      line,
      "res" + m.outcome,
    );
    add("span", m.map + " · " + modes[m.mode]?.[0], line);
    add("small", m.online ? "Çevrimiçi" : "Botlar", line);
    add("span", m.k + " E / " + m.d + " Ö", line);
    add("b", m.pts + " P", line);
    add("small", new Date(m.date).toLocaleDateString("tr-TR"), line);
  }
  $("career24").showModal();
}

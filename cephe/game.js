const guns = [
  ["Poyraz 9", 15, 0.215, 26, "Tabanca"],
  ["Gümüş", 12, 0.25, 30, "Tabanca"],
  ["Altıpatlar", 6, 0.48, 48, "Toplu"],
  ["Kum", 9, 0.325, 36, "Ağır tabanca"],
  ["Ceviz", 30, 0.129, 23, "Otomatik"],
  ["Kuzgun", 30, 0.108, 19, "Karabina"],
  ["Kalkan", 35, 0.099, 17, "Kompakt"],
  ["Sahra", 15, 0.3, 34, "Dürbünlü"],
  ["Çevik", 30, 0.076, 15, "Hafif"],
  ["Zeytin", 50, 0.083, 13, "Seri"],
  ["Kırağı", 7, 0.59, 54, "Dürbünlü"],
  ["Çınar", 10, 0.4, 41, "Dürbünlü"],
  ["Bozkır", 5, 0.94, 76, "Dürbünlü"],
  ["Pars", 8, 0.66, 58, "Dürbünlü"],
  ["Kartal", 12, 0.34, 38, "Dürbünlü"],
  ["Ayaz", 6, 1.1, 84, "Dürbünlü"],
  ["Atlas", 24, 0.143, 25, "Ağır otomatik"],
  ["Tufan", 30, 0.102, 20, "Yakın mesafe"],
  ["Demir", 70, 0.135, 20, "Destek"],
  ["Havai Fişek", 4, 1.05, 72, "Renkli alan etkisi"],
];
let mi = 0,
  wp = 0,
  online = false,
  nickname,
  team = {},
  me,
  step = 0,
  pitch = 0,
  zoom = false,
  kick = 0,
  loading = 0,
  ammo,
  serial = 0,
  playing = false,
  paused = false,
  left = 0,
  last = 0,
  ending = false,
  ac,
  tapUntil = 0,
  fire = false,
  sprint = false,
  jx = 0,
  jz = 0,
  keys = {},
  grid = [];
function panel(id) {
  $(id).showModal();
}
function skyRect(img, i) {
  if (i === 13) i = 15;
  if (i >= 15)
    return [0, ((i - 15) * img.height) / 3 + 4, img.width, img.height / 3 - 8];
  i = theme(i);
  const w = img.width / 2,
    h = img.height / 4;
  return [(i % 2) * w + 3, Math.floor(i / 2) * h + 3, w - 6, h - 6];
}
function city(el, i) {
  el.style.backgroundImage =
    "url(manzara/" + (i >= 8 ? "v26-" : "") + i + ".webp)";
  el.style.backgroundSize = "cover";
  el.style.backgroundPosition = "center";
}
function sync() {
  syncMode();
  city($("district"), mi);
  $("place").textContent = places[mi];
  $("privacy").hidden = !!$("code").value.trim();
  $("mapname").innerText = maps[mi][0] + "  ›";
  $("choose").disabled = online && !!$("code").value.trim();
  $("online").hidden = !online;
  $("solo").classList.toggle("on", !online);
  $("friends").classList.toggle("on", online);
  $("start").innerHTML =
    (!online
      ? "MAÇA BAŞLA"
      : $("code").value.trim()
        ? "ODAYA KATIL"
        : "ODA KUR") + " <span>❯❯</span>";
}
$("friends").onclick = () => {
  online = true;
  $("code").value = "";
  sync();
};
$("solo").onclick = () => {
  online = false;
  sync();
};
$("code").oninput = sync;
if (location.hash.length === 10) {
  online = true;
  $("code").value = location.hash.slice(1);
}
sync();
initProfile();
function pick(map, pack = -1) {
  $("backMap").hidden = !map;
  $("gunOptions").hidden = map;
  $("packTabs").hidden = map;
  $("packTabs").replaceChildren();
  if (!map)
    ["Tümü", ...packs].forEach((name, index) => {
      const i = index - 1;
      let b = document.createElement("button");
      b.textContent = name;
      b.classList.toggle("on", pack === i);
      b.onclick = () => pick(false, i);
      $("packTabs").append(b);
    });
  $("cards").classList.toggle("weapons", !map);
  $("title").innerText = map
    ? "Harita seç"
    : swapping
      ? "Doğuş bölgesi • Silah değiştir"
      : me?.life > 1
        ? "Yeniden doğ • Silah seç"
        : "Silahını seç";
  $("cards").replaceChildren();
  (map ? maps : guns).forEach((v, i) => {
    if (!map && pack !== -1 && Math.floor(i / 4) !== pack) return;
    let el = document.createElement("button");
    el.innerText = v[0];
    el.className = i === (map ? mi : wp) ? "on" : "";
    let pic = document.createElement("div");
    if (map) {
      pic.className = "pan";
      city(pic, i);
      el.textContent = "";
      const label = document.createElement("small"),
        name = document.createElement("strong");
      label.textContent = places[i];
      name.textContent = v[0];
      el.append(label, name);
    } else {
      pic.className = "gunpic";
      pic.style.backgroundPosition = gunPos(i);
      pic.style.backgroundImage = sheet(i);
      pic.style.filter = finish(i);
      el.innerText += "  ·  " + v[1];
      el.dataset.gun = i;
      let info = document.createElement("div");
      info.className = "gunInfo";
      info.textContent =
        v[4] + " · " + v[3] + " hasar · " + Math.round(60 / v[2]) + " atış/dk";
      el.append(info);
    }
    el.prepend(pic);
    el.onclick = () => {
      if (!map && swapping) {
        changeAtBase(i);
        return;
      }
      if (map) {
        mi = i;
        menuAudio.update();
      } else {
        wp = i;
        rememberChoice("gun", i);
      }
      sync();
      $("picker").close();
      if (!map) deploy();
    };
    $("cards").append(el);
  });
  if (!$("picker").open) panel("picker");
  $("cards").scrollTop = 0;
  $("picker").scrollTop = 0;
  $("keep26").textContent = swapping ? "VAZGEÇ" : "MEVCUTLA BAŞLA";
}
$("choose").onclick = () => pick(true);

const shell =
  window.parent === window ||
  !document.referrer.startsWith(location.origin + "/")
    ? window
    : window.parent;
const gameLink = new URL("./?v=26", location.href).href;
let entering = null;
async function full() {
  if (entering) return entering;
  entering = (async () => {
    const doc = shell.document;
    try {
      if (
        !doc.fullscreenElement &&
        !shell.matchMedia("(display-mode: fullscreen)").matches
      )
        await doc.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch {}
    try {
      await shell.screen.orientation.lock("landscape");
    } catch {}
  })();
  try {
    await entering;
  } finally {
    entering = null;
  }
}
async function leaveScreen() {
  try {
    shell.screen.orientation.unlock();
  } catch {}
  try {
    if (shell.document.fullscreenElement) await shell.document.exitFullscreen();
  } catch {}
}
function toggleScreen() {
  if (shell.document.fullscreenElement) leaveScreen();
  else full();
}
function firstTap(e) {
  if (!e.isTrusted) return;
  document.removeEventListener("click", firstTap, true);
  if (!e.target.closest('[aria-label="Tam ekran"],input,textarea,select'))
    full();
}
document.addEventListener("click", firstTap, true);
$("start").onclick = () =>
  online && $("code").value.trim() ? startMatch() : modeMenu();
$("go21").onclick = () => {
  $("ruleMenu").close();
  startMatch();
};
async function startMatch() {
  const opening = full();
  ac ??= new AudioContext();
  ac.resume();
  $("start").disabled = true;
  nickname = rememberName($("nick").value);
  config = {
    mi,
    open: $("privacy").value === "open",
    min: +$("mins").value,
    mode: "5v5",
    ...(bombMode ? { site: "A" } : {}),
    diff: $("level").selectedIndex,
  };
  warn(online ? "Firebase bağlantısı kuruluyor…" : "Harita hazırlanıyor…");
  try {
    await Promise.race([opening, new Promise((r) => setTimeout(r, 650))]);
    if (online) await connect();
    else {
      host = true;

      await begin([uid]);
    }
  } catch (e) {
    console.error(e);
    warn(e.code ? "Bağlantı kurulamadı. " + e.code : e.message);
    $("start").disabled = false;
  }
}
async function exit() {
  playing = false;
  if (joined) {
    ending = true;
    await Promise.race([delist(), new Promise((r) => setTimeout(r, 450))]);
    room.child("p").off();
    room.child("s").off();
    room.child("start").off();
    room.off();
    await Promise.race([
      (host ? room : room.child("p/" + uid)).remove().catch(() => {}),
      new Promise((r) => setTimeout(r, 450)),
    ]);
  }
  document.exitPointerLock?.();
  if (shell.returnToMenu) shell.returnToMenu();
  else location.replace(gameLink);
}
for (let id of ["lobby", "result"]) $(id).oncancel = (e) => e.preventDefault();
function audio(vol, dur, freq) {
  if (!ac || !$("sound").checked) return;
  let gain = ac.createGain(),
    t = ac.currentTime,
    s;
  if (freq) {
    s = ac.createOscillator();
    s.frequency.value = freq;
    s.frequency.exponentialRampToValueAtTime(freq * 0.47, t + dur);
  } else {
    let buf = ac.createBuffer(
        1,
        Math.floor(ac.sampleRate * dur),
        ac.sampleRate,
      ),
      ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    s = ac.createBufferSource();
    s.buffer = buf;
    let filter = ac.createBiquadFilter();
    filter.frequency.value = 2600;
    filter.frequency.exponentialRampToValueAtTime(130, t + dur);
    s.connect(filter);
    filter.connect(gain);
  }
  if (freq) s.connect(gain);
  gain.connect(ac.destination);
  if (playing && me && under(me.x, me.z) && !freq) {
    const delay = ac.createDelay(0.4),
      reflection = ac.createGain();
    delay.delayTime.value = 0.115;
    reflection.gain.value = 0.29;
    gain.connect(delay).connect(reflection).connect(ac.destination);
  }
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.start();
  s.stop(t + dur);
}
function free(x, z, r = 0.38) {
  return (
    inside(x, z, r) &&
    !blocks.some(
      (q) => Math.abs(x - q.x) < q.w / 2 + r && Math.abs(z - q.z) < q.d / 2 + r,
    )
  );
}
function clear(a, b, r = 0) {
  let dx = b.x - a.x || 1e-8,
    dz = b.z - a.z || 1e-8;
  if (r < 0.1) {
    let start = groundAt(a) + 1.52,
      end = groundAt(b) + 1.52;
    for (let j = 1; j < 15; j++) {
      let t = j / 15;
      if (elevation(a.x + dx * t, a.z + dz * t) > start + t * (end - start))
        return false;
    }
  }
  return !blocks.some((o) => {
    let x = (o.x - a.x) / dx,
      z = (o.z - a.z) / dz,
      w = (o.w / 2 + r) / Math.abs(dx),
      d = (o.d / 2 + r) / Math.abs(dz);
    return Math.max(0, x - w, z - d) < Math.min(1, x + w, z + d);
  });
}
function route(p, target) {
  let near = (v) => grid.reduce((a, b) => (dist(v, a) < dist(v, b) ? a : b));
  if (sites.some((s) => dist(s, target) < 0.01)) {
    const field = fieldFor(target);
    let current = near(p),
      lastNode = null;
    while (current && clear(p, current, 0.385)) {
      lastNode = current;
      current = field.next.get(current);
    }
    if (lastNode && dist(p, lastNode) > 0.15) return lastNode;
  }
  let from = near(p),
    end = near(target),
    queue = [from],
    prev = new Map([[from, null]]);
  for (let v of queue) {
    if (v === end) {
      while (prev.get(v) && !clear(p, v, 0.39)) v = prev.get(v);
      if (!clear(p, v, 0.39))
        return (
          grid
            .filter((q) => dist(q, p) < 2.6 && clear(p, q, 0.39))
            .sort((a, b) => dist(a, target) - dist(b, target))[0] || from
        );
      return v;
    }
    for (let k of v.edges)
      if (!prev.has(k)) {
        queue.push(k);
        prev.set(k, v);
      }
  }
  return from;
}
function resetGun() {
  tapUntil = 0;
  $("ammo").dataset.weapon = guns[wp][0];
  ammo = guns[wp][1];
  reserve = ammo * 2;
  special = actionTime = 0;
  loading = pitch = serial = 0;
  zoom = false;
  $("scope").classList.remove("on");
}
let scores = [0, 0],
  bombKills = [0, 0];
const colors = ["AKIN", "KALE"],
  botNames = [
    "Alaz",
    "Bora",
    "Ayaz",
    "Kuzey",
    "Yaman",
    "Poyraz",
    "Barut",
    "Yıldız",
    "Kaya",
    "Efe",
  ];
function recruit(id, n, w, side, bot = false) {
  const p = (team[id] = {
    id,
    n,
    w,
    side,
    bot,
    agent: bot
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14].filter(
          (v) => v !== agentId,
        )[Number(id.slice(3))]
      : id === uid
        ? agentId
        : agentIndex(live[id]?.j),
    life: 0,
    hp: 0,
    k: 0,
    d: 0,
    cd: 0,
    x: 0,
    z: 0,
    a: 0,
  });
  if (host) {
    enlist(p);
    spawn(p);
  }
}
function fillBots() {
  for (let side of [0, 1]) {
    let need = 5 - Object.values(team).filter((p) => p.side === side).length;
    for (let j = side * 5; need > 0 && j < side * 5 + 5; j++) {
      if (team["bot" + j]) continue;
      recruit("bot" + j, botNames[j], (j * 3 + mi) % guns.length, side, true);
      need--;
    }
  }
}
function spawn(p) {
  let base = entryPoints(p.side);
  if (soloMode())
    base = grid.filter((v) => Math.abs(v.x) > 20 || Math.abs(v.z) >= 13);
  // If the original pocket is occupied, try a covered secondary exit on our half.
  if (!soloMode() && p.life > 0) {
    const threats = Object.values(team).filter(
      (q) => q !== p && q.hp && !q.wait && enemies(p, q),
    );
    if (
      threats.length &&
      base.every((v) => threats.some((q) => dist(v, q) < 7 || clear(v, q)))
    ) {
      const reserve = grid.filter(
        (v) =>
          v.edges.length >= 5 &&
          dist(v, baseAt(p.side)) < 14 &&
          sites.every((s) => dist(v, s) > 8) &&
          threats.every((q) => dist(v, q) > 7 && !clear(v, q)),
      );
      if (reserve.length) base = reserve;
    }
  }
  let best = -Infinity;
  const offset = Math.floor(Math.random() * base.length);
  for (let j = 0; j < (soloMode() ? 42 : base.length); j++) {
    const spot = soloMode()
      ? base[Math.floor(Math.random() * base.length)]
      : base[(offset + j) % base.length];
    let d = Math.min(
      60,
      ...Object.values(team)
        .filter((k) => k !== p && k.hp > 0)
        .map((k) => dist(spot, k)),
    );
    if (
      Object.values(team).some(
        (k) => enemies(p, k) && k.hp && !k.wait && clear(spot, k),
      )
    )
      d -= 85;
    if (
      Object.values(team).some((k) => k !== p && k.hp && dist(spot, k) < 0.75)
    )
      d -= 300;
    if (mode === "V") {
      const r = dist(spot, convoy);
      if (r < 2.75) d -= 100;
      if (p.id === uid && !p.side && convoy.travel < 1) {
        const forward =
          (spot.x - convoy.x) * sin(convoy.angle) +
          (spot.z - convoy.z) * cos(convoy.angle);
        d -=
          Math.abs(r - 4.5) * 4 +
          Math.max(0, forward) * 5 +
          (clear(spot, convoy) ? 0 : 30);
      }
    }
    if (d > best) {
      best = d;
      p.x = spot.x;
      p.z = spot.z;
    }
  }
  p.origin = [p.x, p.z];
  p.a = spawnHeading(p);
  p.goal = null;
  p.flank = null;
  p.entered = false;
  p.hp = 100;
  p.wait = !p.bot;
  p.streak = 0;
  p.track = null;
  p.retreat = null;
  p.rounds = guns[p.w][1];
  p.reload = 0;
  p.hits = new Map();
  p.action = 0;
  p.delay = 0;
  p.life++;
  p.immune = 1.6;
  p.cd = 0.25;
  p.seq = 0;
  p.path = 0;
  if (p === me) {
    if (swapping) endSwap();
    $("last24").textContent = "";
    stopUse();
    resetGun();
    rearm();
  }
}
function prepareMap() {
  blocks = plan(mi);
  grid = [];

  for (let x = -28.5; x <= 28.5; x += 1.5)
    for (let z = -24; z <= 24; z += 1.5)
      if (free(x, z, 0.44)) grid.push({ x, z });
  for (let v of grid)
    v.edges = grid.filter(
      (q) => q !== v && dist(q, v) < 2.2 && clear(q, v, 0.4),
    );
  distanceFields.clear();
  organize();
  if (mode === "V") planConvoy();
}
async function begin(ids) {
  started = true;
  const mySide = online
    ? (ids[uid] ?? null)
    : mode === "V"
      ? $("escortSide").selectedIndex
      : config.site
        ? $("role").selectedIndex
        : 0;
  const since = performance.now();
  prepareMap();
  briefing(mySide);
  try {
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    await Promise.all([setup(mi, wp), aerial.decode().catch(() => {})]);
    $("loadText").textContent = "Rotalar hazırlanıyor";
    makeCrates();
    $("loadText").textContent = "Takımlar hazır";
    await new Promise((r) =>
      setTimeout(r, Math.max(0, 3000 - (performance.now() - since))),
    );
  } finally {
    $("loadingMap").close();
  }
  if (config.site) setupSite();
  if (!online) recruit(uid, nickname, wp, mySide);
  else if (host) {
    for (let [id, side] of Object.entries(ids))
      if (live[id]) recruit(id, live[id].n, live[id].w, side);
  } else recruit(uid, nickname, wp, ids[uid] ?? 0);
  if (host && (!online || config.bots)) fillBots();
  me = team[uid];
  resetGun();
  left = config.min * 60;
  $("home").hidden = true;
  $("lobby").close();
  $("hud").hidden = false;
  controlLayout.apply();
  playing = true;
  menuAudio.update();
  last = lastPacket = performance.now();
  if (mode === "H") syncRings();
  draw();
  hudUpdate();
  chooseEquipment(true);
  requestAnimationFrame(frame);
}
function move(p, x, z, d) {
  let len = Math.max(1, Math.hypot(x, z)),
    a = p.x + (x / len) * d,
    b = p.z + (z / len) * d;
  if (free(a, p.z)) p.x = a;
  if (free(p.x, b)) p.z = b;
}
function hurt(dir) {
  if (Number.isFinite(dir)) {
    const h = $("hit24");
    h.style.transform =
      "translate(-50%,-50%) rotate(" + (me.a - dir / 100) + "rad)";
    h.getAnimations().forEach((a) => a.cancel());
    h.animate([{ opacity: 1 }, { opacity: 0 }], 780);
  }
  $("hud").animate(
    [{ boxShadow: "inset 0 0 110px #f20404" }, { boxShadow: "none" }],
    450,
  );
  audio(0.15, 0.22, 110);
}
let timer;
function message(s) {
  $("msg").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("msg").textContent = ""), 1200);
}
function damage(p, q, n, method = guns[p.w][0], head = false) {
  if (!enemies(p, q) || q.wait || q.immune > 0 || q.hp <= 0) return;
  q.hitDir = Math.round(100 * Math.atan2(q.x - p.x, q.z - p.z));
  if (q === me) hurt(q.hitDir);
  if (p === me) {
    $("aim").animate(
      [
        {
          color: "red",
          fontSize: "46px",
          transform: "translate(-50%,-50%) rotate(45deg)",
        },
        { color: "white" },
      ],
      180,
    );
    audio(0.04, 0.09, 820);
  }
  credit(p, q, n, head ? method + " • Kafa" : method);
  q.hp = Math.max(0, q.hp - n);
  if (!q.hp) {
    p.k = p.row.k;
    q.d = q.row.d;
    bombKills[p.side]++;
    if (mode === "D") scores[p.side] = bombKills[p.side];
    dropDevice(q);
    q.respawn = REVIVE_TIME;
    p.streak = (p.streak || 0) + 1;
    if (head) p.row.heads++;
    p.row.best = Math.max(p.streak, p.row.best);
    killEvent = [
      ++eventNo,
      p.n,
      q.n,
      p.streak,
      head,
      p.id,
      method,
      q.id,
      p.side,
    ];
    recentKills.push(killEvent);
    if (recentKills.length > 3) recentKills.shift();
    announce(killEvent);
  }
}
function shoot(p, y) {
  p.blast = (p.blast || 0) + 1;
  let weapon = guns[p.w];
  p.cd = weapon[2];
  p.immune = 0;
  if (p === me) {
    ammo--;
    serial++;
    kick = 1;
    audio(0.5, Math.min(0.37, 0.11 + weapon[2]));
    audio(0.17, 0.17, 188 - weapon[3]);
    pitch = Math.min(1, pitch + weapon[3] * 0.0003);
  }
  if (!host) return;
  let target,
    len = 65,
    head = false;
  for (let q of Object.values(team)) {
    if (!enemies(p, q) || !q.hp || q.wait) continue;
    let x = q.x - p.x,
      z = q.z - p.z,
      l = -x * sin(p.a) - z * cos(p.a),
      side = Math.abs(x * cos(p.a) - z * sin(p.a)),
      h = 1.52 + groundAt(p) - groundAt(q) + Math.tan(y) * l;
    if (
      l > 0 &&
      l < len &&
      side < (h >= 1.56 ? 0.207 : h < 0.75 ? 0.29 : 0.34) &&
      h > 0 &&
      h < 1.97 &&
      clear(p, q) &&
      !patrolCover(p, q, groundAt(q) + h)
    ) {
      target = q;
      len = l;
      head = h >= 1.56;
    }
  }
  if (p.w === 19) {
    const angle = Math.min(0.75, Math.max(-0.75, y));
    grenades.push({
      id: -++nextId,
      owner: p,
      x: p.x,
      y: groundAt(p) + 1.42,
      z: p.z,
      vx: -sin(p.a) * 32 * cos(angle),
      vz: -cos(p.a) * 32 * cos(angle),
      vy: 32 * sin(angle),
      fuse: 1.25,
    });
    return;
  }
  if (target) {
    const power =
      p.w < 4 || [8, 9, 17].includes(p.w)
        ? Math.max(0.6, 1 - Math.max(0, len - 15) * 0.02)
        : 1;
    damage(
      p,
      target,
      head ? 100 : Math.max(1, Math.round(weapon[3] * power)),
      weapon[0],
      head,
    );
  }
}
function reloadGun() {
  if (!reserve) {
    message("Mermi yok • İkmal sandığı bul");
    return;
  }
  if (!loading && ammo < guns[wp][1]) {
    loading = 1.46;
    audio(0.16, 0.15);
    message("Şarjör değişiyor");
  }
}
function frame(t) {
  if (!playing) return;
  requestAnimationFrame(frame);
  let elapsed = Math.max(0, (t - last) / 1000),
    dt = Math.min(0.075, elapsed);
  last = t;
  if ((paused || choosing) && !joined) return;
  if (
    host &&
    joined &&
    matchElapsed === 0 &&
    Object.values(team).some((p) => p.wait)
  ) {
    if ((readyTime += elapsed) < 25) {
      network(t);
      if (!choosing) message("Oyuncular hazırlanıyor");
      return;
    }
  }
  if (host) {
    matchElapsed += elapsed;
    const played = Math.min(left, elapsed);
    left = Math.max(0, left - elapsed);
    if (mode === "V") tickConvoy(Math.min(0.5, played));
    else if (mode === "H") tickHot(played);
    else if (objective) tickSite(played);
    else if (!deathmatch()) advanceZones(Math.min(0.5, played));
  }
  for (let p of Object.values(team)) {
    p.cd -= dt;
    p.immune -= dt;
    if (!host) continue;
    if (!p.hp) {
      if ((p.respawn -= dt) <= 0) spawn(p);
      continue;
    }
    if (p.bot && left > 0) botAI(p, dt);
  }
  if (mode === "V")
    for (let p of Object.values(team))
      if ((host || p === me) && p.hp && !p.wait) separateEscort(p);
  kick = Math.max(0, kick - 8 * dt);
  if (me.hp && !paused && !choosing && !swapping && left > 0) {
    let x = jx + (keys.KeyD || 0) - (keys.KeyA || 0),
      z = jz + (keys.KeyS || 0) - (keys.KeyW || 0),
      speed = zoom ? 2.6 : sprint || keys.ShiftLeft ? 7 : 4.6;
    move(
      me,
      x * cos(me.a) + z * sin(me.a),
      z * cos(me.a) - x * sin(me.a),
      dt * speed,
    );
    if (x || z) step += dt * speed * 2.5;
    if (loading > 0) {
      loading -= dt;
      if (loading <= 0) {
        let add = Math.min(guns[wp][1] - ammo, reserve);
        reserve -= add;
        ammo += add;
        loading = 0;
        audio(0.1, 0.1);
      }
    } else if ((fire || t < tapUntil) && me.cd <= 0 && actionTime <= 0) {
      tapUntil = 0;
      if (ammo) {
        shoot(me, pitch);
      } else {
        reloadGun();
        if (!reserve) fire = false;
      }
    }
  }
  $("fire").classList.toggle(
    "firing",
    !!(fire && me.hp && !paused && !choosing),
  );
  menuAudio.spatial();
  if (left > 0) combatTick(dt);
  if (left > 0) network(t);
  if (left <= 0) {
    if (host && joined) {
      lastNet = -100;
      network(t);
    }
    return stopGame("Maç sonu");
  }
  if (mode === "H") syncRings();
  draw();
  fieldOverlay();
  hudUpdate();
  if (paused) scoreBoard();
}
function hudUpdate() {
  updateRoster();
  updateTask();
  let seconds = Math.ceil(left);
  $("timer").textContent =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const shown = objective || mode === "H" ? scores : bombKills;
  $("blue").textContent = shown[0];
  $("red").textContent = shown[1];
  $("mySide").textContent =
    (soloMode() ? "TEK" : colors[me.side]) +
    " · " +
    rankName(me) +
    "   " +
    me.k +
    " E / " +
    me.d +
    " Ö   ▤";
  $("mySide").className = "t" + me.side;
  if (soloMode()) {
    $("blue").textContent = me.k;
    $("red").textContent = Math.max(
      0,
      ...Object.values(team)
        .filter((q) => q !== me)
        .map((q) => q.k),
    );
  }
  $("guard").hidden = !(me.hp && me.immune > 0 && !choosing);
  if (!$("guard").hidden)
    $("guard").textContent = "KORUMA  " + me.immune.toFixed(1) + " sn";
  $("status").style.setProperty("--hp", me.hp + "%");
  $("status").innerText = "✚ " + me.hp;
  if (swapping && !atBase(me)) endSwap();
  $("ammo").classList.toggle("base26", atBase(me) && !choosing);
  $("ammo").textContent = ammo + " / " + reserve;
  $("bombCount").textContent = me.frags ?? 3;
  $("fragInfo").textContent = "G · " + (me.frags ?? 3);
  $("grenade").classList.toggle("empty", me.frags === 0);

  if (!me.hp && !me.life) message("Eşitleniyor…");
  let g = $("radar").getContext("2d");
  g.fillStyle = "#061319";
  g.fillRect(0, 0, 160, 160);
  g.save();
  g.translate(80, 80);
  g.scale(2.55, 2.55);
  if (aerial.naturalWidth) {
    g.globalAlpha = 0.6;
    g.drawImage(aerial, -31, -28.86, 62, 57.72);
    g.globalAlpha = 1;
  }
  g.fillStyle = "#061322aa";
  for (let b of blocks) g.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  for (let q of Object.values(team))
    if (q !== me && q.hp && !q.wait && (!enemies(me, q) || clear(me, q))) {
      g.fillStyle = enemies(me, q) ? "#ff5149" : "#46c5ff";
      g.beginPath();
      g.arc(q.x, q.z, 0.79, 0, pi * 2);
      g.fill();
    }
  g.fillStyle = "#ffdf75";
  for (let c of crates)
    if (!c.cool) {
      g.fillStyle = c.med ? "#55ffc2" : "#ffdf75";
      g.fillRect(c.x - 1, c.z - 1, 2, 2);
    }
  if (mode === "H") zoneIcon(g, hotSite());
  else if (mode === "V") convoyRadar(g);
  else if (objective) radarSite(g);
  else if (!deathmatch()) for (const s of sites) zoneIcon(g, s);
  radarGuide(g);
  drawSignals(g);
  g.translate(me.x, me.z);
  g.rotate(-me.a);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(0, -3);
  g.lineTo(1.35, 1);
  g.lineTo(-1.35, 1);
  g.closePath();
  g.strokeStyle = "#001321";
  g.lineWidth = 0.55;
  g.stroke();
  g.fill();
  g.restore();
  updateTactical();
}
const rankName = (p) =>
  ["Er", "Onbaşı", "Çavuş", "Teğmen", "Yüzbaşı", "Albay", "Mareşal"][
    [0, 2, 4, 7, 10, 15, 25].filter((limit) => p.k >= limit).length - 1
  ];
let boardKey = "";
function scoreBoard() {
  const rows = Object.values(team);
  const sig =
    JSON.stringify(
      rows.map((p) => [
        p.id,
        p.n,
        p.k,
        p.d,
        p.hp > 0,
        p.row?.assist,
        p.row?.heads,
        p.assist,
        p.heads,
        p.side,
      ]),
    ) +
    objective?.carrier +
    scores;
  if (sig === boardKey) return;
  boardKey = sig;
  const list = soloMode() ? standings(rows) : [];
  for (let side of [0, 1]) {
    const panel = $("side" + side);
    panel.replaceChildren();
    const members = soloMode()
      ? list.slice(side * 5, side * 5 + 5)
      : standings(rows.filter((p) => p.side === side));
    const line = (fields, style = "") => {
      const row = document.createElement("div");
      row.className = "line " + style;
      for (const label of fields) {
        let cell = document.createElement("span");
        cell.textContent = label;
        row.append(cell);
      }
      panel.append(row);
    };
    line(
      [
        soloMode()
          ? side
            ? "6 – 10"
            : "1 – 5"
          : colors[side] +
            " · " +
            (objective || mode === "H" ? scores[side] + " P · " : "") +
            bombKills[side] +
            " E",
        "Rütbe",
        "E",
        "Ö",
        "A",
        "K",
      ],
      "columns",
    );
    for (let p of members) {
      const stat = p.row || p;
      line(
        [
          (p.id === uid ? "★ " : "") +
            (!p.hp ? "✕ " : "") +
            (objective?.carrier === p.id && me.side === 0 ? "◆ " : "") +
            p.n,
          rankName(p),
          p.k,
          p.d,
          stat.assist || 0,
          stat.heads || 0,
        ],
        p.id === uid ? "mine" : !p.hp ? "down" : "",
      );
    }
  }
}
function stopGame(reason) {
  closeTactical(false);
  if (!playing || (choosing && !reason)) return;
  if (reason) {
    $("exit25").close();
    swapping = false;
    $("picker").close();

    choosing = false;
  }
  if (reason) {
    playing = false;
    ending = true;
    menuAudio.update();
    delist();
  } else if (paused) return;
  if (ending) controlLayout.cancel();
  $("pauseControls").hidden = ending;
  $("repeatLabel").hidden = ending;
  $("repeatGun").checked = autoWeapon;
  $("repeatGun").onchange = () => {
    autoWeapon = $("keepGun").checked = $("repeatGun").checked;
  };
  stopUse();
  pointers = {};
  keys = {};
  sprint = false;
  jx = jz = 0;
  $("pad").firstElementChild.style.transform = "none";
  paused = true;
  tapUntil = 0;
  fire = false;
  document.exitPointerLock?.();
  $("heading").textContent =
    reason === "Maç sonu"
      ? soloMode()
        ? soloResult((host ? report() : finalData)?.rows || Object.values(team))
        : scores[0] === scores[1]
          ? "Berabere"
          : colors[Number(scores[1] > scores[0])] + " KAZANDI"
      : reason || (joined ? "Maç devam ediyor" : "Duraklatıldı");
  scoreBoard();
  if (reason === "Maç sonu" && (host || finalData))
    showReport(host ? report() : finalData);
  $("resume").hidden = ending;
  if (!$("result").open) panel("result");
  $("result").scrollTop = 0;
}
$("resume").onclick = () => {
  paused = false;
  $("result").close();
  last = performance.now();
};
function scope() {
  zoom = !zoom;
  $("scope").classList.toggle("on", zoom);
}
function look(x, y) {
  if (!me.hp) return;
  let s = $("sens").value * 0.00038 * (zoom ? 0.47 : 1);
  me.a -= x * s;
  pitch = Math.max(-1, Math.min(1, pitch - y * s));
}
onkeydown = (e) => {
  if (swapping) {
    if (e.code === "Escape" || e.code === "KeyB") {
      e.preventDefault();
      endSwap();
    }
    return;
  }
  if (
    e.code === "KeyB" &&
    !e.repeat &&
    playing &&
    !choosing &&
    !paused &&
    $("tac24").hidden
  ) {
    openSwap();
    return;
  }
  if (playing && !paused && !choosing && e.code === "KeyM" && !e.repeat) {
    toggleTactical();
    return;
  }
  if (!$("tac24").hidden) {
    if (e.code === "Escape") closeTactical();
    return;
  }
  if (e.code === "Tab" && playing && !choosing) {
    e.preventDefault();
    if (!e.repeat) {
      if (paused && $("result").open) $("resume").click();
      else stopGame();
    }
    return;
  }
  if (!playing || paused || choosing) return;
  if (!me.hp && e.code !== "Escape") return;
  if (!e.repeat && e.code === "KeyG") takeAction(1);
  if (!e.repeat && e.code === "KeyV") takeAction(2);
  keys[e.code] = 1;
  if (e.code === "KeyR") reloadGun();
  if (e.code === "Escape") stopGame();
};
onkeyup = (e) => (keys[e.code] = 0);
onblur = () => {
  pointers = {};
  tapUntil = 0;
  $("pad").firstElementChild.style.transform = "none";
  stopUse();
  keys = {};
  fire = sprint = false;
  jx = jz = 0;
  if (swapping) endSwap();
  if (playing && !joined) stopGame();
};
oncontextmenu = (e) => e.preventDefault();
onmousemove = (e) => {
  if (
    playing &&
    !paused &&
    !choosing &&
    !swapping &&
    document.pointerLockElement
  )
    look(e.movementX, e.movementY);
};
document.addEventListener("pointerlockchange", () => {
  if (
    $("tac24").hidden &&
    !document.pointerLockElement &&
    !swapping &&
    playing &&
    !paused &&
    !choosing
  )
    stopGame();
});
let pointers = {};
onpointerdown = (e) => {
  if (!playing || paused || choosing || swapping) return;
  if (e.target === $("ammo")) return;
  if (e.target === $("radar")) return toggleTactical();
  if (!$("tac24").hidden) return;
  let el = e.target,
    id = el.closest(".touchKey")?.id || el.id,
    x = e.clientX,
    y = e.clientY;
  if (el.closest("#clock,#mySide")) {
    stopGame();
    return;
  }
  if (el.closest("#pause")) {
    if (e.pointerType === "touch") stopGame();
    return;
  }
  if (el.closest("#exit25")) return;
  if (el.closest("#quickExit")) {
    askExit();
    return;
  }
  if (!me.hp) return;
  if (id === "interact") {
    el.setPointerCapture(e.pointerId);
    usePointer = e.pointerId;
    return;
  }
  if (el.closest("#grenade")) return takeAction(1);
  if (el.closest("#knife")) return takeAction(2);
  if (id === "scope") return scope();
  if (id === "reload") return reloadGun();
  if (e.pointerType === "mouse" && !el.closest(".touchKey")) {
    if (e.button === 2) return scope();
    if (e.button !== 0) return;
    if (!document.pointerLockElement) render.domElement.requestPointerLock?.();
    if (!loading && me.cd <= 0.1) tapUntil = performance.now() + 135;
    fire = true;
    return;
  }
  let type =
    id === "fire"
      ? "fire"
      : id === "run"
        ? "run"
        : id === "pad" || controlLayout.moveArea(x)
          ? "move"
          : "look";
  if (type === "move" && held("move")) type = "look";
  if (type === "fire") {
    if (!loading && me.cd <= 0.1) tapUntil = performance.now() + 135;
    fire = true;
  }
  if (type === "look" && held("look")) return;
  if (type === "run") sprint = true;
  pointers[e.pointerId] = { type, x, y };
  el.setPointerCapture(e.pointerId);
};
onpointermove = (e) => {
  let p = pointers[e.pointerId];
  if (!p || paused) return;
  let x = e.clientX - p.x,
    y = e.clientY - p.y;
  if (p.type === "fire" && held("look")) {
    p.x = e.clientX;
    p.y = e.clientY;
    return;
  }
  if (p.type === "move") {
    let d = Math.max(37, Math.hypot(x, y));
    jx = x / d;
    jz = y / d;
    $("pad").firstElementChild.style.transform =
      "translate(" + jx * 32 + "px," + jz * 32 + "px)";
  } else if (p.type !== "run") {
    look(x * 1.42, y * 1.42);
    p.x = e.clientX;
    p.y = e.clientY;
  }
};
const held = (type) => Object.values(pointers).some((p) => p.type === type);
function releasePointer(e) {
  let p = pointers[e.pointerId];
  if (e.pointerId === usePointer) usePointer = null;
  delete pointers[e.pointerId];
  if ((e.pointerType === "mouse" && e.button === 0) || p?.type === "fire")
    fire = held("fire");
  if (e.type === "pointercancel" && !fire) tapUntil = 0;
  if (p?.type === "move") {
    jx = jz = 0;
    $("pad").firstElementChild.style.transform = "none";
  }
  if (p?.type === "run") sprint = held("run");
}
onpointerup = onpointercancel = releasePointer;
addEventListener("lostpointercapture", (e) => {
  if (pointers[e.pointerId] || usePointer === e.pointerId) releasePointer(e);
});
for (const ev of [
  "gesturestart",
  "gesturechange",
  "gestureend",
  "dblclick",
  "touchstart",
  "touchmove",
]) {
  document.addEventListener(
    ev,
    (e) => {
      if (
        playing &&
        !paused &&
        !choosing &&
        $("tac24").hidden &&
        !e.target.closest("dialog") &&
        e.cancelable &&
        (!ev.startsWith("touch") || e.touches.length > 1)
      )
        e.preventDefault();
    },
    { passive: false },
  );
}
function askExit() {
  if (!playing || paused || choosing) return;
  stopGame();
  $("result").close();
  $("exitInfo").textContent =
    joined && host
      ? "Oda kapanacak ve herkesin maçı sona erecek."
      : joined
        ? "Takımından ayrılacaksın. Maç devam ediyor."
        : "Bu maç kariyerine kaydedilmeyecek.";
  $("exit25").showModal();
}
$("stay25").onclick = () => {
  $("exit25").close();
  if (!ending) {
    paused = false;
    last = performance.now();
  }
};
$("exit25").oncancel = (e) => {
  e.preventDefault();
  $("stay25").click();
};
$("leave25").onclick = exit;

function openLink() {
  $("gameURL").value = gameLink;
  $("sendGame").hidden = !navigator.share;
  $("copyGame").textContent = "LİNKİ KOPYALA";
  panel("linkBox");
}
$("copyGame").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("gameURL").value);
    $("copyGame").textContent = "KOPYALANDI ✓";
  } catch {
    $("gameURL").select();
    $("copyGame").textContent = "Bağlantıyı seçip kopyala";
  }
};
$("sendGame").onclick = async () => {
  try {
    await navigator.share({
      title: "BASKIN • Baskın basanındır.",
      url: $("gameURL").value,
    });
  } catch (e) {
    if (e.name !== "AbortError") $("gameURL").select();
  }
};
let connected = false,
  waitingForServer = true;
function showConnection() {
  let label = $("connection");
  label.textContent = connected
    ? "ÇEVRİMİÇİ"
    : navigator.onLine
      ? waitingForServer
        ? "BAĞLANIYOR"
        : "YEREL MOD"
      : "ÇEVRİMDIŞI";
  label.className = connected ? "ready" : "";
  if (!connected && !waitingForServer)
    $("roomMini").textContent = "Yerel mod • Çevrimiçi bağlantı bekleniyor";
}
db.ref(".info/connected").on("value", (snap) => {
  connected = snap.val() === true;
  if (connected) watch21();
  else {
    listRef21?.off();
    listRef21 = null;
    clearInterval(miniTimer);
  }
  showConnection();
});
addEventListener("online", showConnection);
addEventListener("offline", () => {
  connected = false;
  showConnection();
});

setTimeout(() => {
  waitingForServer = false;
  showConnection();
}, 6000);

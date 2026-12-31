// Match rules shared by the game loop, briefing, network host and scoreboard.
const modes = {
  H: [
    "Sıcak Nokta",
    "Hedef 30 saniyede bir A ve B arasında değişir. Bölgede rakipsiz kaldığınız her saniye +1 puan.",
  ],
  V: [
    "Zırhlı Araç Koruma",
    "AKIN aracı hedefe götürür. KALE yolu keser. Eskortsuz araç geri gider.",
  ],
  T: ["Bölge", "A ve B’yi ele geçir. Her bölge üç saniyede bir puan verir."],
  D: [
    "Takım Ölüm Maçı",
    "Her eleme takıma bir puan kazandırır. Süre sonunda önde olan kazanır.",
  ],
  F: ["Herkes Tek", "Takım yok. Herkes rakibin. En çok eleme yapan kazanır."],
  B: [
    "Bomba",
    "AKIN her yerde kurabilir. Her patlama AKIN’a, her imha KALE’ye 1 puan.",
  ],
  X: [
    "Çift Hedef",
    "A veya B’ye kur. Her patlama AKIN’a, her imha KALE’ye 1 puan.",
  ],
};
let readyTime = 0;
let mode = "D",
  choosing = false,
  autoWeapon = false,
  hasAgent = false,
  killEvent = null,
  eventNo = 0,
  seenEvent = 0;
const soloMode = () => mode === "F",
  deathmatch = () => mode === "F" || mode === "D";
const enemies = (a, b) => a.id !== b.id && (soloMode() || a.side !== b.side);
const roomMode = (id) =>
  version26.includes(id?.[1]) && modes[id[2]]
    ? id[2]
    : id?.startsWith("B")
      ? "B"
      : "T";
const dualOpen = () => mode === "X" && objective && !objective.armed;
const targetFor = (p) =>
  dualOpen()
    ? sites[dist(p, sites[0]) <= dist(p, sites[1]) ? 0 : 1]
    : objective;
const personal = (p) => 100 * p.k + 50 * (p.heads || 0) + 40 * (p.assist || 0);
function standings(rows) {
  return [...rows].sort(
    (a, b) => b.k - a.k || a.d - b.d || a.n.localeCompare(b.n, "tr"),
  );
}
function soloResult(rows) {
  const all = standings(rows);
  if (!all.length || !all[0].k) return "BERABERE";
  const ties = all.filter((a) => a.k === all[0].k);
  return ties.length > 1
    ? "BERABERE • " + ties.map((a) => a.n).join(" / ")
    : all[0].n + " KAZANDI";
}
function modeMenu() {
  $("escortSide").hidden = online || mode !== "V";
  $("botLabel").hidden = !online;
  $("go21").textContent = online ? "ODA KUR" : "MAÇA BAŞLA";
  const list = $("modeCards");
  list.replaceChildren();
  for (const [k, [name, info]] of Object.entries(modes)) {
    const btn = document.createElement("button");
    btn.dataset.mode = k;
    btn.classList.toggle("on", mode === k);
    const title = document.createElement("b"),
      caption = document.createElement("small");
    title.textContent = name;
    caption.textContent = info;
    btn.append(title, caption);
    btn.onclick = () => {
      if (k === "B" || k === "X") {
        bombSettings(k);
        return;
      }
      mode = k;
      bombMode = false;
      modeMenu();
      sync();
    };
    list.append(btn);
  }
  if (!$("ruleMenu").open) panel("ruleMenu");
}
function chooseEquipment(first) {
  if (ending || choosing) return;
  choosing = true;
  fire = sprint = zoom = false;
  keys = {};
  pointers = {};
  jx = jz = 0;
  stopUse();
  document.exitPointerLock?.();
  if (first) {
    hasAgent = true;
    wp = 0;
  }
  pick(false);
}
function releasePlayer(p, w, j) {
  p.w = w;
  p.agent = j;
  p.wait = false;
  p.immune = 1.6;
  p.cd = 0.18;
  p.seq = 0;
}
function deploy() {
  ammoBank.clear();
  autoWeapon = $("keepGun").checked;
  releasePlayer(me, wp, agentId);
  resetGun();
  choosing = false;
  last = performance.now();
  fire = false;
  if (joined) network(performance.now() + 90);
}
function rearm() {
  if (!hasAgent || ending) return;
  if (autoWeapon) deploy();
  else chooseEquipment(false);
}
const recentKills = [];
function announce(event) {
  if (!event || event[0] <= seenEvent) return;
  seenEvent = event[0];
  const [, who, victim, streak, head, killer] = event;
  if (event[7] === uid)
    $("last24").textContent =
      who + "  ·  " + event[6] + (head ? "  ·  Kafa" : "");
  const line = document.createElement("div");
  line.className =
    "kill" + (event[7] === uid ? " victim" : killer === uid ? " killer" : "");
  for (const [name, cls] of [
    [killer === uid ? "Sen · " + who : who, soloMode() ? "t0" : "t" + event[8]],
    [event[6] + (head ? " • KAFA" : "") + " ›", "method"],
    [
      event[7] === uid ? "Sen · " + victim : victim,
      soloMode() ? "t1" : "t" + (1 - event[8]),
    ],
  ]) {
    let label = document.createElement("span");
    label.className = cls;
    label.textContent = name;
    line.append(label);
  }
  $("feed").prepend(line);
  if ($("feed").children.length > 3) $("feed").lastChild.remove();
  setTimeout(() => line.remove(), 5200);
  const badge = {
    2: "ÇİFTE ELEME",
    3: "KELLE AVCISI",
    4: "ACIMASIZ",
    5: "DECCAL",
    7: "DURDURULAMAZ",
    10: "EFSANE",
  }[streak];
  if (killer === uid) message(head ? "KAFADAN VURUŞ  +150" : "ELEME  +100");
  if (!badge) return;
  const toast = $("chain");
  toast.textContent = who + "  •  " + badge + "  ×" + streak;
  toast.getAnimations().forEach((a) => a.cancel());
  toast.animate(
    [
      { opacity: 0, transform: "translate(-50%, -9px)" },
      { opacity: 1, offset: 0.08 },
      { opacity: 1, offset: 0.82 },
      { opacity: 0 },
    ],
    { duration: 2150 },
  );
  if (killer === uid) {
    audio(0.07, 0.14, 790);
    setTimeout(() => audio(0.05, 0.19, 1060), 100);
  }
}
// Bots use the same sight lines, weapon capacity, damage and hit tests as humans.
function botAI(p, dt) {
  const skill = config.diff,
    now = matchElapsed;
  const foes = Object.values(team)
    .filter((q) => q.hp && !q.wait && enemies(p, q))
    .sort((a, b) => dist(a, p) - dist(b, p) + (a.hp - b.hp) * 0.028);
  const q = foes.find(
    (o) =>
      o.immune <= 0 &&
      clear(p, o, 0.06) &&
      !patrolCover(p, o, groundAt(o) + 1.4),
  );
  if (
    rallyBot(p, dt, q) ||
    (mode === "V"
      ? convoyBot(p, dt, q)
      : !deathmatch() && tacticalBot(p, dt, q))
  )
    return;
  if (!q) {
    p.track = null;
    if (!foes.length) return;
    if ((p.path -= dt) <= 0 || !p.goal || dist(p, p.goal) < 0.4) {
      p.goal = route(p, foes[0]);
      p.path = 0.3;
    }
    if (p.goal) {
      let x = p.goal.x - p.x,
        z = p.goal.z - p.z;
      p.a = Math.atan2(-x, -z);
      move(p, x, z, dt * (3.4 + skill * 0.44));
    }
    return;
  }
  const x = q.x - p.x,
    z = q.z - p.z,
    d = Math.max(0.1, dist(p, q)),
    bearing = Math.atan2(-x, -z);
  if (p.track !== q.id) {
    p.track = q.id;
    p.acquire = now + [0.59, 0.39, 0.24][skill] + Math.random() * 0.12;
    p.burst = 0;
    p.dodge = Math.random() > 0.5 ? 1 : -1;
    p.turn = now + 0.48;
  }
  if (p.turn < now) {
    p.dodge *= -1;
    p.turn = now + 0.35 + Math.random() * 0.68;
  }
  p.a = bearing;
  p.path = 0;
  const forward =
    p.reload > now || p.hp < 25 ? -0.85 : d > 13 ? 0.62 : d < 4 ? -0.36 : 0;
  const strafe = p.dodge * (0.28 + 0.28 * skill);
  move(
    p,
    (forward * x + strafe * z) / d,
    (forward * z - strafe * x) / d,
    dt * (2.4 + skill * 0.67),
  );
  if (p.cd > 0 || now < p.acquire || p.reload > now || d > 45) return;
  if (!p.rounds) {
    p.reload = now + 1.46;
    p.rounds = guns[p.w][1];
    return;
  }
  if (p.burst <= 0) p.burst = 2 + skill + Math.floor(Math.random() * 3);
  const error = [1.85, 1.12, 0.76][skill] * (0.52 + d * 0.038);
  const targetHead = Math.random() < [0.008, 0.02, 0.042][skill];
  const y = (targetHead ? 1.74 : 1.07) + (Math.random() - 0.5) * error * 0.58;
  p.a = bearing + Math.atan2((Math.random() - 0.5) * error * 2, d);
  shoot(p, Math.atan2(groundAt(q) + y - groundAt(p) - 1.52, d));
  if (d < 21) audio(0.115 * (1 - d / 26), 0.14);
  p.rounds--;
  p.cd = Math.max(p.cd, [0.32, 0.21, 0.148][skill]);
  if (!--p.burst) p.cd += [0.57, 0.36, 0.23][skill] + Math.random() * 0.18;
}

// A change of loadout during a life never grants another spawn shield or fresh ammo.
let swapping = false;
const ammoBank = new Map();
function atBase(p) {
  if (!p?.hp || p.wait || !p.life || !playing || ending) return false;
  const nearby = (v) => dist(v, p) <= 4.8 && clear(p, v, 0.32);
  if (p.origin && nearby({ x: p.origin[0], z: p.origin[1] })) return true;
  return !soloMode() && entryPoints(p.side).some(nearby);
}
function openSwap() {
  if (!atBase(me)) {
    message("Silah değiştirmek için doğuş bölgene dön");
    return;
  }
  if (actionTime > 0 || loading > 0 || usingSite()) {
    message("Önce işlemi tamamla");
    return;
  }
  swapping = true;
  fire = sprint = zoom = false;
  tapUntil = jx = jz = 0;
  keys = {};
  pointers = {};
  stopUse();
  $("pad").firstElementChild.style.transform = "none";
  $("scope").classList.remove("on");
  document.exitPointerLock?.();
  pick(false);
}
function endSwap() {
  swapping = false;
  $("picker").close();
  $("keepGun").checked = autoWeapon;
}
function keepCurrent() {
  if (swapping) return endSwap();
  $("picker").close();
  deploy();
}
function changeAtBase(i) {
  if (!atBase(me) || !guns[i]) return endSwap();
  autoWeapon = $("keepGun").checked;
  if (i !== wp) {
    ammoBank.set(wp, [ammo, reserve]);
    const counter = serial;
    wp = me.w = i;
    resetGun();
    serial = counter;
    if (ammoBank.has(i)) [ammo, reserve] = ammoBank.get(i);
    me.cd = Math.max(me.cd, 0.28);
    if (joined) network(performance.now() + 90);
  }
  endSwap();
  message(guns[i][0] + " • Hazır");
}
$("picker").addEventListener("cancel", (e) => {
  if (swapping) {
    e.preventDefault();
    endSwap();
  }
});
$("ammo").onkeydown = (e) => {
  if (e.key === "Enter" && !paused && !choosing && !swapping) openSwap();
};
$("ammo").onclick = () => {
  if (playing && !paused && !choosing && !swapping && $("tac24").hidden)
    openSwap();
};

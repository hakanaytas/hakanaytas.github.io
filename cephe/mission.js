let bombMode = false,
  objective = null,
  matchElapsed = 0,
  usePointer = null,
  lastRoster = "",
  lastBeep = -1;
function rememberName(raw) {
  const name =
    raw.trim().slice(0, 14) ||
    nickname ||
    "Kartal" + Math.floor(100 + Math.random() * 900);
  nickname = name;
  agentId = assigned(name);
  $("nick").value = name;
  profiles.menu(name);
  try {
    localStorage.setItem("baskin.player", name);
  } catch {}
  return name;
}
function initProfile() {
  let previous;
  try {
    previous = localStorage.getItem("baskin.player");
  } catch {}
  $("profileBtn").onclick = () => {
    $("nick").value = nickname;
    profiles.edit();
    panel("identity");
    $("identity").scrollTop = 0;
  };
  $("identity").querySelector("form").onsubmit = () => {
    profiles.save();
    rememberName($("nick").value);
  };
  $("identity").oncancel = () => {
    $("nick").value = nickname;
  };
  $("callsign").onchange = () => rememberName($("callsign").value);
  if (previous) rememberName(previous);
  else {
    rememberName("");
    $("profileBtn").click();
  }
}
let pendingMode = "B";
function syncMode() {
  const joining = online && !!$("code").value.trim();
  $("normal").hidden = joining;
  $("normal").classList.add("active");
  $("normal").textContent =
    "OYUN MODU  /  " + modes[mode][0].toLocaleUpperCase("tr") + "  ▾";
  $("missionSetup").hidden = joining || !bombMode;
  $("missionSetup").textContent = online
    ? mode === "X"
      ? "A / B"
      : "SERBEST"
    : ($("role").selectedIndex ? "KALE" : "AKIN") + " ›";
}
function bombSettings(k) {
  pendingMode = k;
  $("roleLabel").hidden = online;
  $("missionName").textContent = k === "B" ? "Serbest kurulum" : "Çift Hedef";
  $("singleTarget").hidden = k === "X";
  $("dualText").hidden = k !== "X";
  panel("mission");
}
$("missionSetup").onclick = () => bombSettings(mode);
$("acceptMission").onclick = () => {
  mode = pendingMode;
  bombMode = true;
  $("mission").close();
  if ($("ruleMenu").open) modeMenu();
  sync();
};
function updateRoster() {
  if (soloMode()) {
    $("roster0").hidden = $("roster1").hidden = true;
    return;
  }
  const list = Object.values(team);
  const sig = list.map((p) => [
    p.side,
    p.n,
    p.hp || !p.life ? 0 : Math.max(1, Math.ceil(p.respawn || 0)),
    p === me,
    profiles.code(p),
    p.id,
  ]);
  const key = profiles.revision + JSON.stringify(sig);
  if (key === lastRoster) return;
  lastRoster = key;
  for (let side of [0, 1]) {
    const root = $("roster" + side),
      rows = sig.filter((r) => r[0] === side);
    root.replaceChildren();
    root.setAttribute(
      "aria-label",
      colors[side] +
        " • " +
        rows.filter((r) => !r[2]).length +
        "/" +
        rows.length,
    );
    for (let [, name, dead, self, code, id] of rows) {
      const slot = document.createElement("div");
      slot.classList.toggle("self", self);
      slot.classList.toggle("out", !!dead);
      slot.title = name + (dead ? " • " + dead + " sn" : "");
      slot.setAttribute("aria-label", slot.title);
      slot.append(profiles.icon(code, id));
      if (dead) {
        const mark = document.createElement("b");
        mark.textContent = "✕ " + dead;
        slot.append(mark);
      }
      root.append(slot);
    }
  }
}
// The host owns the single device. Never send the carrier's live coordinates
// in the objective packet. Only team-mates get a marker before deployment.
const freeBomb = () => mode === "B";
let botPlant = null;
function giveDevice(p) {
  const o = objective;
  o.carrier = p.id;
  o.dropped = false;
  o.actor = "";
  o.progress = 0;
  p.goal = null;
  p.path = 0;
  p.flank = null;
  if (p.bot) {
    const area = grid.filter(
      (v) =>
        v.edges.length >= 6 &&
        dist(v, baseAt(0)) > 17 &&
        dist(v, baseAt(1)) > 12 &&
        dist(v, p) > 6 &&
        Math.abs(v.z) < 15,
    );
    botPlant = area[Math.floor(Math.random() * area.length)] || sites[0];
  }
}
function dropDevice(p) {
  if (
    !host ||
    !freeBomb() ||
    !objective ||
    objective.armed ||
    objective.carrier !== p.id
  )
    return;
  Object.assign(objective, {
    carrier: "",
    actor: "",
    progress: 0,
    dropped: true,
    x: p.x,
    z: p.z,
  });
  botPlant = null;
}
function deviceStep() {
  const o = objective;
  if (!freeBomb() || o.armed) return;
  const holder = team[o.carrier];
  if (holder?.hp && !holder.wait) return;
  if (holder) dropDevice(holder);
  const teamReady = Object.values(team).filter(
    (p) => p.side === 0 && p.hp && !p.wait,
  );
  if (o.dropped) {
    const next = teamReady
      .filter((p) => dist(p, o) < 1.65 && clear(p, o))
      .sort(
        (a, b) => Number(a.bot) - Number(b.bot) || dist(a, o) - dist(b, o),
      )[0];
    if (next) giveDevice(next);
  } else if (teamReady.length)
    giveDevice(teamReady[Math.floor(Math.random() * teamReady.length)]);
}
function mobileGoal(p, slot) {
  const o = objective;
  if (o.armed) return o;
  if (p.side === 1) return sites[slot % 2];
  if (o.dropped) return o;
  if (p.id === o.carrier) return botPlant || sites[slot % 2];
  if (slot === 1 || slot === 3) return sites[slot === 1 ? 0 : 1];
  return team[o.carrier] || sites[slot % 2];
}
function setupSite() {
  const v = sites.find((s) => s.name === config.site);
  objective = {
    name: freeBomb() ? "◆" : v.name,
    x: freeBomb() ? 0 : v.x,
    z: freeBomb() ? 0 : v.z,
    carrier: "",
    dropped: false,
    armed: false,
    actor: "",
    progress: 0,
    planter: "",
    result: "",
    fuse: 0,
    reset: 0,
  };
}
function stopUse() {
  usePointer = null;
  keys.KeyE = 0;
}
function usingSite() {
  return !!(
    objective &&
    me.hp &&
    !choosing &&
    !paused &&
    (keys.KeyE || usePointer !== null)
  );
}
function atSite(p) {
  if (freeBomb() && !objective.armed)
    return !!(
      p.hp &&
      !p.wait &&
      p.id === objective.carrier &&
      free(p.x, p.z, 0.35)
    );
  const dest = targetFor(p);
  return p.hp && !p.wait && dist(p, dest) <= 2.65 && clear(p, dest);
}
function eligible(p) {
  if (objective.reset || !atSite(p) || p.side !== Number(objective.armed))
    return false;
  if (freeBomb() && !objective.armed) {
    if (p.bot)
      return !!(botPlant && dist(p, botPlant) < 1.65 && clear(p, botPlant));
    if (objective.actor === p.id && dist(p, objective) > 0.55) return false;
  }
  if (p.bot) return true;
  if (p === me) return usingSite();
  let v = live[p.id];
  return v?.u === 1 && v.life === p.life && performance.now() - v.seen < 850;
}
function finishSite(side, result) {
  const o = objective;
  if (!o.armed || o.reset) return;
  scores[side]++;
  if (!side)
    flames.push({
      id: ++nextId,
      x: o.x,
      z: o.z,
      y: groundAt(o) + 0.55,
      ttl: 0.62,
    });
  Object.assign(o, {
    result,
    reset: 4,
    armed: false,
    actor: "",
    progress: 0,
    carrier: "",
    fuse: 0,
  });
  stopUse();
}
function tickSite(elapsed) {
  const o = objective;
  if (o.reset > 0) {
    o.reset = Math.max(0, o.reset - elapsed);
    if (o.reset < 1e-8) o.reset = 0;
    if (o.reset || !left) return;
    setupSite();
    botPlant = null;
    for (const p of Object.values(team)) {
      p.goal = p.flank = null;
      p.path = 0;
    }
    deviceStep();
    return;
  }
  // Advance only the part of the frame inside match time. A tie goes to the fuse.
  const remaining = o.fuse;
  if (o.armed) o.fuse = Math.max(0, remaining - elapsed);
  deviceStep();
  let actor = team[o.actor];
  if (actor && dualOpen() && targetFor(actor).name !== o.name) actor = null;
  if (!actor || !eligible(actor)) {
    o.progress = 0;
    o.actor = "";
    actor = Object.values(team)
      .filter(eligible)
      .sort((a, b) => Number(a.bot) - Number(b.bot))[0];
    o.actor = actor?.id || "";
    if (actor && freeBomb() && !o.armed) {
      o.x = actor.x;
      o.z = actor.z;
    }
    if (actor && dualOpen()) {
      let v = targetFor(actor);
      o.name = v.name;
      o.x = v.x;
      o.z = v.z;
    }
  }
  if (
    o.armed &&
    o.fuse <= 1e-8 &&
    (!actor || remaining <= (1 - o.progress) * 5 + 1e-8)
  )
    return finishSite(0, "Bomba patladı");
  if (!actor) return;
  o.progress += elapsed / (o.armed ? 5 : 3);
  if (o.progress < 1 - 1e-8) return;
  if (o.armed) return finishSite(1, actor.n + " bombayı imha etti");
  o.armed = true;
  o.carrier = "";
  o.dropped = false;
  for (const p of Object.values(team)) {
    p.flank = null;
    p.goal = null;
    p.path = 0;
  }
  stopUse();
  o.actor = "";
  o.progress = 0;
  o.planter = actor.n;
  o.fuse = 35;
}
function updateTask() {
  if (mode === "H") return hotHUD();
  if (mode === "V") return convoyHud();
  if (deathmatch()) {
    $("task").hidden = false;
    $("task").textContent = soloMode()
      ? "LİDER • " + standings(Object.values(team))[0].n
      : "TAKIM ÖLÜM MAÇI";
    return;
  }
  if (!objective) return zoneHUD();
  const o = objective,
    working = me.side === Number(o.armed),
    actor = team[o.actor],
    action = o.armed ? "İMHA ET" : "KUR";
  $("task").hidden = false;
  $("task").textContent =
    (dualOpen() && !actor ? "A / B" : o.name) +
    " • " +
    (actor
      ? (o.armed ? "İmha " : "Kurulum ") + Math.floor(o.progress * 100) + "%"
      : (working ? action : "KORU") +
        " · " +
        Math.round(dist(me, targetFor(me))) +
        " m");
  if (freeBomb() && !o.armed) {
    const carrier = team[o.carrier];
    $("task").textContent =
      me.side === 1
        ? "KALE • Kurulumu engelle"
        : o.dropped
          ? "◆ Bombayı al · " + Math.round(dist(me, o)) + " m"
          : !carrier
            ? "Bomba dağıtılıyor"
            : actor
              ? "◆ " + actor.n + " kuruyor • %" + Math.floor(o.progress * 100)
              : o.carrier === me.id
                ? "◆ Bomba sende • Dur ve kur"
                : "◆ " + carrier.n + " • Koru";
  }
  $("task").classList.toggle("armed", o.armed);
  let button = $("interact");
  button.hidden = !!o.reset || !me.hp || choosing || !working || !atSite(me);
  if (!button.hidden && !actor && $("hud").classList.contains("hideKeys"))
    $("task").textContent = action + " • E BASILI TUT";
  button.textContent =
    actor && actor !== me
      ? actor.n + " • " + Math.floor(o.progress * 100) + "%"
      : action + " • BASILI TUT [E]";
  button.style.setProperty("--done", o.progress * 100 + "%");
  if (o.reset) {
    $("task").textContent =
      o.result + " · Yeni bomba " + Math.ceil(o.reset) + " sn";
    stopUse();
    lastBeep = -1;
    return;
  }
  if (o.armed) {
    $("task").textContent =
      "BOMBA " + Math.ceil(o.fuse) + " sn  ·  " + $("task").textContent;
    if (lastBeep !== Math.ceil(o.fuse)) {
      lastBeep = Math.ceil(o.fuse);
      audio(0.06, 0.09, o.fuse < 10 ? 1120 : 810);
    }
  }
}
function radarSite(g) {
  if (objective.reset) return;
  if (freeBomb() && !objective.armed) {
    if (me.side !== 0) return;
    const loc = objective.dropped ? objective : team[objective.carrier];
    if (!loc) return;
    g.save();
    g.translate(loc.x, loc.z);
    g.rotate(Math.PI / 4);
    g.lineWidth = 0.9;
    g.strokeStyle = "#ffe376";
    g.strokeRect(-2, -2, 4, 4);
    g.restore();
    return;
  }
  if (dualOpen()) {
    for (let s of sites) zoneIcon(g, s);
    return;
  }
  g.save();
  g.translate(objective.x, objective.z);
  g.fillStyle = objective.armed ? "#ff6543" : "#ffcd58";
  g.beginPath();
  g.arc(0, 0, 3.8, 0, 2 * pi);
  g.fill();
  g.font = "bold 5px Arial";
  g.textAlign = "center";
  g.fillStyle = "#08151b";
  g.fillText(objective.name, 0, 1.7);
  g.restore();
}
function drawSite(g, project, tag, scale, o = objective) {
  if (objective.reset) return;
  if (freeBomb() && !o.armed) {
    if (me.side !== 0 || o.carrier === me.id) return;
    if (!o.dropped) {
      const p = team[o.carrier];
      if (p) {
        const pos = project(p, groundAt(p) + 2.6);
        if (pos) tag(pos, "◆ BOMBA", "#ffca53");
      }
      return;
    }
  }
  const v = project(o, groundAt(o) + 0.45);
  if (!v) return;
  const color = o.armed ? "#ff7259" : "#ffd057",
    w = Math.min(90, (scale * 0.85) / v.d);
  g.save();
  g.translate(v.x, v.y);
  g.fillStyle = "#111d21";
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.fillRect(-w / 2, -0.26 * w, w, 0.52 * w);
  g.strokeRect(-w / 2, -0.26 * w, w, 0.52 * w);
  g.fillStyle = color;
  g.font = "bold " + Math.max(9, w * 0.36) + "px Arial";
  g.textAlign = "center";
  g.fillText(o.armed ? Math.ceil(o.fuse) : o.name, 0, w * 0.13);
  g.restore();
  tag(
    { ...v, y: v.y - w * 0.3 - 4 },
    (freeBomb() ? (o.armed ? "BOMBA" : "AL") : o.name) +
      "  •  " +
      Math.round(dist(me, o)) +
      " m",
    color,
  );
}

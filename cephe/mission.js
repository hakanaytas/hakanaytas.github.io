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
  $("normal").textContent = modes[mode][0].toLocaleUpperCase("tr") + "  ▾";
  $("missionSetup").hidden = joining || !bombMode;
  $("missionSetup").textContent = online
    ? mode === "X"
      ? "A / B"
      : $("siteChoice").value || "↻"
    : ($("role").selectedIndex ? "KALE" : "AKIN") + " ›";
}
function bombSettings(k) {
  pendingMode = k;
  $("roleLabel").hidden = online;
  $("singleTarget").hidden = k === "X";
  $("dualText").hidden = k !== "X";
  panel("mission");
}
$("missionSetup").onclick = () => bombSettings(mode);
$("acceptMission").onclick = () => {
  mode = pendingMode;
  bombMode = true;
  $("mission").close();
  $("ruleMenu").close();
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
function setupSite() {
  const target = sites.find((s) => s.name === config.site);
  const v = target;
  objective = {
    name: config.site,
    x: v.x,
    z: v.z,
    armed: false,
    actor: "",
    progress: 0,
    planter: "",
    result: "",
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
  const dest = targetFor(p);
  return p.hp && !p.wait && dist(p, dest) <= 2.65 && clear(p, dest);
}
function eligible(p) {
  if (!atSite(p) || p.side !== Number(objective.armed)) return false;
  if (p.bot) return true;
  if (p === me) return usingSite();
  let v = live[p.id];
  return v?.u === 1 && v.life === p.life && performance.now() - v.seen < 850;
}
function finishSite(side, result) {
  objective.result = result;
  scores[side] = 1;
  left = 0;
}
function tickSite(elapsed) {
  const o = objective;
  if (o.result) return;
  if (left <= 0)
    return o.armed
      ? finishSite(0, "Bomba patladı")
      : finishSite(1, "Süre doldu • Bölge korundu");
  let actor = team[o.actor];
  if (actor && dualOpen() && targetFor(actor).name !== o.name) actor = null;
  if (!actor || !eligible(actor)) {
    o.progress = 0;
    actor = Object.values(team)
      .filter(eligible)
      .sort((a, b) => Number(a.bot) - Number(b.bot))[0];
    o.actor = actor?.id || "";
    if (actor && dualOpen()) {
      let v = targetFor(actor);
      o.name = v.name;
      o.x = v.x;
      o.z = v.z;
    }
  }
  if (!actor) return;
  o.progress += Math.min(0.2, elapsed) / (o.armed ? 5 : 3);
  if (o.progress < 1 - 1e-8) return;
  if (o.armed) return finishSite(1, actor.n + " bombayı imha etti");
  o.armed = true;
  o.actor = "";
  o.progress = 0;
  o.planter = actor.n;
  left = 35;
}
function updateTask() {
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
  $("task").classList.toggle("armed", o.armed);
  let button = $("interact");
  button.hidden = !working || !atSite(me);
  if (!button.hidden && !actor && $("hud").classList.contains("hideKeys"))
    $("task").textContent = action + " • E BASILI TUT";
  button.textContent =
    actor && actor !== me
      ? actor.n + " • " + Math.floor(o.progress * 100) + "%"
      : action + " • BASILI TUT [E]";
  button.style.setProperty("--done", o.progress * 100 + "%");
  if (o.armed && lastBeep !== Math.ceil(left)) {
    lastBeep = Math.ceil(left);
    audio(0.06, 0.09, left < 10 ? 1120 : 810);
  }
}
function radarSite(g) {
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
  g.fillText(o.armed ? Math.ceil(left) : o.name, 0, w * 0.13);
  g.restore();
  tag(
    { ...v, y: v.y - w * 0.3 - 4 },
    o.name + "  •  " + Math.round(dist(me, o)) + " m",
    color,
  );
}

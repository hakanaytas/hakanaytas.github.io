firebase.initializeApp({
  projectId: "cephe-fps",
  apiKey: "AIzaSyB_c89l6-ScLQ0TxnUx9cpBAxAX1QzKGjo",
  authDomain: "cephe-fps.firebaseapp.com",
  appId: "1:1012108291406:web:7d41e605d554e19f10421f",
  databaseURL:
    "https://cephe-fps-default-rtdb.europe-west1.firebasedatabase.app",
});
const db = firebase.database();
let session, finalData;
function login() {
  return (session ??= signIn().catch((e) => {
    session = null;
    throw e;
  }));
}
async function signIn() {
  const auth = firebase.auth();
  await auth.setPersistence("none");
  return (await auth.signInAnonymously()).user.uid;
}
let room,
  host = false,
  uid = "sen",
  live = {},
  joined = false,
  started = false,
  lastNet = 0,
  lastPacket = 0,
  config;
let ownerId;
const version26 = "JKMNPQ";
const mapFrom = (id, k) => k + 4 * (version26.indexOf(id[1]) % 3);
const botRoom = (id) => version26.indexOf(id[1]) >= 3;
function miniRooms() {
  if (listRef21 || playing || joined) return;
  db.ref(".info/serverTimeOffset")
    .once("value")
    .then((s) => (serverOffset = s.val() || 0))
    .catch(() => {});
  listRef21 = db.ref("directory5");
  listRef21.on(
    "value",
    (snap) => {
      clearInterval(miniTimer);
      const paintRooms = () => {
        if (!connected && listRef21 === null) return;
        const rows = Object.entries(snap.val() || {})
          .filter(
            ([id, v]) =>
              version26.includes(id[1]) &&
              Number.isInteger(v.m) &&
              v.m >= 0 &&
              v.m < 4 &&
              maps[mapFrom(id, v.m)] &&
              Date.now() + serverOffset - v.t < 85000,
          )
          .sort((a, b) => b[1].n - a[1].n);
        const out = $("roomMini");
        out.replaceChildren();
        if (!rows.length) out.textContent = "Açık oda yok. İlk odayı sen kur.";
        for (const [id, v] of rows.slice(0, 3)) {
          let btn = document.createElement("button"),
            im = document.createElement("i"),
            title = document.createElement("strong"),
            count = document.createElement("b");
          city(im, mapFrom(id, v.m));
          title.textContent =
            maps[mapFrom(id, v.m)][0] + (botRoom(id) ? " · Botlu" : "");
          count.textContent = v.n + "/10";
          btn.append(im, title, count);
          btn.disabled = v.n >= 10;
          btn.onclick = () => {
            online = true;
            $("code").value = id;
            sync();
            startMatch();
          };
          out.append(btn);
        }
      };
      paintRooms();
      miniTimer = setInterval(paintRooms, 12000);
    },
    () => {
      $("roomMini").textContent = "Liste alınamadı. Tümü ile tekrar dene.";
    },
  );
}
let listRef21, miniTimer;
function watch21() {
  login()
    .then(miniRooms)
    .catch(
      () => ($("roomMini").textContent = "Oda listesi için tekrar bağlan."),
    );
}
function lineup() {
  let ids = Object.keys(live).sort(),
    counts = [0, 0],
    result = {};
  ids.sort((a, b) => Number(b === ownerId) - Number(a === ownerId));
  for (let id of ids) {
    const side = live[id].pref;
    if ((side === 0 || side === 1) && counts[side] < 5) {
      result[id] = side;
      counts[side]++;
    }
  }
  for (let id of ids)
    if (result[id] === undefined) {
      let side = Number(counts[0] > counts[1]);
      if (counts[side] < 5) {
        result[id] = side;
        counts[side]++;
      }
    }
  return result;
}
function lobbyList() {
  let roster = lineup(),
    ids = Object.keys(roster);
  $("players").textContent =
    ids.length +
    "/10 oyuncu • " +
    config.min +
    " dk • " +
    modes[mode][0] +
    (mode === "B" ? " / Serbest" : "") +
    (config.bots ? " • " + (10 - ids.length) + " bot" : " • Botsuz");
  for (let side of [0, 1]) {
    let members = ids.filter((id) => roster[id] === side),
      button = $("pick" + side);
    button.textContent =
      colors[side] +
      (mode === "V"
        ? side
          ? " · Durdur"
          : " · Koru"
        : config.site
          ? side
            ? " · İmha"
            : " · Kur"
          : "") +
      "  " +
      members.length +
      "/5" +
      (roster[uid] === side ? " ✓" : "");
    if (soloMode()) button.textContent = "Oyuncular";
    for (const id of members) {
      const member = document.createElement("div");
      member.className = "member";
      member.append(
        profiles.icon(profiles.code({ id }), id),
        (id === uid ? "★ " : "") + live[id].n,
      );
      button.append(member);
    }
    button.disabled =
      soloMode() || (members.length === 5 && roster[uid] !== side);
    button.onclick = () =>
      room
        .child("p/" + uid)
        .set(profiles.packet({ n: nickname, w: wp, pref: side }));
  }
}
function warn(s) {
  $("notice").innerText = s;
}
function fail(s) {
  if (started) stopGame(s);
  else if ($("lobby").open) {
    $("players").innerText = s;
    $("launch").disabled = true;
  } else warn(s);
}
let publicListing,
  heartbeat,
  listRef,
  refresh,
  serverOffset = 0;
async function browse() {
  $("callsign").value = $("nick").value;
  panel("browser");
  $("counts").textContent = "Odalar aranıyor…";
  try {
    await login();
    if (!$("browser").open) return;
    db.ref(".info/serverTimeOffset")
      .once("value")
      .then((s) => (serverOffset = s.val() || 0));
    listRef = db.ref("directory5");
    listRef.on(
      "value",
      (snap) => {
        clearInterval(refresh);
        let update = () => {
          let rows = Object.entries(snap.val() || {})
            .filter(
              ([id, v]) =>
                version26.includes(id[1]) &&
                Number.isInteger(v.m) &&
                v.m >= 0 &&
                v.m < 4 &&
                maps[mapFrom(id, v.m)] &&
                Date.now() + serverOffset - v.t < 85000,
            )
            .sort((a, b) => Number(a[1].s) - Number(b[1].s) || b[1].n - a[1].n);
          $("counts").textContent =
            rows.length +
            " ODA   /   " +
            rows.reduce((n, [, v]) => n + v.n, 0) +
            " OYUNCU";
          $("rooms").replaceChildren();
          if (!rows.length)
            $("rooms").textContent =
              "Şu anda açık oda yok. İlk odayı sen kurabilirsin.";
          for (let [id, v] of rows) {
            let el = document.createElement("button");
            el.className = "room";
            el.innerHTML =
              '<div class="pan"></div><div><small></small><strong></strong></div><div></div><b></b>';
            const mapIndex = mapFrom(id, v.m);
            city(el.firstChild, mapIndex);
            el.querySelector("small").textContent =
              (v.s ? "MAÇTA" : "BEKLİYOR") +
              " • " +
              modes[roomMode(id)][0] +
              (botRoom(id) ? " • Botlu" : "");
            el.querySelector("strong").textContent = maps[mapIndex][0];
            el.children[2].textContent = v.n + "/10 oyuncu";
            el.lastChild.textContent = v.n === 10 ? "DOLU" : "KATIL ›";
            el.disabled = v.n >= 10;
            el.onclick = () => {
              $("browser").close();
              $("nick").value = $("callsign").value;
              online = true;
              $("code").value = id;
              sync();
              $("start").click();
            };
            $("rooms").append(el);
          }
        };
        update();
        refresh = setInterval(update, 12000);
      },
      () => {
        $("counts").textContent = "Liste alınamadı.";
      },
    );
  } catch (e) {
    $("counts").textContent = "Bağlantı kurulamadı. Tekrar dene.";
  }
}
$("browser").onclose = () => {
  if (listRef) {
    listRef.off();
    listRef = null;
    listRef21 = null;
    clearInterval(miniTimer);
    if (connected) miniRooms();
  }
  clearInterval(refresh);
};
function advertise() {
  if (!publicListing || ending) return;
  publicListing
    .set({
      m: mi % 4,
      n: Math.min(10, Math.max(1, Object.keys(live).length)),
      // Directory counts human players. Bot slots remain open to join.
      b: Math.max(0, 10 - Object.keys(live).length),
      s: started,
      t: firebase.database.ServerValue.TIMESTAMP,
    })
    .catch(() => {
      if (!ending)
        $("players").textContent =
          "Listeye eklenemedi. Davet bağlantısını paylaşabilirsin.";
    });
}
async function delist() {
  clearInterval(heartbeat);
  if (publicListing) {
    let ref = publicListing;
    publicListing = null;
    await ref.remove().catch(() => {});
  }
}
function reconcile() {
  if (!host || !playing) return;
  for (let p of Object.values(team))
    if (!p.bot && !live[p.id]) {
      dropDevice(p);
      delete team[p.id];
    }
  const counts = [0, 0];
  for (let p of Object.values(team)) if (!p.bot) counts[p.side]++;
  for (let [id, v] of Object.entries(live)) {
    if (team[id]) continue;
    const side = Number(counts[0] > counts[1]);
    if (counts[side] >= 5) continue;
    counts[side]++;
    const members = Object.values(team).filter((p) => p.side === side);
    if (members.length >= 5) {
      const bot = members.find((p) => p.bot);
      if (!bot) continue;
      dropDevice(bot);
      delete team[bot.id];
    }
    recruit(id, v.n, v.w, side);
    message(v.n + (soloMode() ? " katıldı" : " • " + colors[side]));
  }
  if (config.bots) fillBots();
}
async function connect() {
  host = !$("code").value.trim();
  let id = host
    ? (config.site ? "B" : "T") +
      version26[Math.floor(mi / 4) + ($("addBots").checked ? 3 : 0)] +
      mode +
      Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (v) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[v % 31],
      ).join("")
    : $("code").value.trim().toUpperCase();
  if (!/^[A-Z0-9]{9}$/.test(id)) throw Error("9 karakterli oda kodunu gir.");
  if (!version26.includes(id[1]))
    throw Error("Oda sürümü farklı. Yeni bir oda kurun.");
  uid = await login();
  room = db.ref("rooms/" + id);
  if (host) {
    ownerId = uid;
    await room.set({
      u: uid,
      t: firebase.database.ServerValue.TIMESTAMP,
      config: { ...config, mi: mi % 4 },
    });
    await room.onDisconnect().remove();
    if (config.open) {
      publicListing = db.ref("directory5/" + id);
      await publicListing.onDisconnect().remove();
      heartbeat = setInterval(advertise, 25000);
    }
  } else {
    let data = (await room.get()).val();
    if (
      !data ||
      !data.config ||
      !Number.isInteger(data.config.mi) ||
      data.config.mi < 0 ||
      data.config.mi >= 4 ||
      data.config.mode !== "5v5" ||
      (data.config.site && !["A", "B"].includes(data.config.site)) ||
      ![3, 5, 10].includes(data.config.min) ||
      (data.s && JSON.parse(data.s).time <= 0) ||
      Object.keys(data.p || {}).length >= 10
    )
      throw Error("Oda kapalı veya dolu.");
    ownerId = data.u;
    config = data.config;
    mode = roomMode(id);
    mi = mapFrom(id, config.mi);
    if (!maps[mi]) throw Error("Geçersiz harita");
    config.mi = mi;
    menuAudio.update();
  }
  let self = room.child("p/" + uid);
  await self.onDisconnect().remove();
  await self.set(profiles.packet({ n: nickname, w: wp }));
  config.bots = botRoom(id);
  joined = true;
  listRef21?.off();
  listRef21 = null;
  clearInterval(miniTimer);
  $("roomid").innerText = maps[mi][0];
  $("roomtype").textContent =
    (config.open ? "AÇIK" : "ÖZEL") + " ODA   /   " + id;
  city($("lobbypic"), mi);
  $("leave").textContent = host ? "ODAYI KAPAT" : "ODADAN AYRIL";
  $("quit").textContent = host ? "ODAYI KAPAT VE ÇIK" : "ODADAN AYRIL";

  $("launch").hidden = !host;
  $("lobby").showModal();
  $("share").onclick = async () => {
    let url = gameLink + "#" + id;
    $("invite").hidden = false;
    $("invite").value = url;
    $("invite").select();
    try {
      await navigator.clipboard.writeText(url);
      $("share").textContent = "KOPYALANDI ✓";
    } catch {
      $("share").textContent = "Oda kodu  " + id;
    }
  };
  room.child("p").on("value", (snap) => {
    let before = Object.keys(live).sort().join();
    live = {};
    snap.forEach((ch) => {
      try {
        let v = profiles.read(ch.key, JSON.parse(ch.val()));
        if (typeof v.n === "string" && Number.isInteger(v.w) && guns[v.w])
          live[ch.key] = { ...v, seen: performance.now() };
      } catch {}
    });
    if (!live[uid] && !ending) return fail("Oda kapandı.");
    if (before !== Object.keys(live).sort().join()) {
      profiles.refresh();
      advertise();
      reconcile();
    }
    if (!started) lobbyList();
    else if (host)
      for (let key in team)
        if (!team[key].bot && !live[key]) {
          dropDevice(team[key]);
          delete team[key];
        }
  });
  $("launch").onclick = async () => {
    full();
    if (!live[uid]) return;
    $("launch").disabled = true;
    await room.child("start").set(lineup());
  };
  room.child("start").on("value", async (s) => {
    if (!s.exists() || started) return;
    if (!live[uid]) return fail("Oda kapandı.");
    try {
      await begin(s.val());
    } catch (e) {
      $("players").textContent =
        "Harita yüklenemedi. Odadan çıkıp tekrar dene.";
      await delist();
      return;
    }
    advertise();
    reconcile();
    if (!host)
      room.child("s").on("value", (snap) => {
        if (!snap.exists() || ending) return;
        let data = JSON.parse(snap.val());
        lastPacket = performance.now();
        left = data.time;
        if (mode === "H" && data.hot) [hotRound, occupied] = data.hot;
        signals = data.marks || [null, null];
        let old = me;
        if (!data.team[uid]) {
          if (!window.waiting) window.waiting = performance.now();
          if (performance.now() - window.waiting > 5000) fail("Oda dolu.");
          return;
        }
        objective = data.objective || null;
        bombKills = data.kills || [0, 0];
        for (const ev of data.events || []) announce(ev);
        if (data.zones)
          data.zones.forEach(([owner, charge], j) =>
            Object.assign(sites[j], { owner, charge }),
          );
        applyKit(data.kit);
        finalData = data.summary;
        scores = data.scores;
        if (data.vehicle && convoy) {
          convoyAt(Math.max(0, Math.min(convoy.total, data.vehicle[0])));
          convoy.state = data.vehicle[1];
        }
        team = data.team;
        me = team[uid];
        me.cd = 0;
        if (old.life === me.life)
          Object.assign(me, { x: old.x, z: old.z, a: old.a, cd: old.cd || 0 });
        else {
          stopUse();
          resetGun();
          if (swapping) endSwap();
          if (old.life > 0) rearm();
        }
        if (me.hp < old.hp) hurt(me.hitDir);
        else if (me.hp > old.hp && old.life === me.life)
          message("İlk yardım • " + me.hp + " can");

        if (left <= 0) stopGame("Maç sonu");
      });
  });
}
function network(t) {
  if (!joined) return;
  if (!host && t - lastPacket > 12000) return stopGame("Sunucu yanıt vermiyor");
  if (t - lastNet < 80) return;
  lastNet = t;
  if (host) {
    for (let p of Object.values(team)) {
      if (p.bot || p === me) continue;
      let v = live[p.id];
      if (
        !v ||
        v.life !== p.life ||
        p.hp <= 0 ||
        ![v.x, v.z, v.a, v.y].every(Number.isFinite)
      )
        continue;
      if (p.wait) {
        if (!Number.isInteger(v.j) || !agents[v.j] || !guns[v.w]) continue;
        releasePlayer(p, v.w, v.j);
      }
      if (p.w !== v.w && Number.isInteger(v.w) && guns[v.w] && atBase(p)) {
        p.w = v.w;
        p.cd = Math.max(p.cd, 0.28);
      }
      if (free(v.x, v.z) && clear(p, v, 0.32)) {
        p.x = v.x;
        p.z = v.z;
        p.a = v.a;
      }
      if (left <= 0) continue;
      acceptMark(p, v.ping);
      specialAttack(p, v.cmd, v.y);
      if (
        p.delay <= 0 &&
        Number.isInteger(v.shot) &&
        v.shot > p.seq &&
        p.cd <= 0
      ) {
        p.seq = v.shot;
        shoot(p, v.y);
      }
    }
    let data = {};
    for (let {
      x,
      z,
      a,
      hp,
      respawn,
      wait,
      immune,
      agent,
      stock,
      frags,
      k,
      d,
      id,
      n,
      w,
      life,
      bot,
      blast,
      side,
    } of Object.values(team))
      data[id] = {
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        a: +a.toFixed(3),
        hp,
        wait,
        immune: Math.max(0, +immune.toFixed(2)),
        agent,
        stock,
        frags,
        origin: team[id].origin,
        hitDir: team[id].hitDir,
        assist: team[id].row.assist,
        heads: team[id].row.heads,
        respawn: hp ? undefined : respawn,
        k,
        d,
        id,
        n,
        w,
        life,
        blast,
        side,
        bot,
      };
    room
      .child("s")
      .set(
        JSON.stringify({
          time: left,
          hot: mode === "H" ? [hotRound, occupied] : undefined,
          marks: signals.some((_, side) => activeSignal(side))
            ? [activeSignal(0), activeSignal(1)]
            : undefined,
          vehicle: convoy ? [convoy.travel, convoy.state] : undefined,
          events: recentKills,
          kills: bombKills,
          scores,
          team: data,
          kit: kitState(),
          objective: objective || undefined,
          zones: objective
            ? undefined
            : sites.map((s) => [s.owner, +s.charge.toFixed(2)]),
          summary: left <= 0 ? report() : undefined,
        }),
      )
      .catch(() => fail("Bağlantı kesildi."));
  } else {
    let { x, z, a, life } = me;
    room
      .child("p/" + uid)
      .set(
        profiles.packet({
          x: +x.toFixed(2),
          z: +z.toFixed(2),
          a: +(a % (2 * pi)).toFixed(4),
          ping: pending24 && pending24.at - left < 1 ? pending24.m : undefined,
          cmd: special,
          u: usingSite() ? 1 : 0,
          r: reserve < guns[wp][1] * 3 ? 1 : 0,
          life,
          n: nickname.slice(0, 14),
          w: wp,
          y: +pitch.toFixed(4),
          shot: serial,
        }),
      )
      .catch(() => fail("Bağlantı kesildi."));
  }
}

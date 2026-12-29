firebase.initializeApp({
  projectId: "cephe-fps",
  apiKey: "AIzaSyB_c89l6-ScLQ0TxnUx9cpBAxAX1QzKGjo",
  authDomain: "cephe-fps.firebaseapp.com",
  appId: "1:1012108291406:web:7d41e605d554e19f10421f",
  databaseURL:
    "https://cephe-fps-default-rtdb.europe-west1.firebasedatabase.app",
});
const db = firebase.database();
async function login() {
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
function lobbyList() {
  $("players").innerText =
    maps[mi][0] +
    "  /  " +
    config.min +
    " dk  /  " +
    config.count +
    " bot\n\n" +
    Object.values(live)
      .map((x) => x.n)
      .join("  •  ");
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
async function connect() {
  host = !$("code").value.trim();
  let id = host
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(9)),
        (v) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[v % 31],
      ).join("")
    : $("code").value.trim().toUpperCase();
  if (!/^[A-Z0-9]{9}$/.test(id)) throw Error("9 karakterli oda kodunu gir.");
  uid = await login();
  room = db.ref("rooms/" + id);
  if (host) {
    await room.set({
      u: uid,
      t: firebase.database.ServerValue.TIMESTAMP,
      config,
    });
    await room.onDisconnect().remove();
  } else {
    let data = (await room.get()).val();
    if (!data || data.start || Object.keys(data.p || {}).length >= 6)
      throw Error("Oda yok, dolu veya maç başladı.");
    config = data.config;
    mi = config.mi;
  }
  let self = room.child("p/" + uid);
  await self.onDisconnect().remove();
  await self.set(JSON.stringify({ n: nickname, w: wp }));
  joined = true;
  $("roomid").innerText = id;
  $("launch").hidden = !host;
  $("lobby").showModal();
  $("share").onclick = async () => {
    let url = location.href.split("#")[0] + "#" + id;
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
    live = {};
    snap.forEach((ch) => {
      try {
        let v = JSON.parse(ch.val());
        if (typeof v.n === "string" && Number.isInteger(v.w) && guns[v.w])
          live[ch.key] = v;
      } catch {}
    });
    if (!live[uid] && !ending) return fail("Oda kapandı.");
    if (!started) lobbyList();
    else if (host)
      for (let key in team) if (!team[key].bot && !live[key]) delete team[key];
  });
  $("launch").onclick = async () => {
    if (Object.keys(live).length < 2) {
      $("players").innerText = "Bir arkadaşının katılmasını bekle.";
      return;
    }
    $("launch").disabled = true;
    await room.child("start").set(Object.keys(live).slice(0, 6));
  };
  room.child("start").on("value", async (s) => {
    if (!s.exists() || started) return;
    if (!s.val().includes(uid)) return fail("Oda dolu.");
    await begin(s.val());
    if (!host)
      room.child("s").on("value", (snap) => {
        if (!snap.exists() || ending) return;
        let data = JSON.parse(snap.val());
        lastPacket = performance.now();
        left = data.time;
        let old = me;
        team = data.team;
        me = team[uid];
        if (!me) return fail("Bağlantı kesildi.");
        me.cd = 0;
        if (old.life === me.life)
          Object.assign(me, { x: old.x, z: old.z, a: old.a, cd: old.cd || 0 });
        else resetGun();
        if (me.hp < old.hp) hurt();
        if (me.k > old.k) message("Rakip elendi +1");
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
      if (free(v.x, v.z)) {
        p.x = v.x;
        p.z = v.z;
        p.a = v.a;
      }
      if (Number.isInteger(v.shot) && v.shot > p.seq && p.cd <= 0) {
        p.seq = v.shot;
        shoot(p, v.y);
      }
    }
    let data = {};
    for (let { x, z, a, hp, k, d, id, n, w, life, bot } of Object.values(team))
      data[id] = {
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        a: +a.toFixed(3),
        hp,
        k,
        d,
        id,
        n,
        w,
        life,
        bot,
      };
    room
      .child("s")
      .set(JSON.stringify({ time: left, team: data }))
      .catch(() => fail("Bağlantı kesildi."));
  } else {
    let { x, z, a, life } = me;
    room
      .child("p/" + uid)
      .set(
        JSON.stringify({
          x: +x.toFixed(2),
          z: +z.toFixed(2),
          a: +a.toFixed(4),
          life,
          n: nickname,
          w: wp,
          y: +pitch.toFixed(4),
          shot: serial,
        }),
      )
      .catch(() => fail("Bağlantı kesildi."));
  }
}

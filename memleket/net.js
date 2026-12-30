firebase.initializeApp({
  projectId: "cephe-fps",
  apiKey: "AIzaSyB_c89l6-ScLQ0TxnUx9cpBAxAX1QzKGjo",
  authDomain: "cephe-fps.firebaseapp.com",
  appId: "1:1012108291406:web:7d41e605d554e19f10421f",
  databaseURL:
    "https://cephe-fps-default-rtdb.europe-west1.firebasedatabase.app",
});

let room = null,
  selfRef = null,
  uid = "",
  code = "",
  remote = {},
  connected = false,
  lastSend = 0,
  watch = null;
let owned = null;
async function connect(id, create = false) {
  if (!/^[A-Z0-9]{6}$/.test(id)) throw Error("6 harf veya rakam gir.");
  await leave();
  const auth = firebase.auth();
  await auth.setPersistence("none");
  uid = (auth.currentUser || (await auth.signInAnonymously()).user).uid;
  let db = firebase.database();
  const ref = db.ref("rooms/MEM" + id);
  if (create) {
    await ref.set({
      u: uid,
      t: firebase.database.ServerValue.TIMESTAMP,
      config: { game: "memleket", open: false },
    });
    owned = ref;
    await ref.onDisconnect().remove();
  } else {
    const meta = (await ref.get()).val();
    if (meta?.config?.game !== "memleket") throw Error("Oda bulunamadı.");
  }
  room = ref.child("p");
  selfRef = room.child(uid);
  await selfRef.onDisconnect().remove();
  await selfRef.set(packet());
  code = id;
  connected = true;
  watch = db.ref(".info/connected");
  watch.on("value", (s) => {
    connected = !!s.val();
    if (connected && selfRef)
      selfRef
        .onDisconnect()
        .remove()
        .catch(() => {});
  });
  room.on(
    "value",
    (s) => {
      remote = {};
      for (let [key, data] of Object.entries(s.val() || {})) {
        if (key === uid || typeof data !== "string") continue;
        try {
          const player = JSON.parse(data);
          if (player && typeof player.n === "string") remote[key] = player;
        } catch {}
      }
    },
    () => {
      leave();
      notify("Oda izni yok");
    },
  );
}
async function leave() {
  if (watch) watch.off();
  room?.off();
  let prev = owned || selfRef;
  owned = null;
  room = selfRef = watch = null;
  connected = false;
  remote = {};
  code = "";
  if (prev) await prev.remove().catch(() => {});
}
function packet() {
  return JSON.stringify({
    x: +P.x.toFixed(2),
    z: +P.z.toFixed(2),
    a: +P.a.toFixed(3),
    v: car ? car.type : -1,
    n: nick,
    time: Date.now(),
  });
}
function send(t) {
  if (connected && selfRef && t - lastSend > 0.14) {
    lastSend = t;
    selfRef.set(packet()).catch(() => {
      leave();
      notify("Bağlantı kesildi");
    });
  }
}

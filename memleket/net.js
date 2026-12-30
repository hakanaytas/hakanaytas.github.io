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
async function connect(id) {
  if (!/^[A-Z0-9]{5,12}$/.test(id)) throw Error("5–12 harf veya rakam gir.");
  await leave();
  const auth = firebase.auth();
  await auth.setPersistence("none");
  uid = (auth.currentUser || (await auth.signInAnonymously()).user).uid;
  let db = firebase.database();
  room = db.ref("rooms/MEMLEKET_" + id + "/p");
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
      remote = s.val() || {};
      delete remote[uid];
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
  let prev = selfRef;
  room = selfRef = watch = null;
  connected = false;
  remote = {};
  code = "";
  if (prev) await prev.remove().catch(() => {});
}
function packet() {
  return {
    x: P.x,
    z: P.z,
    a: P.a,
    v: car ? car.type : -1,
    n: nick,
    time: firebase.database.ServerValue.TIMESTAMP,
  };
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

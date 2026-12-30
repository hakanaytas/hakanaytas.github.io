const fresh = {
  x: 2.5,
  z: 12.5,
  a: 0,
  hp: 100,
  cash: 1200,
  rep: 0,
  step: 0,
  ammo: 40,
  med: 2,
  food: 1,
  mayor: false,
  job: -1,
  work: 0,
};
let P = { ...fresh },
  nick = "Yolcu",
  car = null,
  hero,
  bro,
  playing = false,
  keys = {},
  joy = [0, 0],
  look = 0,
  pitch = 0,
  v = 0,
  steer = 0,
  slide = 0,
  time = 0,
  aim = 0,
  wait = 0,
  toast = 0,
  heat = 0,
  siren = false,
  quality = 1,
  goal = null,
  foes = [],
  friends3 = {},
  mode = "",
  light,
  smoke = 0;
const names = ["Tofaş Şahin", "Polis otomobili", "Zırhlı polis aracı", "Taksi"],
  story = [
    "Kahveciyle konuş",
    "Tahliye evrakını al",
    "Batman • Kardeşini karşıla",
    "İstanbul • Rıhtımı koru",
    "Belediyede aday ol",
    "Başkan • Mahallene hizmet et",
  ],
  missions = [0, 3, 10, 16, 14, 14];
try {
  Object.assign(P, JSON.parse(localStorage.memleket1 || "{}"));
  if (P.step) $("start").textContent = "Devam et　 →";
} catch {}
function save() {
  try {
    localStorage.memleket1 = JSON.stringify(P);
  } catch {}
}
function dist(a, b = P) {
  return hypot(a.x - b.x, a.z - b.z);
}
function nearest(arr, fn = (a) => a) {
  return arr.reduce((a, b) => (!a || dist(fn(b)) < dist(fn(a)) ? b : a), null);
}
function city() {
  return clamp(Math.round(P.x / 900), 0, 2);
}
function objective() {
  return goal || points[P.job] || points[missions[P.step]];
}
function notify(s) {
  $("toast").textContent = s;
  toast = 2.6;
}
function modal(h, body) {
  mode = h;
  keys = {};
  joy = [0, 0];
  $("pad").firstElementChild.style.transform = "";
  $("shade").hidden = false;
  $("head").textContent = h;
  $("content").innerHTML = body;
  if (engine) engine.gain.value = 0;
}
function closeUI() {
  mode = "";
  $("shade").hidden = true;
  save();
}
function btn(s, cmd, g = "") {
  return '<button class="' + g + '" onclick="' + cmd + '">' + s + "</button>";
}
function help() {
  modal(
    "REHBER",
    "<h2>Sur’dan Boğaz’a</h2><p>Soldaki kolu sürükle. Sağda boş bir alanda parmağınla kamerayı çevir. Sarı halkaya yürüyüp mekâna gir. Araçta kolu sağa sola çevir, gaz ve freni basılı tut. Fren durunca geri gider.</p><p>Bilgisayar • WASD veya oklar ile hareket et. Fareyi sürükleyerek bak. E bin, in veya konuş. Shift koş, boşluk ateş veya el freni, R radyo veya çanta, F siren, M harita, Esc menü.</p><p>Haritada hedef seçebilir veya şehirler arası otobüse binebilirsin. Doğuya giden ana cadde üç şehri bağlar. İlerleme bu cihazda kaydedilir.</p>" +
      btn("Anladım", "closeUI()", "gold"),
  );
}
function pause() {
  modal(
    "MENÜ",
    "<h2>" +
      cities[city()] +
      " • " +
      P.cash +
      " ₺</h2>" +
      btn("Devam et", "closeUI();full()", "gold") +
      btn("Rehber", "help()") +
      btn("Arkadaşlar", "friends()") +
      btn("Ses " + (muted ? "aç" : "kapat"), "mute();pause()") +
      btn(
        "Grafik • " + (quality === 1 ? "Dengeli" : "Hafif"),
        "quality=quality===1?.7:1;resize();pause()",
      ) +
      btn("Yola dön", "rescue()") +
      btn("Kaydet ve çık", "save();location.reload()") +
      btn("Yeni oyun", "resetAsk()"),
  );
}
function resetAsk() {
  modal(
    "YENİ OYUN",
    "<h2>Bu cihazdaki kaydı silip baştan başla?</h2>" +
      btn("Vazgeç", "pause()") +
      btn(
        "Baştan başla",
        "localStorage.removeItem(&quot;memleket1&quot;);location.reload()",
      ),
  );
}
function friends() {
  modal(
    "ÇEVRİM İÇİ",
    "<h2>" +
      (code ? "Oda • " + code : "Arkadaşlarla serbest gezi") +
      "</h2><p>Aynı kodu girenler birbirini ve araçlarını görür. Görevler, trafik ve envanter kişiseldir. Takma ad ve oyun konumu Firebase üzerinden paylaşılır.</p>" +
      (code
        ? btn("Bağlantıyı kopyala", "invite()") +
          btn("Odadan ayrıl", "leave();closeUI()")
        : '<input id="nick" maxlength="14" placeholder="Takma ad"><input id="room" maxlength="6" placeholder="6 haneli kod"><p id="status"></p>' +
          btn("Oda oluştur", "join(true)", "gold") +
          btn("Koda katıl", "join(false)")),
  );
  if ($("room"))
    $("room").value = location.hash
      .slice(1)
      .replace(/[^0-9A-Z]/g, "")
      .slice(0, 12);
}
async function invite() {
  let link = location.href.split("#")[0] + "#" + code;
  try {
    await navigator.clipboard.writeText(link);
    closeUI();
    notify("Davet bağlantısı kopyalandı");
  } catch {
    modal("DAVET", '<input style="width:100%" readonly value="' + link + '">');
  }
}
let joining = false;
async function join(create) {
  if (joining) return;
  full();
  joining = true;
  let el = $("status"),
    id = create
      ? Array.from(
          crypto.getRandomValues(new Uint8Array(6)),
          (v) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[v % 32],
        ).join("")
      : $("room").value.trim().toUpperCase();
  nick = $("nick").value.trim() || "Yolcu";
  el.textContent = "Bağlanıyor…";
  let a = setTimeout(
    () =>
      (el.textContent =
        "Bağlantı bekleniyor. Menüyü kapatıp tek başına oynayabilirsin."),
    9000,
  );
  try {
    await connect(id, create);
    if (!create && !car && P.x === 2.5 && P.z === 12.5) P.x = 0;
    if (mode === "ÇEVRİM İÇİ") {
      closeUI();
      if (!playing) start();
      notify("Oda • " + code);
    }
  } catch (e) {
    el.textContent = "Bağlanamadı • " + (e.code || e.message);
    leave();
  } finally {
    clearTimeout(a);
    joining = false;
  }
}
function pay(n) {
  if (P.cash < n) {
    notify("Yeterli para yok");
    return false;
  }
  P.cash -= n;
  return true;
}
function earn(n, r) {
  P.cash += n;
  P.rep += r;
  notify("+" + n + " ₺　 •　 +" + r + " itibar");
  save();
}
function bag() {
  modal(
    "ENVANTER",
    "<h2>" +
      P.cash +
      " ₺　 •　 " +
      P.rep +
      " itibar</h2><p>Tabanca • " +
      P.ammo +
      " mermi　 /　 " +
      P.work +
      " tamamlanan iş" +
      (P.step === 2 ? "<br>Tahliye evrakı hazır" : "") +
      (P.mayor ? "<br>Belediye başkanı kimliği" : "") +
      "</p>" +
      btn("İlk yardım × " + P.med, "heal(0)") +
      btn("Dürüm × " + P.food, "heal(1)") +
      "<p>" +
      story[P.step] +
      "</p>" +
      btn("Göreve yönel", "goal=null;closeUI()") +
      (P.job >= 0 ? btn("İşi iptal et", "P.job=-1;closeUI()") : ""),
  );
}
function heal(i) {
  let k = i ? "food" : "med";
  if (P[k] && P.hp < 100) {
    P[k]--;
    P.hp = min(100, P.hp + (i ? 23 : 60));
    closeUI();
  } else notify("Can dolu veya eşya yok");
}
function buy(k, n, a) {
  if (pay(n)) {
    P[k] += a;
    closeUI();
    notify("Çantana eklendi");
  } else modal("MARKET", "Yeterli para yok. İş merkezine uğra.");
}
function interact() {
  if (mode || !playing) return;
  if (car) {
    if (abs(v) > 2) return notify("Önce aracı durdur");
    for (let i of [-1, 1, 2, -2]) {
      let x = P.x + i * 2.1 * cos(P.a),
        z = P.z - i * 2.1 * sin(P.a);
      if (!blocked(x, z, 0.35)) {
        P.x = x;
        P.z = z;
        car = null;
        v = slide = 0;
        siren = false;
        $("radio").pause();
        return;
      }
    }
    return notify("İnmek için boş alan bul");
  }
  let spot = nearest(points),
    auto = nearest(cars, (c) => c.o.position);
  if (dist(spot) < 5 && dist(spot) < dist(auto.o.position)) return enter(spot);
  if (dist(auto.o.position) < 7) {
    car = auto;
    P.x = car.o.position.x;
    P.z = car.o.position.z;
    P.a = car.o.rotation.y;
    look = 0;
    notify(names[car.type]);
    beep(110, 0.25);
    return;
  }
  if (dist(spot) < 5) return enter(spot);
  notify("Araca veya sarı halkaya yaklaş");
}
function advance() {
  P.step++;
  goal = null;
  closeUI();
  earn(450, 10);
}
function enter(s) {
  if (goal === s) goal = null;
  if (points[P.job] === s) {
    P.job = -1;
    P.work++;
    earn(620, 12);
    return;
  }
  let text = "",
    ix = points.indexOf(s);
  if (ix === missions[P.step] && P.step < 3)
    text =
      "<p>" +
      [
        "Hasan Usta • Kardeşin için tahliye kararı çıktı. Belediyedeki adli yardım masasına uğra.",
        "Evrak hazır. Kardeşin Batman’daki cezaevi çıkışında seni bekliyor.",
        "Abi! Sonunda çıktım. İstanbul’da rıhtımdaki dükkânı tehdit ediyorlar. Birlikte gidelim.",
      ][P.step] +
      "</p>" +
      btn(
        ["Haberi al", "Evrakı al", "Kardeşini yanına al"][P.step],
        "advance()",
        "gold",
      );
  switch (s.name) {
    case "Kahvehane":
      text +=
        btn("Çay • 15 ₺", "tea()") +
        btn("Nargile • 90 ₺", "hookah()") +
        btn("Hızlı okey", "okey()");
      break;
    case "Garaj":
      text +=
        "<p>Ücretsiz araç çağır</p>" +
        names.map((n, i) => btn(n, "callCar(" + i + ")")).join("");
      break;
    case "Market":
      text +=
        btn("Dürüm • 45 ₺", "buy('food',45,1)") +
        btn("İlk yardım • 140 ₺", "buy('med',140,1)") +
        btn("30 mermi • 110 ₺", "buy('ammo',110,30)");
      break;
    case "İş merkezi":
      text +=
        P.job >= 0
          ? "Teslimat sürüyor. Haritayı kontrol et."
          : "<p>İş başına 620 ₺ ve 12 itibar.</p>" +
            ["Kurye • Market", "Taksi • Kahvehane", "Evrak • Belediye"]
              .map((n, i) => btn(n, "job(" + [4, 0, 3][i] + ")"))
              .join("");
      break;
    case "Belediye":
      text +=
        "<p>Yerel seçim • " +
        P.rep +
        " itibar, " +
        P.work +
        " iş</p>" +
        (P.mayor
          ? btn("Sosyal yardım • 300 ₺", "service()")
          : P.step === 4 && P.rep >= 60 && P.work >= 2
            ? btn("Aday ol ve sandığı aç", "vote()", "gold")
            : "Rıhtım görevini bitir, en az 2 iş yap ve 60 itibar kazan.");
      break;
    case "Rıhtım":
      text +=
        P.step === 3 ? btn("Mahalleliyi koru", "fight()") : "Rıhtım sakin.";
      break;
    case "Cezaevi":
      if (!text) text = "Tahliye masası • Bekleyen evrak yok.";
  }
  modal(
    cities[s.t].toLocaleUpperCase("tr"),
    "<h2>" + s.name + "　 /　 " + P.cash + " ₺</h2>" + text,
  );
}
function job(i) {
  P.job = points.indexOf(
    points.find((s) => s.t === city() && s.name === points[i].name),
  );
  goal = null;
  closeUI();
  notify("Sarı hedefe teslim et");
}
function tea() {
  closeUI();
  if (pay(15)) P.hp = min(100, P.hp + 8);
}
function hookah() {
  closeUI();
  if (pay(90)) {
    smoke = 9;
    notify("Kahvehane • Nargile molası");
  }
}
function service() {
  closeUI();
  if (pay(300)) earn(0, 5);
}
function vote() {
  let pct = min(85, 33 + Math.floor(P.rep * 0.35));
  if (pct > 50) {
    P.mayor = true;
    P.step = 5;
    earn(1800, 15);
  }
  modal(
    "SEÇİM SONUCU",
    "<h2>%" +
      pct +
      " oy • " +
      (P.mayor ? "Başkan seçildin" : "Tekrar dene") +
      "</h2><p>Rakip %" +
      (100 - pct) +
      " • Oy desteğin yaptığın işlere ve itibarına bağlı.</p>",
  );
}
function callCar(i) {
  for (let a of cars)
    if (hypot(a.o.position.x - city() * 900 - 4, a.o.position.z - 43) < 3) {
      a.o.position.z = 24 + 4 * a.type;
    }
  let c =
    cars.find(
      (a) => a.type === i && abs(a.o.position.x - city() * 900) < 250,
    ) || cars.find((a) => a.type === i);
  c.o.position.set(city() * 900 + 4, 0.04, 43);
  c.o.rotation.y = 0;
  closeUI();
  P.x = c.o.position.x;
  P.z = 43;
  interact();
}
let tiles, picks, sets;
function okey() {
  tiles = [];
  sets = 0;
  for (let k = 0; k < 3; k++) {
    let start = 1 + Math.floor(Math.random() * 11);
    for (let j = 0; j < 3; j++) tiles.push([k, start + j]);
  }
  tiles.sort(() => Math.random() - 0.5);
  table("");
}
function table(msg) {
  picks = [];
  modal(
    "KAHVEHANE • MİNİ OKEY",
    "<h2>Üç per yap　" +
      sets +
      "/3</h2><p>Aynı renkte art arda üç sayı seç. " +
      msg +
      "</p>" +
      tiles
        .map(
          ([k, n], i) =>
            '<button class="tile" style="color:' +
            ["#ad271c", "#164d92", "#107049"][k] +
            '" onclick="pick(this,' +
            i +
            ')">' +
            n +
            "</button>",
        )
        .join("") +
      "<p>Masayı bitirince 3 itibar kazanırsın.</p>",
  );
}
function pick(o, i) {
  if (picks.includes(i)) return;
  picks.push(i);
  o.classList.add("pick");
  if (picks.length !== 3) return;
  let [a, b, c] = picks.map((j) => tiles[j]).sort((a, b) => a[1] - b[1]);
  if (a[0] !== b[0] || b[0] !== c[0] || a[1] + 1 !== b[1] || b[1] + 1 !== c[1])
    return table("Bu per olmadı.");
  tiles = tiles.filter((_, j) => !picks.includes(j));
  if (++sets === 3) {
    closeUI();
    earn(0, 3);
  } else table("");
}
function atlas() {
  modal(
    "HARİTA",
    "<h2>" +
      cities[city()] +
      " • " +
      (objective()?.name || "") +
      '</h2><canvas id="map" width="560" height="273"></canvas><div>' +
      points
        .map((a, i) =>
          a.t === city() ? btn(a.name, "goal=points[" + i + "];closeUI()") : "",
        )
        .join("") +
      "</div><p>Otobüs • Ücretsiz şehirler arası yolculuk</p>" +
      cities.map((s, i) => btn(s, "bus(" + i + ")")).join("") +
      btn("Göreve dön", "goal=null;closeUI()", "gold"),
  );
  drawMap(true);
}
function rescue() {
  bus(city());
}
function bus(i) {
  if (car) {
    car = null;
    siren = false;
    $("radio").pause();
  }
  v = slide = look = 0;
  P.x = i * 900 + 2;
  P.z = 12;
  P.a = 0;
  clearFoes();
  closeUI();
}
function drawMap(big = false) {
  let cv = $(big ? "map" : "mini"),
    ctx = cv.getContext("2d"),
    W = cv.width,
    H = cv.height,
    S = big ? 0.7 : 1.36,
    X = big ? city() * 900 : P.x,
    Z = big ? 0 : P.z,
    x = (a) => W / 2 + S * (a - X),
    z = (a) => H / 2 + S * (a - Z);
  ctx.fillStyle = "#233839";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#759091";
  ctx.fillRect(0, z(-6), W, 12 * S);
  for (let j = 0; j < 3; j++)
    for (let k = -3; k <= 3; k++) {
      ctx.fillRect(x(j * 900 + k * 60 - 6), z(-205), 12 * S, 410 * S);
      ctx.fillRect(x(j * 900 - 205), z(k * 60 - 6), 410 * S, 12 * S);
    }
  function dot(a, c, r) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x(a.x), z(a.z), r, 0, pi * 2);
    ctx.fill();
  }
  for (let a of points) {
    dot(a, "#ffefd0", 4);
    if (big && a.t === city()) {
      ctx.fillStyle = "white";
      ctx.font = "bold 12px Arial";
      ctx.fillText(a.name, x(a.x) + (a.x < city() * 900 ? -81 : 6), z(a.z) + 3);
    }
  }
  for (let a of cars) dot(a.o.position, "#91d7ff", 3);
  for (let a of foes) dot(a.o.position, "#f54734", 6);
  for (let a of Object.values(remote)) dot(a, "#bb8bff", 6);
  let a = objective();
  if (a) {
    let dx = x(a.x) - W / 2,
      dz = z(a.z) - H / 2,
      m = min(1, (H / 2 - 12) / (hypot(dx, dz) || 1));
    ctx.fillStyle = "#ffb833";
    ctx.beginPath();
    ctx.arc(W / 2 + dx * m, H / 2 + dz * m, 9, 0, pi * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(x(P.x), z(P.z));
  ctx.rotate(-P.a);
  ctx.fillStyle = "#58ffce";
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(8, 9);
  ctx.lineTo(0, 6);
  ctx.lineTo(-8, 9);
  ctx.fill();
  ctx.restore();
}
let ac,
  engine,
  osc,
  muted = false;
function sound() {
  if (!ac) {
    ac = new AudioContext();
    osc = ac.createOscillator();
    osc.type = "sawtooth";
    engine = ac.createGain();
    engine.gain.value = 0;
    osc.connect(engine).connect(ac.destination);
    osc.start();
  }
  ac.resume();
  $("street").volume = 0.38;
  $("radio").volume = 0.52;
  $("street")
    .play()
    .catch(() => {});
}
function mute() {
  muted = !muted;
  $("street").muted = $("radio").muted = muted;
  if (muted) ac.suspend();
  else ac.resume();
}
function beep(h, d = 0.14, type = "triangle") {
  if (!ac || muted) return;
  let a = ac.createOscillator(),
    g = ac.createGain();
  a.type = type;
  a.frequency.value = h;
  a.frequency.exponentialRampToValueAtTime(h * 0.45, ac.currentTime + d);
  g.gain.setValueAtTime(0.16, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  a.connect(g).connect(ac.destination);
  a.start();
  a.stop(ac.currentTime + d);
}
function extra() {
  if (!car) return bag();
  let el = $("radio");
  if (el.paused) {
    el.play().catch(() => notify("Radyoyu yeniden aç"));
    notify("Radyo 21 • Sur Akşamı");
  } else el.pause();
}
function horn() {
  if (car?.type === 1 || car?.type === 2) {
    siren = !siren;
    notify(siren ? "Siren açık" : "Siren kapalı");
  } else if (car) beep(430, 0.46, "square");
  else heal(0);
}
function clearFoes() {
  foes.forEach((a) => scene.remove(a.o));
  foes = [];
}
function fight() {
  closeUI();
  clearFoes();
  P.ammo = max(P.ammo, 24);
  for (let i = 0; i < 4; i++) {
    let o = human(0xad3525);
    o.position.set(1736 + i * 2, 0.06, 172 + i * 3);
    scene.add(o);
    foes.push({ o, hp: 3, delay: 1 + i * 0.5 });
  }
  P.a = pi;
  notify("Kırmızı ceketli saldırganlar • Ateşe basılı tut");
}
function trace(a, b, color) {
  let m = new T.MeshBasicMaterial({ color }),
    o = rod(scene, m, a.x, 1.33, a.z, b.x, 1.15, b.z, 0.027);
  beams.push({ o, end: time + 0.09 });
}
function shoot() {
  if (wait > 0 || car) return;
  if (P.ammo <= 0) return notify("Mermi bitti • Market");
  P.ammo--;
  aim = 0.55;
  wait = 0.24;
  beep(169, 0.23, "sawtooth");
  let a = nearest(foes, (f) => f.o.position);
  if (a && dist(a.o.position) < 58 && visible(P, a.o.position)) {
    let q = a.o.position;
    P.a = Math.atan2(P.x - q.x, P.z - q.z);
    trace(P, q, 0xffce65);
    if (--a.hp <= 0) {
      scene.remove(a.o);
      foes.splice(foes.indexOf(a), 1);
      if (!foes.length) {
        advance();
        notify("Rıhtım güvende • Sırada seçim var");
      }
    }
  } else {
    trace(P, { x: P.x - 36 * sin(P.a), z: P.z - 36 * cos(P.a) }, 0xffdd76);
    heat = 7;
  }
}
function visible(a, b) {
  let n = dist(a, b);
  for (let i = 1; i < n; i++)
    if (blocked(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, 0))
      return false;
  return true;
}
function hit(n) {
  P.hp -= n;
  if (P.hp <= 0) {
    P.hp = 100;
    P.cash = max(0, P.cash - 120);
    rescue();
    notify("Hastaneden çıktın • 120 ₺");
  }
}
function move(dt) {
  let k = keys,
    u = clamp(
      (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - joy[1],
      -1,
      1,
    ),
    s = clamp(
      (k.KeyD || k.ArrowRight ? 1 : 0) -
        (k.KeyA || k.ArrowLeft ? 1 : 0) +
        joy[0],
      -1,
      1,
    ),
    dx,
    dz;
  if (car) {
    let heavy = car.type === 2,
      brake = k.Space,
      gas = k.ShiftLeft ? 1 : k.Back ? -1 : u;
    if (gas) v += gas * (v * gas < 0 ? 19 : heavy ? 6 : 10) * dt;
    else v = Math.sign(v) * max(0, abs(v) - dt * 2.1);
    v *= Math.exp(-dt * (brake ? 1.85 : 0.036 + abs(v) * 0.004));
    v = clamp(v, -10, heavy ? 28 : 42);
    steer += (s - steer) * min(1, dt * 7);
    P.a -=
      (steer * clamp(v * 0.25, -1, 1) * (heavy ? 1.32 : 1.86) * dt) /
      (1 + abs(v) * 0.027);
    slide +=
      (-steer * v * (brake ? 0.44 : 0.074) - slide) *
      min(1, dt * (brake ? 2 : 7));
    dx = (-sin(P.a) * v + cos(P.a) * slide) * dt;
    dz = (-cos(P.a) * v - sin(P.a) * slide) * dt;
    if (!drag) look *= Math.exp(-dt * 3.5);
    let a = P.x + dx,
      b = P.z + dz,
      crash =
        [-1.3, 0, 1.3].some((d) =>
          blocked(a + d * sin(P.a), b + d * cos(P.a), 1),
        ) ||
        cars.some(
          (c) =>
            c !== car && hypot(c.o.position.x - a, c.o.position.z - b) < 2.45,
        ) ||
        traffic.some(
          (c) =>
            c.o.visible && hypot(c.o.position.x - a, c.o.position.z - b) < 2.45,
        );
    if (crash) {
      if (abs(v) > 5) {
        beep(87, 0.3);
        hit(Math.round(abs(v) * 0.45));
      }
      v *= -0.25;
      slide = 0;
    } else {
      P.x = a;
      P.z = b;
    }
    if (!car) return;
    let o = car.o;
    o.position.set(P.x, 0.04, P.z);
    o.rotation.set(0, P.a, steer * v * 0.0018, "YXZ");
    for (let m of o.children)
      if (m.name === "wheel") {
        m.rotation.x -= (v * dt) / 0.35;
        m.rotation.y = m.position.z < 0 ? -steer * 0.33 : 0;
      } else if (m.name === "blue" || m.name === "red")
        m.visible = !siren || sin(time * 21) * (m.name === "red" ? 1 : -1) > 0;
    if (siren && Math.floor(time * 3) !== Math.floor((time - dt) * 3))
      beep(sin(time * 9) > 0 ? 1250 : 850, 0.32, "square");
  } else {
    P.a -= s * dt * 2.46;
    let speed = u * (k.ShiftLeft ? 7.6 : 4.3);
    dx = -sin(P.a) * speed * dt;
    dz = -cos(P.a) * speed * dt;
    if (!blocked(P.x + dx, P.z, 0.34)) P.x += dx;
    if (!blocked(P.x, P.z + dz, 0.34)) P.z += dz;
    if (k.Space) shoot();
    hero.position.set(P.x, 0.09, P.z);
    hero.rotation.y = P.a;
    pose(hero, u * sin(time * (k.ShiftLeft ? 15 : 10)) * 0.66, aim > 0);
  }
  hero.visible = !car;
  bro.visible = !car && P.step === 3;
  if (bro.visible) {
    if (dist(bro.position) > 9) bro.position.set(P.x + 1.6, 0.1, P.z + 1.8);
    let a = bro.position,
      d = dist(a);
    bro.rotation.y = Math.atan2(a.x - P.x, a.z - P.z);
    if (d > 2) {
      a.x += (P.x - a.x) * dt * 3;
      a.z += (P.z - a.z) * dt * 3;
    }
    pose(bro, d > 2 ? sin(time * 10) * 0.54 : 0, false);
  }
  if (!engine) return;
  engine.gain.value = car ? 0.024 : 0;
  osc.frequency.value = 42 + abs(v) * 3 + (abs(v) % 8) * 5;
}
function sim(dt) {
  for (let [i, p] of towns.entries()) p.visible = abs(i * 900 - P.x) < 445;
  for (let a of people) {
    let o = a.o;
    a.z += dt * a.dir * (heat > 0 ? 4 : 1.19);
    if (abs(a.z) > 181) a.dir = -Math.sign(a.z);
    o.visible = hypot(P.x - a.x, P.z - a.z) < 66;
    if (o.visible) {
      o.position.set(a.x, 0.12, a.z);
      o.rotation.y = a.dir > 0 ? pi : 0;
      pose(o, sin(time * 7 + a.j) * 0.49, false);
    }
  }
  for (let a of traffic) {
    let j = a.j,
      d = j % 2 ? 1 : -1,
      n = (((time * (8 + j * 0.5) + j * 81) % 384) - 192) * d;
    let x = a.X + (j < 4 ? n : (j - 5) * 60 - 2.4 * d),
      z = j < 4 ? (j - 2) * 60 + 2.4 * d : n;
    a.o.visible = hypot(P.x - x, P.z - z) < 112;
    a.o.position.set(x, 0.04, z);
    a.o.rotation.y = j < 4 ? (-pi / 2) * d : d === 1 ? pi : 0;
  }
  for (let f of foes) {
    let a = f.o.position,
      d = dist(a);
    f.o.rotation.y = Math.atan2(a.x - P.x, a.z - P.z);
    pose(f.o, d > 11 ? 0.42 * sin(time * 9) : 0, true);
    if (d > 11 && d < 55) {
      a.x += ((P.x - a.x) * dt * 1.8) / d;
      a.z += ((P.z - a.z) * dt * 1.8) / d;
    }
    if ((f.delay -= dt) < 0 && d < 45 && visible(a, P)) {
      f.delay = 1.6 + Math.random();
      trace(a, P, 0xff5042);
      beep(96);
      hit(car ? 1 : 5);
    }
  }
  beams = beams.filter((a) => {
    if (a.end > time) return true;
    scene.remove(a.o);
    a.o.material.dispose();
    return false;
  });
  for (let id in friends3)
    if (!remote[id] || remote[id].v !== friends3[id].v) {
      scene.remove(friends3[id].o);
      delete friends3[id];
    }
  for (let [id, f] of Object.entries(remote).slice(0, 16)) {
    if (
      ![f.x, f.z, f.a, f.v].every(Number.isFinite) ||
      ![-1, 0, 1, 2, 3].includes(f.v)
    )
      continue;
    if (!friends3[id]) {
      let o = f.v < 0 ? human(0x4f479d) : vehicle(f.v);
      scene.add(o);
      o.position.set(f.x, 0.06, f.z);
      let label = sign(
        o,
        String(f.n).slice(0, 14),
        0,
        3.1,
        0,
        3,
        0.58,
        "#49398a",
      );
      friends3[id] = { o, v: f.v, label };
    }
    let { o, label } = friends3[id];
    o.position.lerp(new T.Vector3(f.x, 0.06, f.z), min(1, dt * 10));
    o.rotation.y = f.a;
    label.rotation.y = P.a + look - f.a;
    if (f.v < 0)
      pose(o, dist(f, o.position) > 0.1 ? sin(time * 10) * 0.6 : 0, false);
  }
  send(time);
}
let drag = null,
  joyID = null,
  last = 0,
  marker,
  pipe,
  puffs = [];
function render() {
  let h = car ? 1.25 : 1.22,
    D = car ? 8.1 + abs(v) * 0.055 : 4.2,
    A = P.a + look;
  for (let i = 0.6; i < D; i += 0.35)
    if (blocked(P.x + sin(A) * i, P.z + cos(A) * i, 0.16)) {
      D = max(0.6, i - 0.3);
      break;
    }
  cam.position.set(
    P.x + sin(A) * D,
    h + D * ((car ? 0.38 : 0.29) + pitch),
    P.z + cos(A) * D,
  );
  cam.lookAt(P.x - sin(A) * 2, h + 0.18, P.z - cos(A) * 2);
  scene.getObjectByName("sky").position.copy(cam.position);
  let a = objective();
  marker.position.set(a.x, 4.9 + 0.24 * sin(time * 3), a.z);
  marker.rotation.y = time;
  pipe.visible = smoke > 0;
  if (pipe.visible) {
    pipe.position.set(P.x + cos(A) * 0.62, 0.12, P.z - sin(A) * 0.62);
    puffs.forEach((m, i) => {
      let n = (time * 0.6 + i / 9) % 1;
      m.position.set(sin(i + n * 5) * 0.21, 1 + n * 1.45, 0);
      m.scale.setScalar(0.06 + n * 0.25);
      m.material.opacity = 0.44 * (1 - n);
    });
  }
  renderer.shadowMap.enabled = quality === 1;
  let sx = Math.round(P.x / 4) * 4,
    sz = Math.round(P.z / 4) * 4;
  light.position.set(sx - 56, 62, sz - 32);
  light.target.position.set(sx, 0, sz);
  renderer.render(scene, cam);
}
function hud() {
  let a = objective(),
    d = dist(a),
    b = nearest(points),
    c = nearest(cars, (a) => a.o.position),
    near = dist(b) < 5 && dist(b) < dist(c.o.position);
  $("city").textContent =
    abs(P.x - city() * 900) > 215
      ? "ŞEHİRLER ARASI"
      : cities[city()].toLocaleUpperCase("tr");
  $("info").textContent = P.cash + " ₺　★ " + P.rep + (code ? "　" + code : "");
  $("life").style.width = P.hp + "%";
  $("target").textContent =
    (goal ? a.name : P.job >= 0 ? "Teslim et • " + a.name : story[P.step]) +
    "　" +
    Math.round(d) +
    " m";
  let angle = Math.atan2(P.x - a.x, P.z - a.z) - P.a - look;
  $("tag").textContent = foes.length
    ? "Rakip • " + foes.length
    : d < 5
      ? "↓ " + a.name
      : abs(sin(angle)) < 0.28 && cos(angle) < 0
        ? "↶ Arkanda"
        : sin(angle) > 0.25
          ? "← " + a.name
          : sin(angle) < -0.25
            ? a.name + " →"
            : "↑ " + a.name;
  $("speed").textContent = car
    ? Math.round(abs(v) * 3.6) + " km/sa　" + names[car.type]
    : aim > 0
      ? "Mermi • " + P.ammo
      : code
        ? connected
          ? "Odada " + (1 + Object.keys(remote).length) + " kişi"
          : "Yeniden bağlanıyor"
        : "";
  $("use").textContent = car
    ? "İn"
    : near
      ? b.name
      : dist(c.o.position) < 7
        ? "Bin"
        : "Etkileşim";
  $("extra").textContent = car ? "Radyo" : "İlk yardım";
  $("fire").textContent = car ? "Fren / Geri" : "Ateş";
  $("run").textContent = car ? "Gaz" : "Koş";
  $("horn").hidden = !car;
  $("horn").textContent =
    car?.type === 1 || car?.type === 2 ? "Siren" : "Korna";
  drawMap();
}
function frame(now) {
  requestAnimationFrame(frame);
  let dt = min(0.09, (now - last) / 1000 || 0.016);
  last = now;
  if (mode || !playing) return;
  let then = time;
  time += dt;
  aim -= dt;
  wait -= dt;
  heat -= dt;
  smoke -= dt;
  if ((toast -= dt) <= 0) $("toast").textContent = "";
  let steps = Math.ceil(dt / 0.022);
  for (let i = 0; i < steps; i++) move(dt / steps);
  sim(dt);
  if (Math.floor(time * 8) !== Math.floor(then * 8) || then === 0) hud();
  if (Math.floor(time / 5) !== Math.floor(then / 5)) save();
  render();
}
function resize() {
  if (!renderer) return;
  renderer.setPixelRatio(
    min(devicePixelRatio, 1.45, 1280 / innerWidth) * quality,
  );
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
async function full() {
  try {
    if (!document.fullscreenElement)
      await document.documentElement.requestFullscreen();
  } catch {}
  try {
    await screen.orientation.lock("landscape");
  } catch {}
}
function start() {
  if (playing) return;
  full();
  try {
    sound();
  } catch {}
  try {
    renderer = new T.WebGLRenderer({
      antialias: innerWidth > 950,
      powerPreference: "high-performance",
    });
  } catch {
    return modal(
      "GRAFİK",
      "WebGL başlatılamadı. Donanım hızlandırması destekleyen bir tarayıcı gerekiyor.",
    );
  }
  renderer.shadowMap.type = T.PCFShadowMap;
  document.body.prepend(renderer.domElement);
  resize();
  world();
  hero = human();
  bro = human(0x8f573b);
  scene.add(hero, bro);
  marker = mesh(
    scene,
    new T.ConeGeometry(0.48, 1.03, 5),
    new T.MeshBasicMaterial({ color: 0xffb020 }),
    0,
    0,
    0,
  );
  marker.rotation.x = pi;
  pipe = group();
  oval(pipe, 0x147e86, 0, 0.18, 0, 0.17, 0.21, 0.17);
  cyl(pipe, chrome, 0, 0.54, 0, 0.042, 0.66);
  cyl(pipe, 0xad7037, 0, 0.88, 0, 0.14, 0.11);
  rod(pipe, black, 0, 0.47, 0, -0.5, 1.47, 0, 0.022);
  for (let i = 0; i < 9; i++)
    puffs.push(
      oval(
        pipe,
        new T.MeshBasicMaterial({
          color: white,
          transparent: true,
          depthWrite: false,
        }),
        0,
        1,
        0,
        0.1,
        0.1,
        0.1,
      ),
    );
  $("home").hidden = true;
  $("hud").hidden = false;
  playing = true;
  renderer.domElement.onpointerdown = (e) => {
    drag = [e.pointerId, e.clientX, e.clientY];
    e.target.setPointerCapture(e.pointerId);
  };
  renderer.domElement.onpointermove = (e) => {
    if (!drag || drag[0] !== e.pointerId) return;
    let a = (e.clientX - drag[1]) * 0.007;
    if (car) look -= a;
    else P.a -= a;
    pitch = clamp(pitch + (e.clientY - drag[2]) * 0.003, -0.13, 0.66);
    drag = [e.pointerId, e.clientX, e.clientY];
  };
  notify(P.step ? "Tekrar hoş geldin" : "Hasan Usta soldaki kahvehanede");
  requestAnimationFrame(frame);
}
$("start").onclick = start;
$("use").onclick = interact;
$("extra").onclick = () => (car ? extra() : horn());
$("horn").onclick = horn;
function stick(e) {
  let r = $("pad").getBoundingClientRect(),
    x = (e.clientX - r.left - r.width / 2) / (0.36 * r.width),
    y = (e.clientY - r.top - r.height / 2) / (0.36 * r.height),
    m = max(1, hypot(x, y));
  joy = [x / m, y / m].map((n) => (abs(n) < 0.14 ? 0 : n));
  $("pad").firstElementChild.style.transform =
    "translate(" +
    joy[0] * 0.31 * r.width +
    "px," +
    joy[1] * 0.31 * r.width +
    "px)";
}
$("pad").onpointerdown = (e) => {
  joyID = e.pointerId;
  $("pad").setPointerCapture(joyID);
  stick(e);
};
$("pad").onpointermove = (e) => {
  if (e.pointerId === joyID) stick(e);
};
for (let id of ["fire", "run"]) {
  let o = $(id);
  o.onpointerdown = (e) => {
    o.setPointerCapture(e.pointerId);
    o.k = id === "run" ? "ShiftLeft" : car ? "Back" : "Space";
    keys[o.k] = true;
    if (o.k === "Space") shoot();
  };
  o.onlostpointercapture = () => (keys[o.k] = false);
}
onpointercancel = onpointerup = (e) => {
  if (e.pointerId === joyID) {
    joyID = null;
    joy = [0, 0];
    $("pad").firstElementChild.style.transform = "";
  }
  if (drag?.[0] === e.pointerId) drag = null;
};
onkeydown = (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.code === "Escape") return mode ? closeUI() : playing && pause();
  if (!playing || mode) return;
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === "KeyE") interact();
  if (e.code === "KeyR") extra();
  if (e.code === "KeyF") horn();
  if (e.code === "KeyM") atlas();
  if (e.code === "Space") e.preventDefault();
};
onkeyup = (e) => (keys[e.code] = false);
onresize = resize;
onblur = () => {
  keys = {};
  joy = [0, 0];
  drag = null;
  if (playing) save();
};
onpagehide = () => {
  if (playing) save();
  leave();
};
oncontextmenu = (e) => e.preventDefault();
if (location.hash.length > 5) friends();
$("rotate").onclick = full;

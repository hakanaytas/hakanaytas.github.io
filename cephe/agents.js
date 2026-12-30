// Costume, build, height, headwear and gait. Damage volumes stay uniform.
const agents = [
  [
    "İskele",
    "Vapur ustası",
    "Martı benden, simit senden.",
    0x20858b,
    1.35,
    0.99,
    0xff761b,
    0x30221b,
    0.88,
  ],
  [
    "Demli",
    "Çaycı",
    "İki açık, bir baskın!",
    0xbc3532,
    0.82,
    1.03,
    0xa51a23,
    0x241610,
    1.13,
  ],
  [
    "Pazarcı",
    "Çarşı esnafı",
    "Son fiyatım, son şarjör.",
    0x713d92,
    1.13,
    0.96,
    0x997865,
    0xbbb5a9,
    0.97,
  ],
  [
    "Vites",
    "Moto kurye",
    "Adres doğru, kapı yanlış.",
    0xffb812,
    0.88,
    0.98,
    0x201823,
    0x201823,
    1.14,
  ],
  [
    "Pehlivan",
    "Güreşçi",
    "Meydan boş kalmasın.",
    0x9d2533,
    1.29,
    1.04,
    0xa86946,
    0x221b19,
    0.91,
  ],
  [
    "Pide",
    "Fırıncı",
    "Sıcak sıcak yetiştim.",
    0xeeeece,
    1.19,
    0.96,
    0xffffff,
    0xeee8de,
    0.94,
  ],
  [
    "Mercan",
    "Dalgıç",
    "Derin bir nefes al.",
    0x159c9a,
    0.9,
    1.01,
    0x168181,
    0x932e16,
    1.09,
  ],
  [
    "Kıvırcık",
    "Mahallenin kalecisi",
    "Bu sefer tutarım!",
    0x309348,
    0.86,
    1.05,
    0x2a1b15,
    0x2a1b15,
    1.16,
  ],
  [
    "Kaptan",
    "Boğaz kılavuzu",
    "Rotayı ben çizerim.",
    0x304260,
    1.04,
    1.01,
    0xfaf4d4,
    0x3c3431,
    0.94,
  ],
  [
    "Kepçe",
    "Şantiye şefi",
    "Plana göre burada duvar yoktu.",
    0xf06b1c,
    1.21,
    0.99,
    0xffca12,
    0x463226,
    0.92,
  ],
  [
    "Kıvılcım",
    "Dublör",
    "Tek çekimde biter.",
    0xd92e31,
    0.89,
    1.02,
    0x211914,
    0x211914,
    1.08,
  ],
  [
    "Usta",
    "Saat tamircisi",
    "Saniyesi saniyesine.",
    0x97603a,
    0.87,
    0.97,
    0x68452c,
    0xebe0ce,
    1.02,
  ],
  [
    "Çınar",
    "Dağ rehberi",
    "Kestirmeyi biliyorum.",
    0x607541,
    1.17,
    1.04,
    0x3f5e26,
    0x62412a,
    0.96,
  ],
  [
    "Bas",
    "DJ",
    "Sesi biraz açalım.",
    0x773cb0,
    0.93,
    0.98,
    0xb83ee4,
    0xa438da,
    1.1,
  ],
  [
    "Baba",
    "Balıkçı",
    "Bu oltaya herkes gelir.",
    0x337052,
    1.24,
    0.96,
    0xcf2633,
    0xccc3af,
    0.9,
  ],
];
const packs = ["Klasik", "Neon", "Fırtına"],
  armory = ["silah.webp", "neon.webp?v=15", "firtina.webp"];
const gunPaint = [
  0x55574e, 0x99502d, 0x72754c, 0xc4a880, 0xeeba15, 0x13c1c4, 0xdbbc93,
  0xc02932, 0xdadfe1, 0x247cd7, 0x995bea, 0xf88823,
];
const scoped = (i) => [2, 6, 10].includes(i);
const gunPos = (i) =>
  (i % 2) * 100 + "% " + (Math.floor(i / 2) % 2) * 100 + "%";
const sheet = (i) => "url(" + armory[Math.floor(i / 4)] + ")";
const agentIndex = (i) => (Number.isInteger(i) && agents[i] ? i : 0);
function preference(key, max) {
  try {
    let n = Number(localStorage.getItem("baskin." + key));
    if (Number.isInteger(n) && n >= 0 && n < max) return n;
  } catch {}
  return 0;
}
function rememberChoice(key, n) {
  try {
    localStorage.setItem("baskin." + key, n);
  } catch {}
}
let agentId = preference("agent", agents.length),
  previewId = agentId,
  enterAfter = false;
function portraitAt(el, i) {
  el.style.backgroundPosition =
    (i % 5) * 25 + "% " + Math.floor(i / 5) * 50 + "%";
}
function selectPreview(i) {
  previewId = i;
  const [name, role, line] = agents[i];
  $("agentName").textContent = name;
  $("agentRole").textContent = role;
  $("quip").textContent = "“" + line + "”";
  portraitAt($("heroFace"), i);
  for (const [idx, button] of [...$("agentGrid").children].entries())
    button.setAttribute("aria-pressed", idx === i);
}
function showAgents(enter = false) {
  enterAfter = enter;
  selectPreview(agentId);
  $("agentConfirm").textContent = enter
    ? online
      ? $("code").value.trim()
        ? "ODAYA KATIL"
        : "ODA KUR"
      : "MAÇA BAŞLA"
    : "AJANI SEÇ";
  $("agentWeapon").textContent = guns[wp][0] + " • SİLAH DEĞİŞTİR";
  panel("agentSelect");
}
agents.forEach(([name], i) => {
  const b = document.createElement("button");
  b.className = "agentPortrait";
  portraitAt(b, i);
  b.textContent = name;
  b.onclick = () => selectPreview(i);
  $("agentGrid").append(b);
});
$("agentButton").onclick = () => showAgents();
$("agentWeapon").onclick = () => pick(false);
$("agentConfirm").onclick = () => {
  agentId = previewId;
  rememberChoice("agent", agentId);
  sync();
  $("agentSelect").close();
  if (enterAfter) startMatch();
};
function syncAgent() {
  $("agentLabel").textContent = agents[agentId][0];
  portraitAt($("miniAgent"), agentId);
  $("agentWeapon").textContent = guns[wp][0] + " • SİLAH DEĞİŞTİR";
  $("loadout").style.setProperty("--sheet", sheet(wp));
  $("loadout").style.setProperty("--pos", gunPos(wp));
}

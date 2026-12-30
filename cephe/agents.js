// Costume, build, height, headwear and gait. Damage volumes stay uniform.
const agents = [
  [
    "Hakan",
    "Vapur ustası",
    "Martı benden, simit senden.",
    0x20858b,
    1.02,
    0.99,
    0x211a15,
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
    "Şükran",
    "DJ",
    "Sesi biraz açalım.",
    0x422f36,
    0.93,
    0.98,
    0x2d2423,
    0x302526,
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
const packs = ["Tabanca", "Piyade", "Taktik", "Nişancı", "Özel"];
const gunPaint = [
  0x303746, 0xc3bfb1, 0x655949, 0xb29569, 0x733d1c, 0x242e37, 0x616842,
  0xb69e73, 0x263442, 0x505d44, 0x666562, 0x874727, 0x6c714d, 0x3d3935,
  0x9f6233, 0xa7b0bd, 0x835439, 0x3c4449, 0x697344, 0xb23820,
];
const scoped = (i) => i === 7 || (i >= 10 && i <= 15);
const gunPos = () => "center bottom";
const finish = (i) =>
  ({
    8: "grayscale(.92) sepia(.32) brightness(.68)",
    9: "grayscale(.94) sepia(.09) brightness(.84)",
    10: "grayscale(.88) brightness(.83)",
    11: "grayscale(.87) sepia(.28) brightness(.83)",
    16: "grayscale(.88) sepia(.27) brightness(.72)",
    17: "grayscale(.92) sepia(.48) brightness(.77)",
    18: "grayscale(.7) sepia(.22) brightness(.79)",
  })[i] || "none";
const sheet = (i) => "url(cephane/" + i + ".png)";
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
let agentId = 1;
function assigned(name) {
  const n = name
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]/g, "");
  if (n.includes("sukran")) return 13;
  if (n.includes("hakan")) return 0;
  let hash = 17;
  for (const ch of n) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14][hash % 13];
}
$("picker").oncancel = (e) => {
  if (choosing) e.preventDefault();
};

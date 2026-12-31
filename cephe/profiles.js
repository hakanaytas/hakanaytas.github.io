const profiles = (() => {
  const borders = ["#ffbe48", "#73caff", "#fc7385", "#68e6ba", "#cba8ff"];
  const store = "baskin.portrait.v1";
  const valid = (n) => Number.isInteger(n) && n >= 0 && n < 55;
  let saved = { i: 0 };
  try {
    const p = JSON.parse(localStorage.getItem(store));
    if (valid(p?.i)) saved = p;
  } catch {}
  let draft,
    bitmap,
    dx,
    dy,
    drag,
    revision = 0;
  const remote = new Map(),
    parts = new Map();
  function paint(el, n, url) {
    el.classList.add("portrait");
    el.style.setProperty("--ring", borders[Math.floor(n / 11)]);
    let idx = n % 11;
    if (idx === 10 && url) {
      el.style.backgroundImage = 'url("' + url + '")';
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    } else {
      agentPaint(el, Number(el.dataset.agent) || 0);
    }
    return el;
  }
  function agentPaint(el, j) {
    let special = j === 0 || j === 13;
    el.style.backgroundImage = special ? "url(ikili.webp)" : "url(kadro.webp)";
    el.style.backgroundSize = special ? "200% 100%" : "500% 300%";
    el.style.backgroundPosition = special
      ? j
        ? "100% 0"
        : "0 0"
      : (j % 5) * 25 + "% " + Math.floor(j / 5) * 50 + "%";
  }
  function icon(n, id) {
    const el = document.createElement("div");
    el.dataset.agent =
      id === uid ? agentId : (team[id]?.agent ?? live[id]?.j ?? 1);
    return paint(el, n, id === uid ? saved.photo : remote.get(id));
  }
  function code(p) {
    if (p.id === uid) return saved.i;
    if (p.bot) return 0;
    const n = live[p.id]?.i;
    return valid(n) ? n : 0;
  }
  function menu(name) {
    const nick = document.createElement("span");
    nick.textContent = name;
    $("profileBtn").replaceChildren(icon(saved.i, uid), nick, "✎");
  }
  function render() {
    const j = assigned($("nick").value);
    $("facePreview").dataset.agent = j;
    paint($("facePreview"), draft.i, draft.photo);
    $("faceName").textContent = agents[j][0];
    for (const [i, b] of [...$("frames").children].entries())
      b.setAttribute("aria-pressed", i === Math.floor(draft.i / 11));
    $("photoZoom").hidden = !bitmap || draft.i % 11 !== 10;
    $("resetPortrait").hidden = draft.i % 11 !== 10;
    $("profileHelp").textContent =
      "Adın ajanını belirler. Özel fotoğrafın varsa skor sırasında o görünür.";
  }
  $("nick").oninput = render;
  $("resetPortrait").onclick = () => {
    draft = { i: Math.floor(draft.i / 11) * 11 };
    render();
  };
  borders.forEach((color, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute(
      "aria-label",
      ["Altın", "Mavi", "Mercan", "Yeşil", "Mor"][i],
    );
    btn.style.backgroundColor = color;
    btn.onclick = () => {
      draft.i = (draft.i % 11) + i * 11;
      render();
    };
    $("frames").append(btn);
  });
  function edit() {
    draft = { ...saved };
    bitmap = null;
    drag = null;
    $("photoFile").value = "";
    render();
  }
  function save() {
    saved = { i: draft.i };
    if (draft.i % 11 === 10) {
      saved.photo = draft.photo;
      saved.thumb = draft.thumb;
    }
    try {
      localStorage.setItem(store, JSON.stringify(saved));
    } catch {}
  }
  $("profileCancel").onclick = () => {
    $("nick").value = nickname;
    $("identity").close();
  };
  $("uploadBtn").onclick = () => $("photoFile").click();
  const canvas = document.createElement("canvas");
  function crop() {
    const w = bitmap.width,
      h = bitmap.height,
      edge = Math.min(w, h) / +$("photoZoom").value;
    dx = Math.min(w - edge, Math.max(0, dx - edge / 2)) + edge / 2;
    dy = Math.min(h - edge, Math.max(0, dy - edge / 2)) + edge / 2;
    function encode(dim, q) {
      canvas.width = canvas.height = dim;
      canvas
        .getContext("2d")
        .drawImage(
          bitmap,
          dx - edge / 2,
          dy - edge / 2,
          edge,
          edge,
          0,
          0,
          dim,
          dim,
        );
      return canvas.toDataURL("image/webp", q);
    }
    draft.photo = encode(128, 0.85);
    let thumb = encode(40, 0.54);
    if (thumb.length > 1800) thumb = encode(28, 0.4);
    if (!thumb.startsWith("data:image/webp"))
      thumb = canvas.toDataURL("image/jpeg", 0.54);
    draft.thumb = (thumb.includes("webp") ? "w" : "j") + thumb.split(",")[1];
    render();
  }
  $("photoFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (!/^image\/(png|webp|jpeg)$/.test(file.type) || file.size > 16000000)
        throw Error();
      const target = draft,
        img = await createImageBitmap(file);
      if (target !== draft || !$("identity").open) {
        img.close();
        return;
      }
      bitmap?.close();
      bitmap = img;
      dx = bitmap.width / 2;
      dy = bitmap.height / 2;
      $("photoZoom").value = 1;
      draft.i = draft.i - (draft.i % 11) + 10;
      crop();
    } catch {
      $("profileHelp").textContent = "16 MB’tan küçük JPG, PNG veya WebP seç.";
    }
  };
  $("photoZoom").oninput = crop;
  const preview = $("facePreview");
  preview.onpointerdown = (e) => {
    if (!bitmap || draft.i % 11 !== 10) return;
    preview.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  preview.onpointermove = (e) => {
    if (!drag) return;
    const scale =
      Math.min(bitmap.width, bitmap.height) /
      (preview.clientWidth * +$("photoZoom").value);
    dx += (drag[0] - e.clientX) * scale;
    dy += (drag[1] - e.clientY) * scale;
    drag = [e.clientX, e.clientY];
    crop();
  };
  preview.onlostpointercapture = () => (drag = null);
  $("identity").addEventListener("close", () => {
    bitmap?.close();
    bitmap = null;
  });
  // Only the optional tiny thumbnail travels in bounded player updates on room joins.
  let queue = [],
    timer;
  function refresh() {
    for (let map of [remote, parts])
      for (let k of map.keys()) if (!live[k]) map.delete(k);
    clearInterval(timer);
    queue = [];
    if (!saved.thumb || Object.keys(live).length < 2 || ending) return;
    const data = saved.thumb.match(/.{1,56}/g);
    queue = data.map((s, i) => [i, data.length, s]);
    queue = queue.concat(queue);
    timer = setInterval(() => {
      if (!queue.length || ending || !joined) {
        clearInterval(timer);
        return;
      }
      if (started && !host) return;
      room
        .child("p/" + uid)
        .set(packet({ n: nickname, w: wp, pref: live[uid]?.pref }))
        .catch(() => clearInterval(timer));
    }, 100);
  }
  function packet(v) {
    v.i = saved.i;
    v.j = playing && choosing ? -1 : agentId;
    if (v.ping)
      return JSON.stringify({
        n: v.n,
        w: v.w,
        i: v.i,
        j: v.j,
        m: [v.x, v.z, v.a, v.cmd, v.u, v.r, v.life, v.y, v.shot],
        ping: v.ping,
      });
    if (!queue.length) return JSON.stringify(v);
    const item = queue[0];
    let msg = JSON.stringify({ ...v, h: item });
    if (msg.length > 180 && v.life !== undefined)
      msg = JSON.stringify({
        n: v.n,
        w: v.w,
        i: v.i,
        j: v.j,
        h: item,
        m: [v.x, v.z, v.a, v.cmd, v.u, v.r, v.life, v.y, v.shot],
      });
    if (msg.length > 180) return JSON.stringify(v);
    queue.shift();
    return msg;
  }
  function read(id, v) {
    if (v.j !== -1 && typeof v.n === "string") v.j = assigned(v.n);
    if (Array.isArray(v.m))
      [v.x, v.z, v.a, v.cmd, v.u, v.r, v.life, v.y, v.shot] = v.m;
    if (id === uid || !Array.isArray(v.h) || v.i % 11 !== 10 || remote.has(id))
      return v;
    const [i, n, s] = v.h;
    if (
      !Number.isInteger(i) ||
      !Number.isInteger(n) ||
      i < 0 ||
      i >= n ||
      n > 40 ||
      typeof s !== "string" ||
      !/^[a-zA-Z0-9+/=]{1,56}$/.test(s)
    )
      return v;
    if (!parts.has(id)) parts.set(id, Array(n).fill(""));
    const a = parts.get(id);
    if (a.length === n) a[i] = s;
    if (a.every(Boolean)) {
      const data = a.join("");
      if (data.startsWith("wUklGR") || data.startsWith("j/9j/")) {
        remote.set(
          id,
          "data:image/" +
            (data[0] === "w" ? "webp" : "jpeg") +
            ";base64," +
            data.slice(1),
        );
        revision++;
      }
      parts.delete(id);
    }
    return v;
  }
  const portraits = new Image(),
    pics = new Map();
  portraits.src = "kadro.webp";
  const duo = new Image();
  duo.src = "ikili.webp";
  function draw(g, p, x, y, w) {
    const j = agentIndex(p.agent),
      src = p.id === uid ? saved.photo : remote.get(p.id);
    if (code(p) % 11 === 10 && src) {
      if (!pics.has(src)) {
        const im = new Image();
        im.src = src;
        pics.set(src, im);
      }
      if (pics.get(src).naturalWidth) {
        g.drawImage(pics.get(src), x, y, w, w);
        return;
      }
    }
    const special = j === 0 || j === 13,
      im = special ? duo : portraits,
      sw = im.width / (special ? 2 : 5),
      sh = im.height / (special ? 1 : 3);
    if (im.naturalWidth)
      g.drawImage(
        im,
        special ? (j ? sw : 0) : (j % 5) * sw,
        special ? 0 : Math.floor(j / 5) * sh,
        sw,
        sh,
        x,
        y,
        w,
        w,
      );
  }
  return {
    draw,
    code,
    icon,
    menu,
    edit,
    save,
    packet,
    read,
    refresh,
    get revision() {
      return revision;
    },
  };
})();

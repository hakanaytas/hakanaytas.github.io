// Layout positions are normalized centers, stored separately for each orientation.
const controlLayout = (() => {
  const names = {
    pad: "Hareket",
    fire: "Ateş",
    scope: "Nişan",
    reload: "Şarjör",
    run: "Koşu",
    grenade: "Bomba",
    knife: "Bıçak",
    interact: "Görev",
  };
  const hud = $("hud"),
    dialog = $("layoutEditor"),
    choice = $("keyChoice"),
    mode = $("touchMode"),
    size = $("keySize"),
    tools = $("tools");
  const storageKey = "baskin.controls.v1";
  const defaults = () => ({ mode: "auto", portrait: {}, landscape: {} });
  let saved = defaults(),
    draft = null,
    drag = null,
    wasHidden,
    wasTask;
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (
      data?.portrait &&
      data?.landscape &&
      ["auto", "hide", "show"].includes(data.mode)
    )
      saved = data;
  } catch {}
  const desktop = matchMedia("(pointer: fine) and (hover:hover)");
  const orientation = () =>
    innerWidth > innerHeight ? "landscape" : "portrait";
  const positions = () => (draft || saved)[orientation()];
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
  const keys = Object.keys(names);
  for (const id of keys) {
    const el = $(id);
    el.classList.add("touchKey");
    el.setAttribute("aria-label", names[id]);
    choice.add(new Option(names[id], id));
  }
  function setPosition(id) {
    const el = $(id),
      spec = positions()[id];
    for (const key of ["left", "right", "top", "bottom", "scale", "translate"])
      el.style.removeProperty(key);
    el.classList.toggle("customKey", !!spec);
    if (!spec) return;
    const factor = spec.size / 100;
    el.style.scale = factor;
    // A mission key may be hidden at spawn. Its box is fixed by the HUD styles.
    const rectWidth =
      el.offsetWidth ||
      (id === "interact" ? Math.min(180, innerWidth * 0.48) : 0);
    const hw = (rectWidth * factor) / 2 + 5,
      hh = ((el.offsetHeight || 44) * factor) / 2 + 5;
    el.style.right = el.style.bottom = "auto";
    el.style.translate = "-50% -50%";
    el.style.left = clamp(spec.x * innerWidth, hw, innerWidth - hw) + "px";
    el.style.top = clamp(spec.y * innerHeight, hh, innerHeight - hh) + "px";
  }
  function apply() {
    const hide =
      saved.mode === "hide" || (saved.mode === "auto" && desktop.matches);
    hud.classList.toggle("hideKeys", !draft && hide);
    if (!hud.hidden) keys.forEach(setPosition);
    if (draft) select(choice.value);
  }
  function select(id) {
    choice.value = id;
    for (const key of keys) $(key).classList.toggle("selectedKey", key === id);
    size.value = positions()[id]?.size || 100;
    $("keyPercent").textContent = "%" + size.value;
    $("layoutHint").textContent =
      mode.value === "hide"
        ? "Önizleme • Maçta tuşlar gizli"
        : mode.value === "auto"
          ? "Tuşları sürükle • PC’de otomatik gizlenir"
          : "Tuşları sürükle • Maçta tuşlar görünür";
  }
  function edit() {
    draft = JSON.parse(JSON.stringify(saved));
    mode.value = draft.mode;
    wasHidden = hud.hidden;
    wasTask = $("interact").textContent;
    hud.hidden = false;
    hud.classList.add("editing");
    $("interact").textContent = "GÖREV • BASILI TUT";
    tools.classList.remove("below");
    dialog.append(hud);
    dialog.showModal();
    choice.value = "fire";
    apply();
  }
  function close() {
    if (!draft) return;
    drag = draft = null;
    hud.hidden = wasHidden;
    $("interact").textContent = wasTask;
    hud.classList.remove("editing");
    keys.forEach((id) => $(id).classList.remove("selectedKey"));
    document.body.insertBefore(hud, $("result"));
    dialog.close();
    apply();
  }
  function storePosition(id, x, y, percent) {
    positions()[id] = { x: x / innerWidth, y: y / innerHeight, size: percent };
    setPosition(id);
    const box = $(id).getBoundingClientRect();
    positions()[id].x = (box.left + box.width / 2) / innerWidth;
    positions()[id].y = (box.top + box.height / 2) / innerHeight;
  }
  hud.addEventListener("pointerdown", (e) => {
    if (!draft || drag) return;
    const el = e.target.closest(".touchKey");
    if (!el) return;
    e.preventDefault();
    const box = el.getBoundingClientRect();
    select(el.id);
    drag = {
      id: el.id,
      pointer: e.pointerId,
      dx: box.left + box.width / 2 - e.clientX,
      dy: box.top + box.height / 2 - e.clientY,
    };
    el.setPointerCapture(e.pointerId);
  });
  hud.addEventListener("pointermove", (e) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    storePosition(
      drag.id,
      e.clientX + drag.dx,
      e.clientY + drag.dy,
      +size.value,
    );
    const b = tools.getBoundingClientRect(),
      k = $(drag.id).getBoundingClientRect();
    if (
      k.left < b.right &&
      k.right > b.left &&
      k.top < b.bottom &&
      k.bottom > b.top
    )
      tools.classList.toggle("below", e.clientY < innerHeight / 2);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    hud.addEventListener(event, (e) => {
      if (drag?.pointer === e.pointerId) drag = null;
    });
  choice.onchange = () => select(choice.value);
  size.oninput = () => {
    const id = choice.value,
      r = $(id).getBoundingClientRect();
    storePosition(id, r.left + r.width / 2, r.top + r.height / 2, +size.value);
    $("keyPercent").textContent = "%" + size.value;
  };
  $("moveTools").onclick = () => tools.classList.toggle("below");
  mode.onchange = () => {
    draft.mode = mode.value;
    select(choice.value);
  };
  $("layoutReset").onclick = () => {
    draft[orientation()] = {};
    draft.mode = mode.value = "auto";
    apply();
  };
  $("layoutSave").onclick = () => {
    saved = draft;
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {
      alert("Tarayıcı kayda izin vermedi. Düzen bu oturumda geçerli.");
    }
    close();
  };
  $("layoutCancel").onclick = close;
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  document
    .querySelectorAll(".openControls")
    .forEach((el) => (el.onclick = edit));
  addEventListener("resize", () => {
    drag = null;
    apply();
  });
  desktop.addEventListener?.("change", apply);
  apply();
  return {
    cancel: close,
    apply,
    moveArea(x) {
      if (hud.classList.contains("hideKeys")) return false;
      const pad = positions().pad;
      return pad
        ? Math.abs(x / innerWidth - pad.x) < 0.19
        : x < innerWidth * 0.4;
    },
  };
})();

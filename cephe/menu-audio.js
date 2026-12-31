// Share the game's audio context so a single touch unlocks all channels.
const menuAudio = (() => {
  const music = $("musicLevel"),
    air = $("airLevel"),
    effects = $("sound");
  const buffers = new Map(),
    tracks = new Map();
  let unlocked = false;
  for (const el of [music, air, effects]) {
    const key = "baskin.audio." + el.id;
    try {
      const value = localStorage.getItem(key);
      if (value !== null) {
        if (el === effects) el.checked = value === "1";
        else el.value = value;
      }
    } catch {}
    el.addEventListener("input", () => {
      try {
        localStorage.setItem(key, el === effects ? +el.checked : el.value);
      } catch {}
      update();
    });
  }
  function update() {
    if (!unlocked) return;
    const audible = !document.hidden;
    for (const [name, buffer] of buffers) {
      if (name === "tik") continue;
      const level = !audible
        ? 0
        : name === "baskin"
          ? playing
            ? 0
            : music.value / 100
          : name ===
              [
                "bogaz",
                "avlu",
                "sokak",
                "avlu",
                "bogaz",
                "avlu",
                "avlu",
                "bogaz",
              ][theme(mi)]
            ? (air.value / 100) * (playing ? (tunnel ? 0.28 : 0.8) : 1)
            : 0;
      let track = tracks.get(name);
      if (!track && !level) continue;
      if (!track) {
        const src = ac.createBufferSource(),
          out = ac.createGain();
        src.buffer = buffer;
        src.loop = true;
        out.gain.value = 0;
        src.connect(out).connect(ac.destination);
        src.start();
        track = { src, out };
        tracks.set(name, track);
      }
      clearTimeout(track.timer);
      track.out.gain.setTargetAtTime(
        level,
        ac.currentTime,
        playing ? 0.035 : 0.12,
      );
      if (!level)
        track.timer = setTimeout(
          () => {
            track.src.stop();
            track.out.disconnect();
            tracks.delete(name);
          },
          playing ? 200 : 650,
        );
    }
  }
  function unlock() {
    if (!window.AudioContext) return;
    ac ??= new AudioContext();
    if (ac.state !== "running") ac.resume().catch(() => {});
    if (unlocked) return;
    unlocked = true;
    for (const name of ["tik", "baskin", "bogaz", "avlu", "sokak", "ray"]) {
      fetch(name + ".mp3")
        .then((r) => r.arrayBuffer())
        .then((bytes) => ac.decodeAudioData(bytes))
        .then((buffer) => {
          buffers.set(name, buffer);
          update();
        })
        .catch(() => console.warn("Ses yüklenemedi", name));
    }
  }
  for (const event of ["pointerdown", "touchend", "keydown"])
    document.addEventListener(event, unlock, { capture: true, passive: true });
  document.addEventListener(
    "click",
    (e) => {
      unlock();
      const button = e.target.closest("button");
      if (!button || button.closest("#hud") || !effects.checked || !unlocked)
        return;
      if (!buffers.has("tik")) return audio(0.04, 0.045, 640);
      const src = ac.createBufferSource();
      src.buffer = buffers.get("tik");
      src.playbackRate.value = button.classList.contains("gold") ? 0.84 : 1.1;
      src.connect(ac.destination);
      src.start();
    },
    true,
  );
  document.addEventListener("visibilitychange", update);
  let tunnel = false;
  function spatial() {
    const next = !!under(me.x, me.z);
    if (next === tunnel) return;
    tunnel = next;
    update();
  }
  return { update, spatial };
})();

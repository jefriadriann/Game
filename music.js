import track from "./sore.mp3?inline";

let volume = 35,
  enabled = true,
  gain,
  source,
  loading,
  unlocked = false;
try {
  const prefs = JSON.parse(localStorage.getItem("dayfolk.audio"));
  if (Number.isFinite(prefs?.volume))
    volume = Math.max(0, Math.min(100, prefs.volume));
  if (typeof prefs?.enabled === "boolean") enabled = prefs.enabled;
} catch {
  /* Storage is optional. */
}

export function settings() {
  return (
    '<label for="musicLevel">Sore di Kenanga · <output id="percent">' +
    volume +
    '%</output></label><input id="musicLevel" type="range" min="0" max="100" value="' +
    volume +
    '"><button id="muteMusic"></button>'
  );
}

export function connectMusic(notice) {
  let context;
  function update() {
    if (gain)
      gain.gain.setTargetAtTime(
        enabled ? volume / 100 : 0,
        context.currentTime,
        0.03,
      );
    const mute = document.querySelector("#muteMusic");
    if (mute) mute.textContent = enabled ? "Bisukan musik" : "Nyalakan musik";
    const percent = document.querySelector("#percent");
    if (percent) percent.textContent = volume + "%";
    try {
      localStorage.setItem(
        "dayfolk.audio",
        JSON.stringify({ volume, enabled }),
      );
    } catch {}
  }
  async function play() {
    if (!enabled || !volume || document.hidden) return;
    try {
      if (!context) context = new AudioContext();
      if (context.state !== "running") await context.resume();
      if (source || loading) return;
      loading = true;
      const data = await fetch(track).then((r) => r.arrayBuffer());
      const buffer = await context.decodeAudioData(data);
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
      update();
    } catch {
      notice("Musik belum bisa diputar. Coba nyalakan lagi.");
    } finally {
      loading = false;
    }
  }
  function activate() {
    unlocked = true;
    if (!source || context.state !== "running") play();
  }
  document.addEventListener("click", activate);
  document.addEventListener("keydown", activate);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) context?.suspend().catch(() => {});
    else if (unlocked) play();
  });
  return () => {
    const level = document.querySelector("#musicLevel");
    level.oninput = () => {
      volume = Number(level.value);
      enabled = volume > 0;
      update();
      play();
    };
    document.querySelector("#muteMusic").onclick = () => {
      enabled = !enabled;
      if (enabled && !volume) level.value = volume = 35;
      update();
      play();
    };
    update();
  };
}

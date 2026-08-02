/**
 * 外壳页：持有背景音乐，内容在 iframe 内跳转，音乐不中断；播完后循环。
 */
(function () {
  const TIME_KEY = "meishi_bgm_time";
  const ON_KEY = "meishi_bgm_on";
  const frame = document.getElementById("app");
  const params = new URLSearchParams(location.search);
  let src = params.get("src") || sessionStorage.getItem("meishi_frame_src") || "/index.html";
  sessionStorage.removeItem("meishi_frame_src");

  try {
    const resolved = new URL(src, location.origin);
    if (resolved.origin !== location.origin) src = "/index.html";
    else src = resolved.pathname + resolved.search + resolved.hash;
  } catch {
    src = "/index.html";
  }

  if (src.endsWith("/host.html") || src === "/host.html") src = "/index.html";
  frame.src = src;

  const mediaUrl = `${location.origin}/media/${encodeURIComponent("竹影清泉.mp3")}`;
  const audio = new Audio();
  audio.preload = "auto";
  audio.loop = true;
  audio.src = mediaUrl;
  audio.setAttribute("playsinline", "");

  function saveTime() {
    if (Number.isFinite(audio.currentTime)) {
      sessionStorage.setItem(TIME_KEY, String(audio.currentTime));
    }
  }

  function restoreTime() {
    const time = Number(sessionStorage.getItem(TIME_KEY) || 0);
    if (!Number.isFinite(time) || time <= 0) return;
    const apply = () => {
      try {
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        audio.currentTime = duration > 0 ? Math.min(time, Math.max(duration - 0.25, 0)) : time;
      } catch {
        /* ignore */
      }
    };
    if (audio.readyState >= 1) apply();
    else audio.addEventListener("loadedmetadata", apply, { once: true });
  }

  function tryPlay() {
    restoreTime();
    audio.play()
      .then(() => sessionStorage.setItem(ON_KEY, "1"))
      .catch(() => {});
  }

  function unlock() {
    sessionStorage.setItem(ON_KEY, "1");
    tryPlay();
  }

  restoreTime();
  if (sessionStorage.getItem(ON_KEY) === "1") tryPlay();

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin) return;
    if (!event.data || event.data.type !== "meishi-bgm-unlock") return;
    unlock();
  });

  window.setInterval(() => {
    if (!audio.paused) saveTime();
  }, 800);

  window.addEventListener("pagehide", saveTime);

  frame.addEventListener("load", () => {
    try {
      const win = frame.contentWindow;
      if (!win) return;
      const next = win.location.pathname + win.location.search + win.location.hash;
      const url = new URL(location.href);
      url.searchParams.set("src", next);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      document.title = win.document.title || document.title;
    } catch {
      /* ignore cross-read errors */
    }
  });

  window.MeishiBgm = { unlock, play: tryPlay, pause: () => { audio.pause(); saveTime(); }, audio };
})();

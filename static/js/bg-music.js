/**
 * 内容页：若在外壳 iframe 中，把手势转给父页播 BGM；
 * 若独立打开，则跳进 host.html，保证跨页音乐不中断。
 */
(function () {
  if (window.MeishiBgm) return;

  const isFramed = window.top !== window.self;

  function notifyUnlock() {
    try {
      window.top.postMessage({ type: "meishi-bgm-unlock" }, location.origin);
    } catch {
      /* ignore */
    }
  }

  if (isFramed) {
    ["pointerdown", "touchstart", "keydown"].forEach((eventName) => {
      window.addEventListener(eventName, notifyUnlock, { once: true, passive: true, capture: true });
    });
    window.MeishiBgm = {
      unlock: notifyUnlock,
      play: notifyUnlock,
      pause() {},
    };
    return;
  }

  // 顶层独立访问：进入外壳，由 host 持有音频
  const path = location.pathname + location.search + location.hash;
  if (path.endsWith("/host.html") || path === "/host.html") return;

  sessionStorage.setItem("meishi_frame_src", path);
  const host = new URL("/host.html", location.origin);
  host.searchParams.set("src", path);
  location.replace(host.href);
})();

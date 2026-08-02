import { plumLogoHTML } from "./brand.js";

/**
 * 统一顶栏：左返回 · 中梅花标 · 右历史卦象/我的梅树
 * @param {{ backHref: string, backLabel?: string, base?: string, tone?: "moon" | "ink" }} options
 * tone: moon = 月苍白（深色氛围页）；ink = 深色字（浅色顶栏）
 */
export function siteHeaderHTML({
  backHref,
  backLabel = "← 返回",
  base = "",
  tone = "moon",
} = {}) {
  const vowHref = `${base}${encodeURI("还愿/还愿.html")}`;
  const toneClass = tone === "ink" ? "site-header-ink" : "site-header-moon";
  return `
    <header class="site-header atmosphere-header border-b border-ink-200/80 ${toneClass}">
      <div class="site-header-inner mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="${backHref}" class="quiet-link site-header-back text-sm" aria-label="返回上一页">${backLabel}</a>
        <div class="site-header-brand" aria-hidden="false">${plumLogoHTML()}</div>
        <nav class="site-header-nav flex items-center gap-4 text-sm" aria-label="辅助导航">
          <a href="${base}history.html" class="quiet-link">历史卦象</a>
          <a href="${vowHref}" class="quiet-link">我的梅树</a>
        </nav>
      </div>
    </header>
  `;
}

export function mountSiteHeader(selector, options) {
  const el = document.querySelector(selector);
  if (el) el.outerHTML = siteHeaderHTML(options);
}

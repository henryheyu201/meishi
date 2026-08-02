/** Brand mark markup matching BrandMark.tsx */
export function plumLogoHTML() {
  const petals = [0, 1, 2, 3, 4]
    .map((index) => `<span class="plum-logo-petal" style="transform: rotate(${index * 72}deg)"></span>`)
    .join("");
  return `<span class="plum-logo" role="img" aria-label="梅事">${petals}<span class="plum-logo-center"></span></span>`;
}

export function brandMarkHTML({ compact = false, iconOnly = false, tagline = false } = {}) {
  if (iconOnly) return plumLogoHTML();
  const sealClass = compact ? "brand-seal brand-seal-small" : "brand-seal";
  const titleClass = compact ? "text-base font-serif font-semibold text-ink-950" : "text-lg font-serif font-semibold text-ink-950";
  const taglineHTML = tagline ? `<p class="text-xs text-ink-400">心有所思，数有所示</p>` : "";
  return `<div class="flex items-center gap-3">
    <span class="${sealClass}" aria-hidden="true">
      <span class="brand-seal-character">梅</span>
      <span class="brand-blossom">✿</span>
    </span>
    <div>
      <p class="${titleClass}">梅事</p>
      ${taglineHTML}
    </div>
  </div>`;
}

export function mountBrand(selector, options) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = brandMarkHTML(options);
}

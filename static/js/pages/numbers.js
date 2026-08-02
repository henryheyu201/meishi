import { escapeHTML } from "../utils.js";
import { siteHeaderHTML } from "../site-nav.js";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const GROUPS = [
  { title: "第一组" },
  { title: "第二组" },
  { title: "第三组" },
];

const app = document.getElementById("app");
const question = sessionStorage.getItem("meishi_current_question") || "";
let digits = Array(9).fill(null);

function selectedCount() {
  return digits.filter((digit) => digit !== null).length;
}

function isComplete() {
  return selectedCount() === 9;
}

function activeGroup() {
  const firstEmpty = digits.findIndex((digit) => digit === null);
  return firstEmpty === -1 ? 2 : Math.floor(firstEmpty / 3);
}

function selectDigit(digit) {
  const emptyIndex = digits.findIndex((value) => value === null);
  if (emptyIndex === -1) return;
  digits = [...digits];
  digits[emptyIndex] = String(digit);
  render();
}

function removeDigit(index) {
  digits = [...digits];
  digits[index] = null;
  render();
}

function confirm() {
  if (!isComplete()) return;
  if (document.querySelector(".confirm-transition")) return;

  const groups = [0, 3, 6].map((start) => digits.slice(start, start + 3).join(""));
  const readingId = `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const eraseURL = `erase/index.html?g0=${groups[0]}&g1=${groups[1]}&g2=${groups[2]}&rid=${encodeURIComponent(readingId)}`;

  const overlay = document.createElement("div");
  overlay.className = "confirm-transition";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <video muted playsinline>
      <source src="media/transition-cast.mp4" type="video/mp4" />
    </video>
  `;
  document.body.appendChild(overlay);

  const video = overlay.querySelector("video");
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    window.location.href = eraseURL;
  };

  video.addEventListener("ended", go, { once: true });
  video.addEventListener("error", go, { once: true });
  video.play().catch(go);
  window.setTimeout(go, 12000);
}

function renderEmptyQuestion() {
  app.removeAttribute("aria-busy");
  app.innerHTML = `
    <div class="page-atmosphere" aria-hidden="true"></div>
    <div class="numbers-page atmosphere-content">
      ${siteHeaderHTML({ backHref: "index.html", backLabel: "← 返回" })}
      <main class="grid flex-1 place-items-center px-5 text-center">
        <div>
          <p class="font-serif text-2xl text-ink-900">尚未写下问题</p>
          <a href="index.html" class="primary-button mt-6">返回问事</a>
        </div>
      </main>
    </div>
  `;
}

function render() {
  if (!question) {
    renderEmptyQuestion();
    return;
  }

  const complete = isComplete();
  const active = activeGroup();

  const groupHTML = GROUPS.map((group, groupIndex) => {
    const isActive = groupIndex === active && !complete;
    const slots = [0, 1, 2].map((slotIndex) => {
      const index = groupIndex * 3 + slotIndex;
      const value = digits[index];
      return `
        <button
          type="button"
          data-remove="${index}"
          ${value === null ? "disabled" : ""}
          class="digit-slot ${value !== null ? "digit-slot-filled" : ""}"
          aria-label="${value !== null ? `清除第 ${index + 1} 位数字 ${value}` : `第 ${index + 1} 位尚未填写`}"
        >${value ?? "·"}</button>
      `;
    }).join("");

    return `
      <div class="number-round ${isActive ? "number-round-active" : ""} ${groupIndex > active ? "number-round-future" : ""}">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-[5.5rem]">
            <p class="text-base font-medium text-ink-800">${group.title}</p>
          </div>
          <div class="grid w-44 grid-cols-3 gap-2 sm:w-52">${slots}</div>
        </div>
      </div>
    `;
  }).join("");

  const digitButtons = DIGITS.map((digit) => {
    const petals = [0, 1, 2, 3, 4]
      .map((petal) => `<span class="plum-choice-petal" style="transform: rotate(${petal * 72}deg)"></span>`)
      .join("");
    return `
      <button type="button" data-digit="${digit}" ${complete ? "disabled" : ""} class="plum-choice" aria-label="选择数字 ${digit}">
        ${petals}
        <span class="plum-choice-number">${digit}</span>
      </button>
    `;
  }).join("");

  app.removeAttribute("aria-busy");
  app.innerHTML = `
    <div class="page-atmosphere" aria-hidden="true"></div>
    <div class="numbers-page atmosphere-content">
      ${siteHeaderHTML({ backHref: "index.html", backLabel: "← 返回" })}
      <main class="numbers-main">
        <section class="atmosphere-panel numbers-left-panel">
          <h1 class="step-title text-balance">第二步 · 取数</h1>
          <div class="question-panel mt-4">
            <p class="font-serif text-xl leading-8 text-ink-900 text-balance">${escapeHTML(question)}</p>
            <p class="mt-2 text-sm leading-7 text-ink-500">不必计算，也不必寻找特殊含义，只需随心选择九位数字。</p>
          </div>
          <div class="mt-5 space-y-2.5" aria-label="三组取数进度">${groupHTML}</div>
        </section>

        <div class="numbers-right-wrap">
          <section class="atmosphere-panel numbers-right-panel" aria-label="选择数字">
            <div class="grid grid-cols-5 place-items-center gap-x-3 gap-y-4 sm:gap-x-5 sm:gap-y-5">${digitButtons}</div>
            <button type="button" id="confirm" ${complete ? "" : "disabled"} class="primary-button mt-6 w-full">
              形成卦象 <span aria-hidden="true">→</span>
            </button>
          </section>
        </div>
      </main>
    </div>
  `;

  document.getElementById("confirm").onclick = confirm;
  app.querySelectorAll("[data-digit]").forEach((button) => {
    button.addEventListener("click", () => selectDigit(Number(button.dataset.digit)));
  });
  app.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => removeDigit(Number(button.dataset.remove)));
  });
}

window.addEventListener("keydown", (event) => {
  if (!question) return;
  if (event.key >= "0" && event.key <= "9") selectDigit(Number(event.key));
  if (event.key === "Backspace") {
    let lastFilled = -1;
    for (let i = digits.length - 1; i >= 0; i -= 1) {
      if (digits[i] !== null) { lastFilled = i; break; }
    }
    if (lastFilled >= 0) removeDigit(lastFilled);
  }
  if (event.key === "Enter") confirm();
});

render();

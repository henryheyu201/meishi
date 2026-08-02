import { siteHeaderHTML } from "../site-nav.js";
import { createTreeHole } from "../tree-hole.js";
import { escapeHTML, formatDate, getPlumSummary } from "../utils.js";
import { clearAllPlumEntries, deletePlumEntry, getPlumEntries } from "../lib/plum-db.js";

const BLOSSOM_POSITIONS = [
  [18, 34], [31, 22], [45, 32], [58, 18], [72, 30], [82, 42],
  [24, 49], [39, 47], [54, 42], [67, 51], [76, 61], [17, 64],
  [32, 68], [48, 60], [60, 70], [43, 78], [69, 78], [84, 70],
];

const app = document.getElementById("app");
let entries = [];
let selectedId = null;
let loading = true;
let error = "";
let confirmClear = false;
let treeHoleMounted = false;
let treeHoleEntriesSignature = "";

function miniHexagramHTML(label, name, lines) {
  const rows = [...lines].reverse().map((line) => (
    line.type === "yang"
      ? `<div class="flex justify-center"><span class="block h-1.5 w-12 bg-ink-700"></span></div>`
      : `<div class="flex justify-center"><span class="flex w-12 justify-between"><span class="block h-1.5 w-5 bg-ink-700"></span><span class="block h-1.5 w-5 bg-ink-700"></span></span></div>`
  )).join("");
  return `
    <figure class="min-w-0" aria-label="${escapeHTML(label)}${escapeHTML(name)}卦象">
      <figcaption class="text-center text-xs text-ink-500">${escapeHTML(label)} · ${escapeHTML(name)}</figcaption>
      <div class="mt-2 space-y-1" aria-hidden="true">${rows}</div>
    </figure>
  `;
}

function mountShell() {
  app.innerHTML = `
    ${siteHeaderHTML({ backHref: "index.html", backLabel: "← 返回", tone: "ink" })}
    <main class="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div class="max-w-2xl">
        <p class="section-kicker">我的梅树</p>
        <h1 class="mt-3 font-serif text-3xl font-semibold text-ink-900">每一次观照，开成一朵梅</h1>
        <p class="mt-3 text-sm leading-7 text-ink-500">点击花朵，可重看当时的问题、卦象与你的祈愿 · 当前 <span id="entry-count">0</span> 朵</p>
      </div>
      <div id="error-slot"></div>
      <div id="tree-body"></div>
      <div id="tree-hole-root"></div>
      <div id="clear-slot"></div>
    </main>
  `;
}

function updateTreeHole() {
  const root = document.getElementById("tree-hole-root");
  const signature = entries.map((entry) => entry.id).join(",");
  if (!treeHoleMounted || signature !== treeHoleEntriesSignature) {
    root.innerHTML = "";
    createTreeHole(root, entries);
    treeHoleMounted = true;
    treeHoleEntriesSignature = signature;
  }
}

function render() {
  document.getElementById("entry-count").textContent = String(entries.length);
  const errorSlot = document.getElementById("error-slot");
  errorSlot.innerHTML = error
    ? `<p class="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">${escapeHTML(error)}</p>`
    : "";

  const body = document.getElementById("tree-body");
  const clearSlot = document.getElementById("clear-slot");
  const selected = entries.find((entry) => entry.id === selectedId) || null;

  if (loading) {
    body.innerHTML = `<div class="grid min-h-[28rem] place-items-center" aria-busy="true"><p class="text-ink-400 animate-pulse-subtle">正在唤醒梅树…</p></div>`;
    clearSlot.innerHTML = "";
    updateTreeHole();
    return;
  }

  if (entries.length === 0) {
    body.innerHTML = `
      <section class="mt-10 grid min-h-[28rem] place-items-center border-y border-ink-200 text-center">
        <div>
          <div class="mx-auto text-5xl text-jade-300" aria-hidden="true">枝</div>
          <h2 class="mt-5 font-serif text-2xl text-ink-800">树上还没有梅花</h2>
          <p class="mt-2 text-sm text-ink-500">完成一次问事，在结果页点击“存为梅花”。</p>
          <a href="index.html" class="primary-button mt-6">去问一事</a>
        </div>
      </section>
    `;
    clearSlot.innerHTML = "";
    updateTreeHole();
    return;
  }

  const blossoms = entries.map((entry, index) => {
    const position = BLOSSOM_POSITIONS[index % BLOSSOM_POSITIONS.length];
    const layer = Math.floor(index / BLOSSOM_POSITIONS.length);
    const x = Math.min(91, Math.max(8, position[0] + (layer % 3 - 1) * 2.5));
    const y = Math.min(86, Math.max(10, position[1] + (layer % 4 - 1.5) * 2));
    return `
      <button
        type="button"
        data-select="${escapeHTML(entry.id)}"
        class="tree-blossom ${selectedId === entry.id ? "tree-blossom-selected" : ""}"
        style="left: ${x}%; top: ${y}%"
        aria-label="查看${escapeHTML(formatDate(entry.timestamp))}的问题：${escapeHTML(entry.question)}"
        aria-pressed="${selectedId === entry.id}"
      ><span aria-hidden="true">✿</span></button>
    `;
  }).join("");

  body.innerHTML = `
    <div class="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <section class="plum-tree-stage" aria-label="梅树上共有 ${entries.length} 朵归档梅花">
        <svg class="plum-tree-art" viewBox="0 0 900 680" role="img" aria-label="一株生长着归档花朵的梅树">
          <path d="M445 700 C438 590 430 510 465 430 C505 340 568 272 664 190" />
          <path d="M460 445 C375 390 296 323 225 205" />
          <path d="M490 380 C598 365 703 313 798 228" />
          <path d="M408 390 C347 320 324 235 337 135" />
          <path d="M548 322 C590 247 616 174 608 92" />
          <path d="M366 335 C275 345 189 329 100 278" />
          <path d="M609 279 C696 260 764 211 836 145" />
          <path d="M280 300 C245 252 208 225 157 195" />
        </svg>
        ${blossoms}
      </section>
      <aside class="plum-detail" aria-live="polite">
        ${selected ? `
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="result-kicker">${escapeHTML(formatDate(selected.timestamp))}</p>
              <h2 class="mt-2 font-serif text-xl leading-8 text-ink-900">${escapeHTML(selected.question)}</h2>
            </div>
            <button type="button" data-remove="${escapeHTML(selected.id)}" class="quiet-link shrink-0 text-xs text-red-700">删除</button>
          </div>
          <div class="mt-6 grid grid-cols-3 gap-2 border-y border-ink-200 py-5">
            ${miniHexagramHTML("本卦", selected.result.benGua.name, selected.result.benGua.lines)}
            ${miniHexagramHTML("互卦", selected.result.huGua.name, selected.result.huGua.lines)}
            ${miniHexagramHTML("变卦", selected.result.bianGua.name, selected.result.bianGua.lines)}
          </div>
          <section class="mt-6">
            <h3 class="result-kicker">卦象总结</h3>
            <p class="mt-2 text-sm leading-7 text-ink-700">${escapeHTML(getPlumSummary(selected))}</p>
          </section>
          <section class="mt-6 border-l-2 border-jade-500 bg-jade-50/60 px-4 py-3">
            <h3 class="result-kicker">我的祈愿</h3>
            <p class="mt-1 text-sm leading-7 text-ink-700">${escapeHTML(selected.nextStep || "这条旧记录没有留下祈愿。")}</p>
          </section>
        ` : ""}
      </aside>
    </div>
  `;

  clearSlot.innerHTML = `
    <div class="mt-8 flex items-center justify-end border-t border-ink-200 pt-5 text-xs">
      <div class="flex items-center gap-3">
        ${confirmClear ? `<button type="button" id="cancel-clear" class="quiet-link text-ink-500">取消</button>` : ""}
        <button type="button" id="clear-tree" class="quiet-link text-red-700">${confirmClear ? "确认清空整棵梅树" : "清空梅树"}</button>
      </div>
    </div>
  `;

  body.querySelectorAll("[data-select]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedId = button.dataset.select;
      render();
    });
  });
  body.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => remove(button.dataset.remove));
  });
  const clearBtn = document.getElementById("clear-tree");
  if (clearBtn) clearBtn.onclick = () => clearTree();
  const cancelBtn = document.getElementById("cancel-clear");
  if (cancelBtn) cancelBtn.onclick = () => { confirmClear = false; render(); };

  updateTreeHole();
}

async function remove(id) {
  try {
    await deletePlumEntry(id);
    entries = entries.filter((entry) => entry.id !== id);
    if (selectedId === id) selectedId = entries[0]?.id || null;
    treeHoleMounted = false;
    render();
  } catch {
    error = "这朵梅花暂时无法删除，请重试。 ";
    render();
  }
}

async function clearTree() {
  if (!confirmClear) {
    confirmClear = true;
    render();
    return;
  }
  try {
    await clearAllPlumEntries();
    entries = [];
    selectedId = null;
    confirmClear = false;
    treeHoleMounted = false;
    render();
  } catch {
    error = "梅树暂时无法清空，请重试。 ";
    render();
  }
}

async function load() {
  mountShell();
  render();
  try {
    entries = await getPlumEntries();
    selectedId = entries[0]?.id || null;
  } catch {
    error = "梅树暂时无法读取，请刷新后重试。";
  } finally {
    loading = false;
    render();
  }
}

load();

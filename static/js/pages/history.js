import { siteHeaderHTML } from "../site-nav.js";
import { escapeHTML, formatDate, getInterpretation } from "../utils.js";
import { clearAllHistory, deleteHistoryEntry, getHistoryEntries } from "../lib/history-db.js";

const app = document.getElementById("app");
let entries = [];
let selectedId = null;
let loading = true;
let error = "";
let confirmClear = false;

async function load() {
  try {
    entries = await getHistoryEntries();
    selectedId = entries[0]?.id || null;
  } catch {
    error = "历史签文暂时无法读取，请刷新后重试。";
  } finally {
    loading = false;
    render();
  }
}

async function remove(id) {
  try {
    await deleteHistoryEntry(id);
    entries = entries.filter((entry) => entry.id !== id);
    if (selectedId === id) selectedId = entries[0]?.id || null;
    render();
  } catch {
    error = "这条签文暂时无法删除，请重试。 ";
    render();
  }
}

async function clearHistory() {
  if (!confirmClear) {
    confirmClear = true;
    render();
    return;
  }
  try {
    await clearAllHistory();
    entries = [];
    selectedId = null;
    confirmClear = false;
    render();
  } catch {
    error = "历史签文暂时无法清空，请重试。 ";
    render();
  }
}

function render() {
  const selected = entries.find((entry) => entry.id === selectedId) || null;
  let body = "";

  if (loading) {
    body = `<div class="grid min-h-[24rem] place-items-center" aria-busy="true"><p class="text-ink-400 animate-pulse-subtle">正在读取签文…</p></div>`;
  } else if (entries.length === 0) {
    body = `
      <section class="mt-10 grid min-h-[24rem] place-items-center border-y border-ink-200 text-center">
        <div>
          <p class="font-serif text-2xl text-ink-800">还没有历史签文</p>
          <p class="mt-2 text-sm text-ink-500">完成一次问事后，这里会自动留下记录。</p>
          <a href="index.html" class="primary-button mt-6">去问一事</a>
        </div>
      </section>
    `;
  } else {
    const list = entries.map((entry) => `
      <button
        type="button"
        data-select="${escapeHTML(entry.id)}"
        class="w-full border p-4 text-left transition-colors ${selectedId === entry.id ? "border-jade-500 bg-jade-50/60" : "border-ink-200 bg-white/20 hover:border-jade-300"}"
        aria-pressed="${selectedId === entry.id}"
      >
        <p class="line-clamp-2 font-serif text-lg leading-7 text-ink-900">${escapeHTML(entry.question)}</p>
        <p class="mt-2 text-xs text-ink-400">${escapeHTML(formatDate(entry.timestamp))} · ${escapeHTML(entry.result.benGua.name)}</p>
      </button>
    `).join("");

    let detail = "";
    if (selected) {
      const copy = getInterpretation(selected);
      detail = `
        <article class="border border-ink-200 bg-white/20 p-5 sm:p-7" aria-live="polite">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="result-kicker">${escapeHTML(formatDate(selected.timestamp))}</p>
              <h2 class="mt-2 font-serif text-2xl leading-9 text-ink-900">${escapeHTML(selected.question)}</h2>
              <p class="mt-2 text-xs text-ink-400 tabular-nums">取数 ${escapeHTML(selected.groups.join(" · "))}</p>
            </div>
            <button type="button" data-remove="${escapeHTML(selected.id)}" class="quiet-link shrink-0 text-xs text-red-700">删除</button>
          </div>
          <dl class="mt-6 grid grid-cols-3 border-y border-ink-200 py-4 text-center">
            <div><dt class="text-xs text-ink-400">本卦</dt><dd class="mt-1 font-serif text-sm text-ink-800">${escapeHTML(selected.result.benGua.name)}</dd></div>
            <div class="border-x border-ink-200"><dt class="text-xs text-ink-400">互卦</dt><dd class="mt-1 font-serif text-sm text-ink-800">${escapeHTML(selected.result.huGua.name)}</dd></div>
            <div><dt class="text-xs text-ink-400">变卦</dt><dd class="mt-1 font-serif text-sm text-ink-800">${escapeHTML(selected.result.bianGua.name)}</dd></div>
          </dl>
          ${copy ? `
            <section class="mt-6 space-y-4 text-sm leading-7 text-ink-600">
              ${copy.ben ? `<div><h3 class="font-medium text-ink-800">本卦 · ${escapeHTML(selected.result.benGua.name)}</h3><p class="mt-1 whitespace-pre-line">${escapeHTML(copy.ben)}</p></div>` : ""}
              ${copy.hu ? `<div><h3 class="font-medium text-ink-800">互卦 · ${escapeHTML(selected.result.huGua.name)}</h3><p class="mt-1 whitespace-pre-line">${escapeHTML(copy.hu)}</p></div>` : ""}
              ${copy.bian ? `<div><h3 class="font-medium text-ink-800">变卦 · ${escapeHTML(selected.result.bianGua.name)}</h3><p class="mt-1 whitespace-pre-line">${escapeHTML(copy.bian)}</p></div>` : ""}
              ${copy.overall ? `<div class="border-t border-ink-200 pt-4"><h3 class="font-medium text-ink-800">综合解读</h3><p class="mt-1 whitespace-pre-line">${escapeHTML(copy.overall)}</p></div>` : ""}
            </section>
            ${copy.modern ? `<section class="mt-6 border-t border-ink-200 pt-5"><h3 class="result-kicker">当代转译与反思</h3><p class="mt-2 whitespace-pre-line text-sm leading-7 text-ink-600">${escapeHTML(copy.modern)}</p></section>` : ""}
          ` : `<p class="mt-6 text-sm text-ink-400">本次签文尚未生成 AI 解读。</p>`}
        </article>
      `;
    }

    body = `
      <div class="mt-10 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
        <section aria-label="签文列表" class="space-y-3">${list}</section>
        ${detail}
      </div>
    `;
  }

  app.innerHTML = `
    ${siteHeaderHTML({ backHref: "index.html", backLabel: "← 返回", tone: "ink" })}
    <main class="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div class="max-w-2xl">
        <p class="section-kicker">历史签文</p>
        <h1 class="mt-3 font-serif text-3xl font-semibold text-ink-900">每次问事，都留有一签</h1>
        <p class="mt-3 text-sm leading-7 text-ink-500">形成卦象后自动保存，记录问题、取数、卦象与当时生成的解读。${!loading ? ` 当前共 ${entries.length} 签。` : ""}</p>
      </div>
      ${error ? `<p class="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">${escapeHTML(error)}</p>` : ""}
      ${body}
      ${entries.length > 0 ? `
        <div class="mt-8 flex items-center justify-end border-t border-ink-200 pt-5 text-xs">
          <div class="flex items-center gap-3">
            ${confirmClear ? `<button type="button" id="cancel-clear" class="quiet-link text-ink-500">取消</button>` : ""}
            <button type="button" id="clear-history" class="quiet-link text-red-700">${confirmClear ? "确认清空全部签文" : "清空历史签文"}</button>
          </div>
        </div>
      ` : ""}
    </main>
  `;

  app.querySelectorAll("[data-select]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedId = button.dataset.select;
      render();
    });
  });
  app.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => remove(button.dataset.remove));
  });
  const clearBtn = document.getElementById("clear-history");
  if (clearBtn) clearBtn.onclick = () => clearHistory();
  const cancelBtn = document.getElementById("cancel-clear");
  if (cancelBtn) cancelBtn.onclick = () => { confirmClear = false; render(); };
}

load();

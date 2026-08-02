import { siteHeaderHTML } from "../site-nav.js";
import { escapeHTML } from "../utils.js";
import { calculateGua } from "../lib/gua-engine.js";
import { saveHistoryEntry } from "../lib/history-db.js";
import { savePlumEntry } from "../lib/plum-db.js";

const app = document.getElementById("app");
const params = new URLSearchParams(window.location.search);
const groups = [params.get("g0") || "", params.get("g1") || "", params.get("g2") || ""];
const question = sessionStorage.getItem("meishi_current_question") || params.get("q") || "";
const readingId = params.get("rid") || `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

let result = null;
let interpretation = null;
let activeTab = "ben";
let loading = false;
let error = "";
let nextStep = "";
let archiveState = "idle";
let abortController = null;

function paragraphsHTML(text, emphasizeLabels = false) {
  const paragraphs = text.split(/\n+/).map((item) => item.trim()).filter(Boolean);
  return `<div class="space-y-3">${paragraphs.map((paragraph) => {
    const labeled = emphasizeLabels ? paragraph.match(/^(传统象意：|现实含义：)(.*)$/) : null;
    if (labeled) {
      return `<p class="text-base leading-8 text-ink-700 text-pretty"><strong class="font-semibold text-ink-800">${escapeHTML(labeled[1])}</strong>${escapeHTML(labeled[2])}</p>`;
    }
    return `<p class="text-base leading-8 text-ink-700 text-pretty">${escapeHTML(paragraph)}</p>`;
  }).join("")}</div>`;
}

function actionReferenceHTML(text) {
  const lines = text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  const paragraphs = [];
  const actions = [];
  lines.forEach((line) => {
    const action = line.match(/^(?:[-•]|\d+[.、])\s*(.+)$/);
    if (action) actions.push(action[1]);
    else paragraphs.push(line);
  });
  if (actions.length === 0) return paragraphsHTML(text);
  return `<div class="space-y-3">
    ${paragraphs.map((paragraph) => `<p class="text-base leading-8 text-ink-700 text-pretty">${escapeHTML(paragraph)}</p>`).join("")}
    <ul class="list-disc space-y-2 pl-5 text-base leading-8 text-ink-700 marker:text-jade-600">
      ${actions.map((action) => `<li>${escapeHTML(action)}</li>`).join("")}
    </ul>
  </div>`;
}

function hexagramLinesHTML(hexagram, showMoving) {
  return `<div class="space-y-0.5">${[...hexagram.lines].reverse().map((line) => {
    const moving = showMoving && line.isMoving;
    const bar = line.type === "yang"
      ? `<div class="yang-line-bar"></div>`
      : `<div class="yin-line-bars"><div class="yin-line-bar"></div><div class="yin-line-bar"></div></div>`;
    return `<div class="hexagram-line ${moving ? "moving-line" : ""}">
      <span class="w-9 text-right text-xs ${moving ? "font-medium text-jade-700" : "text-ink-400"}">${escapeHTML(line.label)}</span>
      <div class="flex flex-1 justify-center">${bar}</div>
      <span class="w-9 text-left">${moving ? `<span class="moving-indicator" aria-label="动爻"></span>` : ""}</span>
    </div>`;
  }).join("")}</div>`;
}

async function loadInterpretation() {
  if (!result) return;
  if (abortController) abortController.abort();
  abortController = new AbortController();
  loading = true;
  error = "";
  interpretation = null;
  render();
  try {
    const response = await fetch("/api/interpret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: result.question, groups: result.groups }),
      signal: abortController.signal,
    });
    const payload = await response.json();
    if (!response.ok || !payload.success || !payload.data) {
      throw new Error(payload.error || "解读服务暂时不可用");
    }
    interpretation = payload.data;
    saveHistoryEntry(result, payload.data, readingId).catch(() => {});
  } catch (requestError) {
    if (requestError instanceof Error && requestError.name === "AbortError") return;
    error = requestError instanceof Error ? requestError.message : "网络连接失败，请稍后重试";
  } finally {
    if (!abortController.signal.aborted) {
      loading = false;
      render();
    }
  }
}

async function archive() {
  if (!result || !nextStep.trim() || archiveState === "saving" || archiveState === "saved") return;
  archiveState = "saving";
  render();
  try {
    sessionStorage.setItem("meishi_current_wish", nextStep.trim());
    await savePlumEntry(result, interpretation, nextStep);
    archiveState = "saved";
  } catch {
    archiveState = "error";
  }
  render();
}

function renderError(message) {
  app.innerHTML = `
    <main class="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p class="text-sm text-red-700" role="alert">${escapeHTML(message || "无法读取本次卦象")}</p>
        <button type="button" id="back-home" class="primary-button mt-6">返回问事</button>
      </div>
    </main>
  `;
  document.getElementById("back-home").onclick = () => { window.location.href = "index.html"; };
}

function render() {
  if (!result) {
    renderError(error);
    return;
  }

  const tabs = [
    { key: "ben", label: "本卦", value: result.benGua },
    { key: "hu", label: "互卦", value: result.huGua },
    { key: "bian", label: "变卦", value: result.bianGua },
  ];
  const current = tabs.find((tab) => tab.key === activeTab).value;

  const tabsHTML = tabs.map((tab) => `
    <button
      type="button"
      data-tab="${tab.key}"
      class="min-w-0 border-r border-ink-200 px-2 py-5 text-center last:border-r-0 sm:px-6 ${activeTab === tab.key ? "bg-jade-50/70" : "hover:bg-white/40"}"
      aria-pressed="${activeTab === tab.key}"
    >
      <span class="block text-xs text-ink-400">${tab.label}</span>
      <span class="mt-2 block font-serif text-lg text-ink-900 sm:text-xl">${escapeHTML(tab.value.name)}</span>
      <span class="mt-2 flex flex-col items-center gap-0.5 text-base leading-none text-ink-400" aria-label="上卦${tab.value.trigrams.upper.name}，下卦${tab.value.trigrams.lower.name}">
        <span aria-hidden="true">${tab.value.trigrams.upper.unicode}</span>
        <span aria-hidden="true">${tab.value.trigrams.lower.unicode}</span>
      </span>
    </button>
  `).join("");

  let analysisHTML = "";
  if (loading) {
    analysisHTML = `
      <div class="mt-6 border-y border-ink-200 py-10 text-center" aria-busy="true" aria-live="polite">
        <p class="font-serif text-lg text-ink-600 animate-pulse-subtle">正在结合卦象生成解读…</p>
      </div>
    `;
  } else if (error) {
    analysisHTML = `
      <div class="service-notice mt-6" role="alert">
        <div><p class="font-medium text-ink-800">解读暂未生成</p><p class="mt-1 text-sm text-ink-500">${escapeHTML(error)}</p></div>
        <button type="button" id="retry" class="quiet-retry">重新解读</button>
      </div>
    `;
  } else if (interpretation) {
    analysisHTML = `
      <div class="mt-6 animate-fade-in-up">
        <div class="reading-section">
          <h3 class="result-kicker">卦象解读</h3>
          <div class="space-y-6">
            <div class="mt-5 border-l-2 border-jade-500 bg-jade-50/60 px-4 py-3">
              <p class="text-base font-medium text-ink-800">体 ${escapeHTML(result.ti.name)}（${escapeHTML(result.ti.element)}） · 用 ${escapeHTML(result.yong.name)}（${escapeHTML(result.yong.element)}） · ${escapeHTML(result.tiYongRelation)}</p>
              <p class="mt-1 text-base leading-8 text-ink-600">${escapeHTML(result.elementInteraction)}</p>
            </div>
            ${[
              ["本卦", result.benGua.name, interpretation.benGuaInterpretation],
              ["互卦", result.huGua.name, interpretation.huGuaInterpretation],
              ["变卦", result.bianGua.name, interpretation.bianGuaInterpretation],
            ].map(([kind, name, text]) => `
              <div>
                <h4 class="text-base font-medium text-ink-800">${kind} · ${escapeHTML(name)}</h4>
                <div class="mt-2">${paragraphsHTML(text, true)}</div>
              </div>
            `).join("")}
            <div class="border-t border-ink-200 pt-5">
              <h4 class="text-base font-medium text-ink-800">综合解读</h4>
              <div class="mt-2">${paragraphsHTML(interpretation.overallInterpretation)}</div>
            </div>
          </div>
        </div>
        <div class="reading-section border-b border-ink-200">
          <h3 class="result-kicker">行动参考</h3>
          ${actionReferenceHTML(interpretation.modernReflection)}
        </div>
      </div>
    `;
  }

  const archiveDisabled = !nextStep.trim() || archiveState === "saving" || archiveState === "saved";
  const archiveLabel = archiveState === "saving" ? "正在保存…" : archiveState === "saved" ? "已保存卦象" : "保存卦象";
  const archiveTitle = !nextStep.trim() ? "请先写下给自己的祝愿" : "";
  const viewTreeEnabled = archiveState === "saved";
  const viewTreeHref = encodeURI("还愿/还愿.html");
  const statusText = archiveState === "saved"
    ? "你写给自己的美好祝愿，已经化作梅树上属于你的一朵花。"
    : archiveState === "error"
      ? "保存失败，请稍后再试。"
      : "";

  app.innerHTML = `
    <div class="result-page">
      <div class="page-atmosphere result-atmosphere" aria-hidden="true"></div>
      <div class="atmosphere-content">
        ${siteHeaderHTML({ backHref: "index.html", backLabel: "← 返回", tone: "ink" })}
        <main class="result-main">
          <div class="result-shell">
            <div class="mb-8">
              <p class="result-kicker question-kicker mb-3">占问问题</p>
              <div class="question-panel">
                <h1 class="font-serif text-2xl leading-10 text-ink-900 text-balance">${escapeHTML(result.question)}</h1>
                <p class="mt-2 text-sm text-ink-400 tabular-nums">取数 ${escapeHTML(result.groups.join(" · "))}</p>
              </div>
            </div>

            <section aria-labelledby="gua-step-title" class="animate-fade-in-up">
              <h2 id="gua-step-title" class="step-title">第三步 · 解卦</h2>
              <div class="mt-5 grid grid-cols-3 border-y border-ink-200">${tabsHTML}</div>
              <div class="grid gap-8 border-b border-ink-200 py-8 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
                <div class="text-center md:border-r md:border-ink-200 md:pr-12">
                  <h3 class="calligraphy text-xl font-bold text-ink-800">${escapeHTML(current.name)}</h3>
                  <p class="mt-1 text-xs text-ink-400">第${current.index}卦${activeTab === "ben" ? ` · 第${result.movingLine}爻动` : ""}</p>
                  <div class="mt-4 flex items-center justify-center gap-6 text-4xl">
                    <div><span aria-hidden="true">${current.trigrams.upper.unicode}</span><p class="mt-1 text-xs text-ink-400">上${escapeHTML(current.trigrams.upper.name)}</p></div>
                    <div><span aria-hidden="true">${current.trigrams.lower.unicode}</span><p class="mt-1 text-xs text-ink-400">下${escapeHTML(current.trigrams.lower.name)}</p></div>
                  </div>
                </div>
                <div>
                  <p class="mb-3 text-xs text-ink-400">六爻自下而上排列；本卦动爻以绿色标示</p>
                  ${hexagramLinesHTML(current, activeTab === "ben")}
                </div>
              </div>
            </section>

            <section aria-labelledby="reflection-step-title" class="pt-10">
              <h2 id="reflection-step-title" class="step-title">第四步 · 分析</h2>
              ${analysisHTML}
            </section>

            <section aria-labelledby="next-step-title" class="mt-12 pt-10">
              <h2 id="next-step-title" class="step-title">第五步 · 许愿</h2>
              <p class="mt-4 font-serif text-xl font-semibold text-ink-900">给自己一句美好的祝愿吧</p>
              <p id="next-step-guide" class="mt-2 text-sm leading-7 text-ink-500">写下此刻想送给自己的祝愿，也可以留下一件愿意去做的小事，让它随这次问事开成一朵梅花。</p>
              <label for="next-step" class="sr-only">给自己的祝愿</label>
              <textarea
                id="next-step"
                ${archiveState === "saved" ? "disabled" : ""}
                required
                aria-required="true"
                aria-describedby="next-step-guide next-step-help next-step-count"
                maxlength="200"
                rows="3"
                placeholder="愿我……"
                class="paper-input question-input mt-5 text-base"
              >${escapeHTML(nextStep)}</textarea>
              <div class="mt-2 flex items-start justify-between gap-4 text-xs text-ink-400">
                <span id="next-step-help">写下这份祝愿，让你的梅树开出属于自己的花。</span>
                <span id="next-step-count" class="shrink-0 tabular-nums">${nextStep.length} / 200</span>
              </div>
              <div class="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="button" id="archive" ${archiveDisabled ? "disabled" : ""} class="primary-button flex-1" ${archiveTitle ? `title="${archiveTitle}"` : ""}>${archiveLabel}</button>
                <a
                  href="${viewTreeHref}"
                  id="view-tree"
                  class="secondary-button flex-1${viewTreeEnabled ? "" : " is-disabled"}"
                  ${viewTreeEnabled ? "" : 'aria-disabled="true" tabindex="-1"'}
                  title="${viewTreeEnabled ? "查看梅树" : "请先保存卦象"}"
                >查看梅树</a>
              </div>
              <p class="mt-3 text-sm ${archiveState === "error" ? "text-red-700" : "text-jade-700"}" role="status" aria-live="polite">${statusText}</p>
            </section>

            <footer class="mt-12 border-t border-ink-200 py-7 text-center text-xs leading-6 text-ink-400">
              梅事仅作传统文化体验与自我观照，内容由 AI 生成，不构成预测或专业建议。
            </footer>
          </div>
        </main>
      </div>
    </div>
  `;

  app.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      render();
    });
  });
  const retry = document.getElementById("retry");
  if (retry) retry.onclick = () => { loadInterpretation(); };
  const nextStepEl = document.getElementById("next-step");
  nextStepEl.addEventListener("input", () => {
    nextStep = nextStepEl.value;
    sessionStorage.setItem("meishi_current_wish", nextStep.trim());
    if (archiveState === "error") archiveState = "idle";
    document.getElementById("next-step-count").textContent = `${nextStep.length} / 200`;
    const archiveBtn = document.getElementById("archive");
    archiveBtn.disabled = !nextStep.trim() || archiveState === "saving" || archiveState === "saved";
    archiveBtn.title = !nextStep.trim() ? "请先写下给自己的祝愿" : "";
  });
  document.getElementById("archive").onclick = () => { archive(); };
  const viewTree = document.getElementById("view-tree");
  if (viewTree && !viewTreeEnabled) {
    viewTree.addEventListener("click", (event) => event.preventDefault());
  }
}

try {
  result = calculateGua(question, groups[0], groups[1], groups[2]);
  saveHistoryEntry(result, null, readingId).catch(() => {});
  render();
  loadInterpretation();
} catch (calculationError) {
  error = calculationError instanceof Error ? calculationError.message : "起卦计算出错";
  renderError(error);
}

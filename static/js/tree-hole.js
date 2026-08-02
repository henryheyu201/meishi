import { escapeHTML, formatDate, firstSentence } from "./utils.js";
import { clearTreeHoleState, getTreeHoleState, saveTreeHoleState } from "./lib/tree-hole-db.js";

const MAX_CONTEXT = 20;

function getSummary(entry) {
  const interpretation = entry.interpretation;
  return interpretation?.plumSummary?.trim() || firstSentence(interpretation?.overallInterpretation || "", 100);
}

function toContext(entry) {
  return {
    id: entry.id,
    date: formatDate(entry.timestamp, { month: "short", day: "numeric" }),
    question: entry.question,
    minimumAction: entry.nextStep.trim(),
    gua: {
      ben: entry.result.benGua.name,
      hu: entry.result.huGua.name,
      bian: entry.result.bianGua.name,
    },
    summary: getSummary(entry),
    overallInterpretation: (entry.interpretation?.overallInterpretation || "").slice(0, 700),
    actionReference: (entry.interpretation?.modernReflection || "").slice(0, 700),
  };
}

export function createTreeHole(container, entries) {
  let messages = [];
  let selectedIds = [];
  let message = "";
  let sending = false;
  let loading = true;
  let consentGranted = false;
  let consentChecked = false;
  let selectorOpen = false;
  let confirmClear = false;
  let error = "";

  const usableEntries = () => entries.filter((entry) => entry.nextStep.trim());
  const selectedEntries = () => usableEntries().filter((entry) => selectedIds.includes(entry.id));

  async function persist(nextMessages, nextIds) {
    try {
      await saveTreeHoleState(nextMessages, nextIds);
    } catch {
      error = "对话已显示，但暂时无法保存到当前浏览器。";
    }
  }

  async function init() {
    try {
      const [state, hasConsent] = await Promise.all([
        getTreeHoleState(),
        Promise.resolve(window.localStorage.getItem("meishi_tree_hole_ai_consent") === "true"),
      ]);
      messages = state.messages;
      const available = new Set(usableEntries().map((entry) => entry.id));
      const remembered = state.selectedPlumIds.filter((id) => available.has(id)).slice(0, MAX_CONTEXT);
      selectedIds = remembered.length ? remembered : usableEntries().slice(0, MAX_CONTEXT).map((entry) => entry.id);
      consentGranted = hasConsent;
    } catch {
      error = "树洞暂时无法读取，请刷新后重试。";
    } finally {
      loading = false;
      render();
    }
  }

  function toggleSelected(id) {
    if (selectedIds.includes(id)) {
      selectedIds = selectedIds.filter((value) => value !== id);
    } else if (selectedIds.length < MAX_CONTEXT) {
      selectedIds = [...selectedIds, id];
    }
    error = "";
    void persist(messages, selectedIds);
    render();
  }

  function grantConsent() {
    window.localStorage.setItem("meishi_tree_hole_ai_consent", "true");
    consentGranted = true;
    render();
  }

  async function send() {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || sending || !consentGranted || selectedEntries().length === 0) return;
    const userMessage = {
      id: `tree_user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      role: "user",
      content: trimmedMessage,
      timestamp: Date.now(),
    };
    const nextMessages = [...messages, userMessage];
    messages = nextMessages;
    message = "";
    sending = true;
    error = "";
    render();
    try {
      const response = await fetch("/api/tree-hole/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmedMessage,
          history: nextMessages.slice(0, -1).slice(-12).map(({ role, content }) => ({ role, content })),
          plums: selectedEntries().map(toContext),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success || !payload.data?.reply) {
        throw new Error(payload.error || "树洞暂时无法回复，请稍后再试");
      }
      const assistantMessage = {
        id: `tree_assistant_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        role: "assistant",
        content: payload.data.reply,
        timestamp: Date.now(),
      };
      messages = [...nextMessages, assistantMessage];
      await persist(messages, selectedIds);
    } catch (requestError) {
      error = requestError instanceof Error ? requestError.message : "树洞暂时无法回复，请稍后再试";
      await persist(nextMessages, selectedIds);
    } finally {
      sending = false;
      render();
    }
  }

  async function clearConversation() {
    if (!confirmClear) {
      confirmClear = true;
      render();
      return;
    }
    try {
      await clearTreeHoleState();
      messages = [];
      confirmClear = false;
      error = "";
      render();
    } catch {
      error = "树洞对话暂时无法清空，请重试。";
      render();
    }
  }

  function render() {
    const usable = usableEntries();
    const selected = selectedEntries();
    let body = "";

    if (loading) {
      body = `<div class="mt-6 min-h-20 py-6 text-sm text-ink-400" aria-busy="true">正在读取树洞…</div>`;
    } else if (usable.length === 0) {
      body = `<p class="mt-6 border-l-2 border-ink-300 py-1 pl-4 text-sm leading-7 text-ink-500">先留下带有最小行动的梅花，树洞才有可以陪你回看的内容。</p>`;
    } else if (!consentGranted) {
      body = `
        <div class="mt-6 max-w-2xl border border-ink-200 bg-white/20 p-5 sm:p-6">
          <p class="text-sm leading-7 text-ink-600">树洞会参考你选择的记录，并把这些内容与本次对话发送给 AI。对话只保存在当前浏览器。</p>
          <label class="mt-5 flex items-start gap-3 text-sm leading-6 text-ink-700">
            <input type="checkbox" id="tree-consent" ${consentChecked ? "checked" : ""} class="mt-1 size-4 accent-jade-600" />
            <span>我同意将所选记录与本次对话发送给 AI，并知悉结果仅供传统文化体验与自我观照参考。</span>
          </label>
          <button type="button" id="start-chat" ${consentChecked ? "" : "disabled"} class="primary-button mt-5">开始对话</button>
        </div>
      `;
    } else {
      const records = entries.map((entry) => {
        const usableEntry = Boolean(entry.nextStep.trim());
        const isSelected = selectedIds.includes(entry.id);
        return `
          <label class="flex items-start gap-3 border p-3 text-left ${usableEntry ? "border-ink-200 hover:border-jade-400" : "border-ink-100 opacity-50"}">
            <input
              type="checkbox"
              data-toggle="${escapeHTML(entry.id)}"
              ${isSelected ? "checked" : ""}
              ${!usableEntry || (!isSelected && selectedIds.length >= MAX_CONTEXT) ? "disabled" : ""}
              class="mt-1 size-4 accent-jade-600"
              aria-label="参考${escapeHTML(formatDate(entry.timestamp, { month: "short", day: "numeric" }))}的问题：${escapeHTML(entry.question)}"
            />
            <span class="min-w-0">
              <span class="block text-xs text-ink-400">${escapeHTML(formatDate(entry.timestamp, { month: "short", day: "numeric" }))} · ${escapeHTML(entry.result.benGua.name)}</span>
              <span class="mt-1 block line-clamp-2 text-sm leading-6 text-ink-700">${escapeHTML(entry.question)}</span>
              ${!usableEntry ? `<span class="mt-1 block text-xs text-ink-400">未记录最小行动</span>` : ""}
            </span>
          </label>
        `;
      }).join("");

      const chatMessages = messages.length === 0
        ? `<p class="grid min-h-[16rem] place-items-center text-sm text-ink-400">梅子在，慢慢说。</p>`
        : messages.map((item) => `
            <div class="flex ${item.role === "user" ? "justify-end" : "justify-start"}">
              <p class="max-w-[min(88%,38rem)] whitespace-pre-line px-4 py-3 text-sm leading-7 ${item.role === "user" ? "bg-jade-100 text-ink-800" : "border-l-2 border-jade-500 bg-jade-50/60 text-ink-700"}">${escapeHTML(item.content)}</p>
            </div>
          `).join("");

      body = `
        <div id="tree-hole-records" ${selectorOpen ? "" : "hidden"} class="mt-6 border-y border-ink-200 py-5">
          <div class="flex items-center justify-between gap-4">
            <p class="text-sm text-ink-600">选择本次聊天要参考的记录，最多20条。</p>
            <span class="shrink-0 text-xs tabular-nums text-ink-400">已选 ${selected.length}</span>
          </div>
          <div class="mt-4 grid gap-2 sm:grid-cols-2">${records}</div>
        </div>
        <div class="mt-6 border border-ink-200 bg-white/20">
          <div id="tree-hole-scroll" class="tree-hole-messages min-h-[18rem] max-h-[34rem] space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-busy="${sending}">
            ${chatMessages}
            ${sending ? `<p class="text-sm text-ink-400 animate-pulse-subtle" role="status">正在回复…</p>` : ""}
          </div>
          ${error ? `<p class="border-t border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">${escapeHTML(error)}</p>` : ""}
          <div class="border-t border-ink-200 p-4 sm:p-6">
            <label for="tree-hole-message" class="sr-only">树洞消息</label>
            <textarea
              id="tree-hole-message"
              maxlength="500"
              rows="3"
              placeholder="说说你现在在想什么"
              class="paper-input text-base"
              ${sending || selected.length === 0 ? "disabled" : ""}
              aria-describedby="tree-hole-message-count"
            >${escapeHTML(message)}</textarea>
            <div class="mt-2 flex items-center justify-between gap-4 text-xs text-ink-400">
              <span>本次参考 ${selected.length} 条记录</span>
              <span id="tree-hole-message-count" class="tabular-nums">${message.length} / 500</span>
            </div>
            <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" id="clear-chat" class="quiet-link text-left text-xs text-red-700">${confirmClear ? "确认清空对话" : "清空对话"}</button>
              <button type="button" id="send-chat" ${!message.trim() || sending || selected.length === 0 ? "disabled" : ""} class="primary-button sm:min-w-32">${sending ? "回复中…" : "发送"}</button>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <section id="tree-hole" aria-labelledby="tree-hole-title" class="mt-14 border-t border-ink-200 pt-10">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="section-kicker">树洞</p>
            <h2 id="tree-hole-title" class="mt-2 font-serif text-2xl font-semibold text-ink-900">和这棵梅花树的精灵梅子聊一聊吧</h2>
          </div>
          ${!loading && usable.length > 0 ? `
            <button type="button" id="toggle-records" class="secondary-button min-h-0 px-4 py-2 text-sm" aria-expanded="${selectorOpen}" aria-controls="tree-hole-records">
              参考记录 ${selectedEntries().length} / ${usable.length}
            </button>
          ` : ""}
        </div>
        ${body}
      </section>
    `;

    const consent = document.getElementById("tree-consent");
    if (consent) {
      consent.onchange = (event) => {
        consentChecked = event.target.checked;
        document.getElementById("start-chat").disabled = !consentChecked;
      };
    }
    const start = document.getElementById("start-chat");
    if (start) start.onclick = grantConsent;
    const toggle = document.getElementById("toggle-records");
    if (toggle) toggle.onclick = () => { selectorOpen = !selectorOpen; render(); };
    container.querySelectorAll("[data-toggle]").forEach((input) => {
      input.addEventListener("change", () => toggleSelected(input.dataset.toggle));
    });
    const textarea = document.getElementById("tree-hole-message");
    if (textarea) {
      textarea.oninput = () => {
        message = textarea.value;
        document.getElementById("tree-hole-message-count").textContent = `${message.length} / 500`;
        document.getElementById("send-chat").disabled = !message.trim() || sending || selectedEntries().length === 0;
      };
      textarea.onkeydown = (event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          void send();
        }
      };
    }
    const sendBtn = document.getElementById("send-chat");
    if (sendBtn) sendBtn.onclick = () => void send();
    const clearBtn = document.getElementById("clear-chat");
    if (clearBtn) clearBtn.onclick = () => void clearConversation();

    const scroll = document.getElementById("tree-hole-scroll");
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }

  init();
}

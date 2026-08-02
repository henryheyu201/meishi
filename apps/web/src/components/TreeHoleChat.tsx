"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clearTreeHoleMessages, getTreeHoleState, saveTreeHoleState } from "@/lib/tree-hole-db";
import type { PlumEntry, TreeHoleMessage } from "@/lib/types";

const MAX_CONTEXT = 20;

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

function firstSentence(text: string) {
  const sentence = text.split(/(?<=[。！？])/)[0]?.trim() || text.trim();
  return sentence.length > 100 ? `${sentence.slice(0, 100)}…` : sentence;
}

function getSummary(entry: PlumEntry) {
  const interpretation = entry.interpretation;
  return interpretation?.plumSummary?.trim() || firstSentence(interpretation?.overallInterpretation || "");
}

function toContext(entry: PlumEntry) {
  return {
    id: entry.id,
    date: formatDate(entry.timestamp),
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

type TreeHoleChatProps = { entries: PlumEntry[] };

export default function TreeHoleChat({ entries }: TreeHoleChatProps) {
  const [messages, setMessages] = useState<TreeHoleMessage[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [consentGranted, setConsentGranted] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState("");
  const [chatLogReady, setChatLogReady] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const entrySignature = entries.map((entry) => entry.id).join(",");

  const usableEntries = useMemo(
    () => entries.filter((entry) => entry.nextStep.trim()),
    [entries]
  );
  const selectedEntries = useMemo(
    () => usableEntries.filter((entry) => selectedIds.includes(entry.id)),
    [selectedIds, usableEntries]
  );

  useEffect(() => {
    let active = true;
    getTreeHoleState().then((state) => {
      if (!active) return;
      setMessages(state.messages);
      const available = new Set(usableEntries.map((entry) => entry.id));
      const remembered = state.selectedPlumIds.filter((id) => available.has(id)).slice(0, MAX_CONTEXT);
      setSelectedIds(
        state.hasSavedState
          ? remembered
          : usableEntries.slice(0, MAX_CONTEXT).map((entry) => entry.id)
      );
      setConsentGranted(false);
      setLoading(false);
    }).catch(() => {
      if (active) {
        setError("树洞暂时无法读取，请刷新后重试。");
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [entrySignature, usableEntries]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, sending]);

  useEffect(() => {
    if (!consentGranted) {
      setChatLogReady(false);
      return;
    }
    const frame = window.requestAnimationFrame(() => setChatLogReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, [consentGranted]);

  const persist = useCallback(async (nextMessages: TreeHoleMessage[], nextIds: string[]) => {
    try {
      await saveTreeHoleState(nextMessages, nextIds);
    } catch {
      setError("对话已显示，但暂时无法保存到当前浏览器。");
    }
  }, []);

  const toggleSelected = (id: string) => {
    setSelectedIds((current) => {
      const next = current.includes(id)
        ? current.filter((value) => value !== id)
        : current.length >= MAX_CONTEXT ? current : [...current, id];
      void persist(messages, next);
      return next;
    });
    setConsentChecked(false);
    setError("");
  };

  const grantConsent = () => {
    setConsentGranted(true);
    setConsentChecked(false);
  };

  const send = async () => {
    const trimmedMessage = message.trim();
    if (
      !trimmedMessage ||
      sending ||
      !consentGranted ||
      !consentChecked ||
      selectedEntries.length === 0
    ) return;
    const userMessage: TreeHoleMessage = {
      id: `tree_user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      role: "user",
      content: trimmedMessage,
      timestamp: Date.now(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setMessage("");
    setSending(true);
    setConsentChecked(false);
    setConfirmClear(false);
    setError("");
    try {
      const response = await fetch("/api/tree-hole/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmedMessage,
          history: messages.slice(-12).map(({ role, content }) => ({ role, content })),
          plums: selectedEntries.map(toContext),
        }),
      });
      const payload = await response.json().catch(() => null) as {
        success?: boolean;
        data?: { reply?: unknown };
        error?: unknown;
      } | null;
      const reply = payload?.data?.reply;
      if (!response.ok || !payload?.success || typeof reply !== "string" || !reply.trim()) {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "树洞暂时无法回复，请稍后再试"
        );
      }
      const assistantMessage: TreeHoleMessage = {
        id: `tree_assistant_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        role: "assistant",
        content: reply.trim(),
        timestamp: Date.now(),
      };
      const completedMessages = [...nextMessages, assistantMessage];
      setMessages(completedMessages);
      await persist(completedMessages, selectedIds);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "树洞暂时无法回复，请稍后再试");
      await persist(nextMessages, selectedIds);
    } finally {
      setSending(false);
    }
  };

  const clearConversation = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    try {
      await clearTreeHoleMessages(selectedIds);
      setMessages([]);
      setConsentChecked(false);
      setConfirmClear(false);
      setError("");
    } catch {
      setError("树洞对话暂时无法清空，请重试。");
    }
  };

  return (
    <section id="tree-hole" aria-labelledby="tree-hole-title" className="mt-14 border-t border-ink-200 pt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">树洞</p>
          <h2 id="tree-hole-title" className="mt-2 font-serif text-2xl font-semibold text-ink-900">和这棵梅花树的精灵梅子聊一聊吧</h2>
        </div>
        {!loading && consentGranted && usableEntries.length > 0 && (
          <button
            type="button"
            className="secondary-button min-h-0 px-4 py-2 text-sm"
            aria-expanded={selectorOpen}
            aria-controls="tree-hole-records"
            onClick={() => setSelectorOpen((open) => !open)}
          >
            参考记录 {selectedEntries.length} / {usableEntries.length}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 min-h-20 py-6 text-sm text-ink-400" aria-busy="true">正在读取树洞…</div>
      ) : usableEntries.length === 0 ? (
        <p className="mt-6 border-l-2 border-ink-300 py-1 pl-4 text-sm leading-7 text-ink-500">先留下带有行动或祈愿的梅花，树洞才有可以陪你回看的内容。</p>
      ) : !consentGranted ? (
        <div className="mt-6 max-w-2xl border border-ink-200 bg-white/20 p-5 sm:p-6">
          <p className="text-sm leading-7 text-ink-600">树洞会参考你选择的记录，并把这些内容与本次对话发送给 AI。对话只保存在当前浏览器；开始后，每次发送仍需单独确认。</p>
          <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-ink-700">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(event) => setConsentChecked(event.target.checked)}
              className="mt-1 size-4 accent-jade-600"
            />
            <span>我同意将所选记录与本次对话发送给 AI，并知悉结果仅供传统文化体验与自我观照参考。</span>
          </label>
          <button type="button" onClick={grantConsent} disabled={!consentChecked} className="primary-button mt-5">
            开始对话
          </button>
        </div>
      ) : (
        <>
          <div
            id="tree-hole-records"
            hidden={!selectorOpen}
            className="mt-6 border-y border-ink-200 py-5"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-600">选择本次聊天要参考的记录，最多20条。</p>
              <span className="shrink-0 text-xs tabular-nums text-ink-400">已选 {selectedEntries.length}</span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {entries.map((entry) => {
                const usable = Boolean(entry.nextStep.trim());
                const selected = selectedIds.includes(entry.id);
                return (
                  <label key={entry.id} className={`flex items-start gap-3 border p-3 text-left ${usable ? "border-ink-200 hover:border-jade-400" : "border-ink-100 opacity-50"}`}>
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={!usable || (!selected && selectedIds.length >= MAX_CONTEXT)}
                      onChange={() => toggleSelected(entry.id)}
                      className="mt-1 size-4 accent-jade-600"
                      aria-label={`参考${formatDate(entry.timestamp)}的问题：${entry.question}`}
                    />
                    <span className="min-w-0">
                      <span className="block text-xs text-ink-400">{formatDate(entry.timestamp)} · {entry.result.benGua.name}</span>
                      <span className="mt-1 block line-clamp-2 text-sm leading-6 text-ink-700">{entry.question}</span>
                      {!usable && <span className="mt-1 block text-xs text-ink-400">未记录行动或祈愿</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border border-ink-200 bg-white/20">
            <div
              ref={scrollRef}
              className="tree-hole-messages min-h-[18rem] max-h-[34rem] space-y-4 overflow-y-auto p-4 sm:p-6"
              role="log"
              aria-live={chatLogReady ? "polite" : "off"}
              aria-relevant="additions"
              aria-busy={sending}
            >
              {messages.length === 0 ? (
                <p className="grid min-h-[16rem] place-items-center text-sm text-ink-400">梅子在，慢慢说。</p>
              ) : messages.map((item) => (
                <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                  <p className={`max-w-[min(88%,38rem)] whitespace-pre-line px-4 py-3 text-sm leading-7 ${item.role === "user" ? "bg-jade-100 text-ink-800" : "border-l-2 border-jade-500 bg-jade-50/60 text-ink-700"}`}>
                    <span className="sr-only">{item.role === "user" ? "你：" : "梅子："}</span>
                    {item.content}
                  </p>
                </div>
              ))}
              {sending && <p className="text-sm text-ink-400 animate-pulse-subtle" role="status">正在回复…</p>}
            </div>
            <div className="border-t border-ink-200 p-4 sm:p-6">
              <label htmlFor="tree-hole-message" className="sr-only">树洞消息</label>
              <textarea
                id="tree-hole-message"
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setConsentChecked(false);
                  setConfirmClear(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault();
                    void send();
                  }
                }}
                maxLength={500}
                rows={3}
                placeholder="说说你现在在想什么"
                className="paper-input text-base"
                disabled={sending || selectedEntries.length === 0}
                aria-describedby="tree-hole-message-count"
              />
              <div className="mt-2 flex items-center justify-between gap-4 text-xs text-ink-400">
                <span>本次参考 {selectedEntries.length} 条记录</span>
                <span id="tree-hole-message-count" className="tabular-nums">{message.length} / 500</span>
              </div>
              <label className="mt-4 flex items-start gap-3 text-sm leading-6 text-ink-600">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(event) => setConsentChecked(event.target.checked)}
                  disabled={sending}
                  className="mt-1 size-4 shrink-0 accent-jade-600"
                />
                <span>我同意本次将所选记录、最近对话与这条消息发送给 AI；发送后需再次确认。</span>
              </label>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={clearConversation}
                  disabled={sending || messages.length === 0}
                  className="quiet-link text-left text-xs text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {confirmClear ? "确认清空对话" : "清空对话"}
                </button>
                <button
                  type="button"
                  onClick={() => void send()}
                  disabled={!message.trim() || !consentChecked || sending || selectedEntries.length === 0}
                  className="primary-button sm:min-w-32"
                >
                  {sending ? "回复中…" : "发送"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

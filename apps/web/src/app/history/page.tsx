"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { clearAllHistory, deleteHistoryEntry, getHistoryEntries } from "@/lib/history-db";
import type { AIInterpretation, HistoryEntry } from "@/lib/types";

type StoredInterpretation = Partial<AIInterpretation> & {
  overallInterpretation?: string;
  traditionalInterpretation?: string;
  judgment?: string;
  development?: string;
  advice?: string;
};

function getInterpretation(entry: HistoryEntry) {
  const value = entry.interpretation as StoredInterpretation | null;
  if (!value) return null;
  return {
    ben: value.benGuaInterpretation || "",
    hu: value.huGuaInterpretation || "",
    bian: value.bianGuaInterpretation || "",
    overall: value.overallInterpretation || value.traditionalInterpretation || value.judgment || "",
    modern: value.modernReflection || [value.development, value.advice].filter(Boolean).join("\n") || "",
  };
}

function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    getHistoryEntries()
      .then((items) => {
        setEntries(items);
        setSelectedId(items[0]?.id || null);
      })
      .catch(() => setError("历史签文暂时无法读取，请刷新后重试。"))
      .finally(() => setLoading(false));
  }, []);

  const selected = useMemo(
    () => entries.find((entry) => entry.id === selectedId) || null,
    [entries, selectedId]
  );

  const remove = async (id: string) => {
    try {
      await deleteHistoryEntry(id);
      setEntries((current) => {
        const next = current.filter((entry) => entry.id !== id);
        setSelectedId((value) => value === id ? next[0]?.id || null : value);
        return next;
      });
    } catch {
      setError("这条签文暂时无法删除，请重试。 ");
    }
  };

  const clearHistory = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    try {
      await clearAllHistory();
      setEntries([]);
      setSelectedId(null);
      setConfirmClear(false);
    } catch {
      setError("历史签文暂时无法清空，请重试。 ");
    }
  };

  return (
    <div className="flow-page min-h-dvh">
      <header className="border-b border-ink-200/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="quiet-link text-sm">← 返回问事</Link>
          <BrandMark compact />
          <span className="text-sm text-ink-400">{entries.length} 签</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="max-w-2xl">
          <p className="section-kicker">历史签文</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink-900">每次问事，都留有一签</h1>
          <p className="mt-3 text-sm leading-7 text-ink-500">形成卦象后自动保存，记录问题、取数、卦象与当时生成的解读。</p>
        </div>

        {error && <p className="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

        {loading ? (
          <div className="grid min-h-[24rem] place-items-center" aria-busy="true"><p className="text-ink-400 animate-pulse-subtle">正在读取签文…</p></div>
        ) : entries.length === 0 ? (
          <section className="mt-10 grid min-h-[24rem] place-items-center border-y border-ink-200 text-center">
            <div>
              <p className="font-serif text-2xl text-ink-800">还没有历史签文</p>
              <p className="mt-2 text-sm text-ink-500">完成一次问事后，这里会自动留下记录。</p>
              <Link href="/" className="primary-button mt-6">去问一事</Link>
            </div>
          </section>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
            <section aria-label="签文列表" className="space-y-3">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full border p-4 text-left transition-colors ${selectedId === entry.id ? "border-jade-500 bg-jade-50/60" : "border-ink-200 bg-white/20 hover:border-jade-300"}`}
                  aria-pressed={selectedId === entry.id}
                >
                  <p className="line-clamp-2 font-serif text-lg leading-7 text-ink-900">{entry.question}</p>
                  <p className="mt-2 text-xs text-ink-400">{formatDate(entry.timestamp)} · {entry.result.benGua.name}</p>
                </button>
              ))}
            </section>

            {selected && (() => {
              const copy = getInterpretation(selected);
              return (
                <article className="border border-ink-200 bg-white/20 p-5 sm:p-7" aria-live="polite">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="result-kicker">{formatDate(selected.timestamp)}</p>
                      <h2 className="mt-2 font-serif text-2xl leading-9 text-ink-900">{selected.question}</h2>
                      <p className="mt-2 text-xs text-ink-400 tabular-nums">取数 {selected.groups.join(" · ")}</p>
                    </div>
                    <button type="button" onClick={() => remove(selected.id)} className="quiet-link shrink-0 text-xs text-red-700">删除</button>
                  </div>

                  <dl className="mt-6 grid grid-cols-3 border-y border-ink-200 py-4 text-center">
                    <div><dt className="text-xs text-ink-400">本卦</dt><dd className="mt-1 font-serif text-sm text-ink-800">{selected.result.benGua.name}</dd></div>
                    <div className="border-x border-ink-200"><dt className="text-xs text-ink-400">互卦</dt><dd className="mt-1 font-serif text-sm text-ink-800">{selected.result.huGua.name}</dd></div>
                    <div><dt className="text-xs text-ink-400">变卦</dt><dd className="mt-1 font-serif text-sm text-ink-800">{selected.result.bianGua.name}</dd></div>
                  </dl>

                  {copy ? (
                    <>
                      <section className="mt-6 space-y-4 text-sm leading-7 text-ink-600">
                        {copy.ben && <div><h3 className="font-medium text-ink-800">本卦 · {selected.result.benGua.name}</h3><p className="mt-1 whitespace-pre-line">{copy.ben}</p></div>}
                        {copy.hu && <div><h3 className="font-medium text-ink-800">互卦 · {selected.result.huGua.name}</h3><p className="mt-1 whitespace-pre-line">{copy.hu}</p></div>}
                        {copy.bian && <div><h3 className="font-medium text-ink-800">变卦 · {selected.result.bianGua.name}</h3><p className="mt-1 whitespace-pre-line">{copy.bian}</p></div>}
                        {copy.overall && <div className="border-t border-ink-200 pt-4"><h3 className="font-medium text-ink-800">综合解读</h3><p className="mt-1 whitespace-pre-line">{copy.overall}</p></div>}
                      </section>
                      {copy.modern && <section className="mt-6 border-t border-ink-200 pt-5"><h3 className="result-kicker">当代转译、反思与行动参考</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-600">{copy.modern}</p></section>}
                    </>
                  ) : (
                    <p className="mt-6 text-sm text-ink-400">本次签文尚未生成 AI 解读。</p>
                  )}
                </article>
              );
            })()}
          </div>
        )}

        {entries.length > 0 && (
          <div className="mt-8 flex items-center justify-end border-t border-ink-200 pt-5 text-xs">
            <div className="flex items-center gap-3">
              {confirmClear && <button type="button" onClick={() => setConfirmClear(false)} className="quiet-link text-ink-500">取消</button>}
              <button type="button" onClick={clearHistory} className="quiet-link text-red-700">{confirmClear ? "确认清空全部签文" : "清空历史签文"}</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

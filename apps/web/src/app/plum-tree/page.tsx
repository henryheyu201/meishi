"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import TreeHoleChat from "@/components/TreeHoleChat";
import { clearAllPlumEntries, deletePlumEntry, getPlumEntries } from "@/lib/plum-db";
import type { AIInterpretation, PlumEntry } from "@/lib/types";

const BLOSSOM_POSITIONS = [
  [18, 34], [31, 22], [45, 32], [58, 18], [72, 30], [82, 42],
  [24, 49], [39, 47], [54, 42], [67, 51], [76, 61], [17, 64],
  [32, 68], [48, 60], [60, 70], [43, 78], [69, 78], [84, 70],
];

type StoredInterpretation = Partial<AIInterpretation> & {
  traditionalInterpretation?: string;
  judgment?: string;
  development?: string;
  advice?: string;
};

function firstSentence(text: string) {
  const sentence = text.split(/(?<=[。！？])/)[0]?.trim() || text.trim();
  return sentence.length > 120 ? `${sentence.slice(0, 120)}…` : sentence;
}

function getInterpretationText(entry: PlumEntry) {
  const interpretation = entry.interpretation as StoredInterpretation | null;
  if (!interpretation) return { ben: "", hu: "", bian: "", legacy: "本次未生成解读。", overall: "", summary: "本次尚未生成卦象总结。", modern: "" };
  const overall = interpretation.overallInterpretation || "";
  return {
    ben: interpretation.benGuaInterpretation || "",
    hu: interpretation.huGuaInterpretation || "",
    bian: interpretation.bianGuaInterpretation || "",
    legacy: interpretation.traditionalInterpretation || interpretation.judgment || "",
    overall,
    summary: interpretation.plumSummary || firstSentence(overall || interpretation.traditionalInterpretation || interpretation.judgment || "本次尚未生成卦象总结。"),
    modern: interpretation.modernReflection || [interpretation.development, interpretation.advice].filter(Boolean).join("\n") || "",
  };
}

function MiniHexagram({ label, name, lines }: { label: string; name: string; lines: PlumEntry["result"]["benGua"]["lines"] }) {
  return (
    <figure className="min-w-0" aria-label={`${label}${name}卦象`}>
      <figcaption className="text-center text-xs text-ink-500">{label} · {name}</figcaption>
      <div className="mt-2 space-y-1" aria-hidden="true">
        {[...lines].reverse().map((line) => (
          <div key={line.position} className="flex justify-center">
            {line.type === "yang" ? (
              <span className="block h-1.5 w-12 bg-ink-700" />
            ) : (
              <span className="flex w-12 justify-between"><span className="block h-1.5 w-5 bg-ink-700" /><span className="block h-1.5 w-5 bg-ink-700" /></span>
            )}
          </div>
        ))}
      </div>
    </figure>
  );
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

export default function PlumTreePage() {
  const [entries, setEntries] = useState<PlumEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    getPlumEntries()
      .then((items) => {
        setEntries(items);
        setSelectedId(items[0]?.id || null);
      })
      .catch(() => setError("梅树暂时无法读取，请刷新后重试。"))
      .finally(() => setLoading(false));
  }, []);

  const selected = useMemo(
    () => entries.find((entry) => entry.id === selectedId) || null,
    [entries, selectedId]
  );

  const remove = async (id: string) => {
    try {
      await deletePlumEntry(id);
      setEntries((current) => {
        const next = current.filter((entry) => entry.id !== id);
        setSelectedId((selectedValue) => selectedValue === id ? next[0]?.id || null : selectedValue);
        return next;
      });
    } catch {
      setError("这朵梅花暂时无法删除，请重试。 ");
    }
  };

  const clearTree = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    try {
      await clearAllPlumEntries();
      setEntries([]);
      setSelectedId(null);
      setConfirmClear(false);
    } catch {
      setError("梅树暂时无法清空，请重试。 ");
    }
  };

  return (
    <div className="flow-page min-h-dvh">
      <header className="border-b border-ink-200/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="quiet-link text-sm">← 返回问事</Link>
          <BrandMark compact />
          <span className="text-sm text-ink-400">{entries.length} 朵</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="max-w-2xl">
          <p className="section-kicker">我的梅树</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink-900">每一次观照，开成一朵梅</h1>
          <p className="mt-3 text-sm leading-7 text-ink-500">所有内容只保存在当前浏览器。点击花朵，可重看当时的问题、卦象、行动与祈愿，也可以让梅子参考你主动选择的记录陪你聊一聊。</p>
        </div>

        {error && <p className="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

        {loading ? (
          <div className="grid min-h-[28rem] place-items-center" aria-busy="true"><p className="text-ink-400 animate-pulse-subtle">正在唤醒梅树…</p></div>
        ) : entries.length === 0 ? (
          <section className="mt-10 grid min-h-[28rem] place-items-center border-y border-ink-200 text-center">
            <div>
              <div className="mx-auto text-5xl text-jade-300" aria-hidden="true">枝</div>
              <h2 className="mt-5 font-serif text-2xl text-ink-800">树上还没有梅花</h2>
              <p className="mt-2 text-sm text-ink-500">完成一次问事，在结果页点击“存为梅花”。</p>
              <Link href="/" className="primary-button mt-6">去问一事</Link>
            </div>
          </section>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <section className="plum-tree-stage" aria-label={`梅树上共有 ${entries.length} 朵归档梅花`}>
              <svg className="plum-tree-art" viewBox="0 0 900 680" role="img" aria-label="一株生长着归档花朵的梅树">
                <path d="M445 700 C438 590 430 510 465 430 C505 340 568 272 664 190" />
                <path d="M460 445 C375 390 296 323 225 205" />
                <path d="M490 380 C598 365 703 313 798 228" />
                <path d="M408 390 C347 320 324 235 337 135" />
                <path d="M548 322 C590 247 616 174 608 92" />
                <path d="M366 335 C275 345 189 329 100 278" />
                <path d="M609 279 C696 260 764 211 836 145" />
                <path d="M280 300 C245 252 208 225 157 195" />
              </svg>

              {entries.map((entry, index) => {
                const position = BLOSSOM_POSITIONS[index % BLOSSOM_POSITIONS.length];
                const layer = Math.floor(index / BLOSSOM_POSITIONS.length);
                const x = Math.min(91, Math.max(8, position[0] + (layer % 3 - 1) * 2.5));
                const y = Math.min(86, Math.max(10, position[1] + (layer % 4 - 1.5) * 2));
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`tree-blossom ${selectedId === entry.id ? "tree-blossom-selected" : ""}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    onClick={() => setSelectedId(entry.id)}
                    aria-label={`查看${formatDate(entry.timestamp)}的问题：${entry.question}`}
                    aria-pressed={selectedId === entry.id}
                  >
                    <span aria-hidden="true">✿</span>
                  </button>
                );
              })}
            </section>

            <aside className="plum-detail" aria-live="polite">
              {selected && (() => {
                const copy = getInterpretationText(selected);
                return (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div><p className="result-kicker">{formatDate(selected.timestamp)}</p><h2 className="mt-2 font-serif text-xl leading-8 text-ink-900">{selected.question}</h2></div>
                      <button type="button" onClick={() => remove(selected.id)} className="quiet-link shrink-0 text-xs text-red-700">删除</button>
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-2 border-y border-ink-200 py-5">
                      <MiniHexagram label="本卦" name={selected.result.benGua.name} lines={selected.result.benGua.lines} />
                      <MiniHexagram label="互卦" name={selected.result.huGua.name} lines={selected.result.huGua.lines} />
                      <MiniHexagram label="变卦" name={selected.result.bianGua.name} lines={selected.result.bianGua.lines} />
                    </div>

                    <section className="mt-6">
                      <h3 className="result-kicker">卦象总结</h3>
                      <p className="mt-2 text-sm leading-7 text-ink-700">{copy.summary}</p>
                    </section>

                    <section className="mt-6">
                      <h3 className="result-kicker">传统解读</h3>
                      <div className="mt-3 space-y-4 text-sm leading-7 text-ink-600">
                        {copy.ben && <div><h4 className="font-medium text-ink-800">本卦 · {selected.result.benGua.name}</h4><p className="mt-1 whitespace-pre-line">{copy.ben}</p></div>}
                        {copy.hu && <div><h4 className="font-medium text-ink-800">互卦 · {selected.result.huGua.name}</h4><p className="mt-1 whitespace-pre-line">{copy.hu}</p></div>}
                        {copy.bian && <div><h4 className="font-medium text-ink-800">变卦 · {selected.result.bianGua.name}</h4><p className="mt-1 whitespace-pre-line">{copy.bian}</p></div>}
                        {copy.legacy && <p className="whitespace-pre-line">{copy.legacy}</p>}
                      </div>
                    </section>
                    {copy.overall && <section className="mt-6"><h3 className="result-kicker">综合解读</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-600">{copy.overall}</p></section>}
                    {copy.modern && <section className="mt-6"><h3 className="result-kicker">当代转译、反思与行动参考</h3><p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-600">{copy.modern}</p></section>}
                    <section className="mt-6 border-l-2 border-jade-500 bg-jade-50/60 px-4 py-3">
                      <h3 className="result-kicker">我的行动与祈愿</h3>
                      <p className="mt-1 text-sm leading-7 text-ink-700">{selected.nextStep || "这条旧记录没有留下行动或祈愿。"}</p>
                    </section>
                    {(selected.engineVersion || selected.schemaVersion) && (
                      <p className="mt-4 text-xs text-ink-400">记录版本：{selected.engineVersion || "旧版引擎"} · schema {selected.schemaVersion || 1}</p>
                    )}
                  </>
                );
              })()}
            </aside>
          </div>
        )}

        <TreeHoleChat entries={entries} />

        {entries.length > 0 && (
          <div className="mt-8 flex items-center justify-end border-t border-ink-200 pt-5 text-xs">
            <div className="flex items-center gap-3">
              {confirmClear && <button type="button" onClick={() => setConfirmClear(false)} className="quiet-link text-ink-500">取消</button>}
              <button type="button" onClick={clearTree} className="quiet-link text-red-700">{confirmClear ? "确认清空整棵梅树" : "清空梅树"}</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { calculateGua } from "@/lib/gua-engine";
import { saveHistoryEntry } from "@/lib/history-db";
import { savePlumEntry } from "@/lib/plum-db";
import type {
  AIInterpretation,
  GuaResult,
  Hexagram,
  InterpretResponse,
} from "@/lib/types";

type InterpretationSource = "ai" | "local";

function Paragraphs({ text, emphasizeLabels = false }: { text: string; emphasizeLabels?: boolean }) {
  const paragraphs = text.split(/\n+/).map((item) => item.trim()).filter(Boolean);
  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, index) => {
        const labeledParagraph = emphasizeLabels ? paragraph.match(/^(传统象意：|现实含义：)(.*)$/) : null;
        return (
          <p key={`${index}-${paragraph.slice(0, 16)}`} className="text-sm leading-7 text-ink-700 text-pretty">
            {labeledParagraph ? <><strong className="font-semibold text-ink-800">{labeledParagraph[1]}</strong>{labeledParagraph[2]}</> : paragraph}
          </p>
        );
      })}
    </div>
  );
}

function ActionReference({ text }: { text: string }) {
  const lines = text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  const paragraphs: string[] = [];
  const actions: string[] = [];

  lines.forEach((line) => {
    const action = line.match(/^(?:[-•]|\d+[.、])\s*(.+)$/);
    if (action) actions.push(action[1]);
    else paragraphs.push(line);
  });

  if (actions.length === 0) return <Paragraphs text={text} />;

  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 16)}`} className="text-sm leading-7 text-ink-700 text-pretty">{paragraph}</p>
      ))}
      <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-ink-700 marker:text-jade-600">
        {actions.map((action, index) => <li key={`${index}-${action.slice(0, 16)}`}>{action}</li>)}
      </ul>
    </div>
  );
}

function HexagramLines({ hexagram, showMoving }: { hexagram: Hexagram; showMoving: boolean }) {
  return (
    <div className="space-y-0.5">
      {[...hexagram.lines].reverse().map((line, index) => {
        const moving = showMoving && line.isMoving;
        return (
          <div key={line.position} className={`hexagram-line ${moving ? "moving-line" : ""}`}>
            <span className={`w-9 text-right text-xs ${moving ? "font-medium text-jade-700" : "text-ink-400"}`}>{line.label}</span>
            <div className="flex flex-1 justify-center">
              {line.type === "yang" ? (
                <div className="yang-line-bar" />
              ) : (
                <div className="yin-line-bars"><div className="yin-line-bar" /><div className="yin-line-bar" /></div>
              )}
            </div>
            <span className="w-9 text-left">{moving && <span className="moving-indicator" aria-label="动爻" />}</span>
          </div>
        );
      })}
    </div>
  );
}

function ResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const group0 = searchParams.get("g0") || "";
  const group1 = searchParams.get("g1") || "";
  const group2 = searchParams.get("g2") || "";
  const [question, setQuestion] = useState<string | null>(null);
  const [result, setResult] = useState<GuaResult | null>(null);
  const [interpretation, setInterpretation] = useState<AIInterpretation | null>(null);
  const [interpretationSource, setInterpretationSource] = useState<InterpretationSource | null>(null);
  const [interpretationNotice, setInterpretationNotice] = useState("");
  const [activeTab, setActiveTab] = useState<"ben" | "hu" | "bian">("ben");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [nextStep, setNextStep] = useState("");
  const [archiveState, setArchiveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [readingId] = useState(() =>
    searchParams.get("rid") || `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  );

  useEffect(() => {
    const urlQuestion = searchParams.get("q")?.trim() || "";
    setQuestion(urlQuestion || sessionStorage.getItem("meishi_current_question") || "");
  }, [searchParams]);

  useEffect(() => {
    if (question === null) return;
    setResult(null);
    setInterpretation(null);
    setInterpretationSource(null);
    setInterpretationNotice("");
    setActiveTab("ben");
    setLoading(false);
    setError("");
    setNextStep("");
    setArchiveState("idle");
    try {
      setResult(calculateGua(question, group0, group1, group2));
    } catch (calculationError) {
      setError(calculationError instanceof Error ? calculationError.message : "起卦计算出错");
    }
  }, [question, group0, group1, group2]);

  useEffect(() => {
    if (!result) return;
    saveHistoryEntry(result, null, readingId).catch(() => {
      // History failure must not block the reading flow.
    });
  }, [readingId, result]);

  useEffect(() => {
    if (!result) return;
    const controller = new AbortController();
    const loadInterpretation = async () => {
      setLoading(true);
      setError("");
      setInterpretation(null);
      setInterpretationSource(null);
      setInterpretationNotice("");
      try {
        const response = await fetch("/api/interpret", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: result.question, groups: result.groups }),
          signal: controller.signal,
        });
        const payload: InterpretResponse = await response.json();
        if (!response.ok || !payload.success || !payload.data) throw new Error(payload.error || "解读服务暂时不可用");
        setInterpretation(payload.data);
        setInterpretationSource(payload.source === "local" ? "local" : "ai");
        setInterpretationNotice(typeof payload.notice === "string" ? payload.notice : "");
        saveHistoryEntry(result, payload.data, readingId).catch(() => {
          // Keep the result page usable if local history is unavailable.
        });
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === "AbortError") return;
        setError(requestError instanceof Error ? requestError.message : "网络连接失败，请稍后重试");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadInterpretation();
    return () => controller.abort();
  }, [readingId, result, retryCount]);

  const archive = useCallback(async () => {
    if (!result || !nextStep.trim() || archiveState === "saving" || archiveState === "saved") return;
    setArchiveState("saving");
    try {
      await savePlumEntry(result, interpretation, nextStep);
      setArchiveState("saved");
    } catch {
      setArchiveState("error");
    }
  }, [archiveState, interpretation, nextStep, result]);

  if (question === null) return <div className="min-h-dvh" aria-busy="true" />;
  if (!result) {
    return (
      <main className="grid min-h-dvh place-items-center px-5 text-center">
        <div>
          <p className="text-sm text-red-700" role="alert">{error || "无法读取本次卦象"}</p>
          <button type="button" onClick={() => router.push("/")} className="primary-button mt-6">返回问事</button>
        </div>
      </main>
    );
  }

  const tabs = [
    { key: "ben" as const, label: "本卦", value: result.benGua },
    { key: "hu" as const, label: "互卦", value: result.huGua },
    { key: "bian" as const, label: "变卦", value: result.bianGua },
  ];
  const current = tabs.find((tab) => tab.key === activeTab)!.value;

  return (
    <main className="flow-page min-h-dvh px-5 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-9 flex items-center justify-between gap-4 border-b border-ink-200 pb-5">
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => router.push("/")} className="quiet-link text-sm">← 再问一事</button>
            <BrandMark compact />
          </div>
          <nav className="flex items-center gap-3 text-sm" aria-label="结果页导航">
            <Link href="/history" className="quiet-link">历史签文</Link>
            <Link href="/plum-tree" className="quiet-link">我的梅树</Link>
          </nav>
        </header>

        <div className="mb-9 max-w-3xl">
          <p className="result-kicker mb-3">所问 · 占问问题</p>
          <div className="question-panel">
            <h1 className="font-serif text-2xl leading-10 text-ink-900 text-balance">{result.question}</h1>
            <p className="mt-2 text-sm text-ink-400 tabular-nums">取数 {result.groups.join(" · ")}</p>
          </div>
        </div>

        <section aria-labelledby="gua-step-title" className="animate-fade-in-up">
          <h2 id="gua-step-title" className="step-title">第三步 · 看卦</h2>
          <div className="mt-5 grid grid-cols-3 border-y border-ink-200">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`min-w-0 border-r border-ink-200 px-2 py-5 text-center last:border-r-0 sm:px-6 ${activeTab === tab.key ? "bg-jade-50/70" : "hover:bg-white/40"}`}
                aria-pressed={activeTab === tab.key}
              >
                <span className="block text-xs text-ink-400">{tab.label}</span>
                <span className="mt-2 block font-serif text-lg text-ink-900 sm:text-xl">{tab.value.name}</span>
                <span
                  className="mt-2 flex flex-col items-center gap-0.5 text-base leading-none text-ink-400"
                  aria-label={`上卦${tab.value.trigrams.upper.name}，下卦${tab.value.trigrams.lower.name}`}
                >
                  <span aria-hidden="true">{tab.value.trigrams.upper.unicode}</span>
                  <span aria-hidden="true">{tab.value.trigrams.lower.unicode}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="grid gap-8 border-b border-ink-200 py-8 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
            <div className="text-center md:border-r md:border-ink-200 md:pr-12">
              <h3 className="calligraphy text-xl font-bold text-ink-800">{current.name}</h3>
              <p className="mt-1 text-xs text-ink-400">第{current.index}卦{activeTab === "ben" ? ` · 第${result.movingLine}爻动` : ""}</p>
              <div className="mt-4 flex items-center justify-center gap-6 text-4xl">
                <div><span aria-hidden="true">{current.trigrams.upper.unicode}</span><p className="mt-1 text-xs text-ink-400">上{current.trigrams.upper.name}</p></div>
                <div><span aria-hidden="true">{current.trigrams.lower.unicode}</span><p className="mt-1 text-xs text-ink-400">下{current.trigrams.lower.name}</p></div>
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs text-ink-400">六爻自下而上排列；本卦动爻以绿色标示</p>
              <HexagramLines hexagram={current} showMoving={activeTab === "ben"} />
            </div>
          </div>
        </section>

        <section aria-labelledby="reflection-step-title" className="pt-10">
          <h2 id="reflection-step-title" className="step-title">第四步 · 观照与分析</h2>

          {loading && (
            <div className="mt-6 border-y border-ink-200 py-10 text-center" aria-busy="true" aria-live="polite">
              <p className="font-serif text-lg text-ink-600 animate-pulse-subtle">正在结合卦象生成解读…</p>
            </div>
          )}

          {error && !loading && (
            <div className="service-notice mt-6" role="alert">
              <div><p className="font-medium text-ink-800">解读暂未生成</p><p className="mt-1 text-sm text-ink-500">{error}</p></div>
              <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="quiet-retry">重新解读</button>
            </div>
          )}

          {interpretationSource === "local" && interpretation && !loading && (
            <div className="service-notice mt-6" role="status">
              <div>
                <p className="font-medium text-ink-800">本地演示解读</p>
                <p className="mt-1 text-sm text-ink-500">{interpretationNotice || "当前未使用在线 AI；以下内容由固定规则依据卦象生成。"}</p>
              </div>
              <button type="button" onClick={() => setRetryCount((count) => count + 1)} className="quiet-retry">尝试 AI 解读</button>
            </div>
          )}

          {interpretation && (
            <div className="mt-6 animate-fade-in-up">
              {interpretation.plumSummary && (
                <div className="border-l-2 border-jade-600 bg-jade-50/70 px-4 py-4 sm:px-5">
                  <p className="result-kicker">一句观照</p>
                  <p className="mt-2 font-serif text-lg leading-8 text-ink-800">{interpretation.plumSummary}</p>
                </div>
              )}
              <div className="reading-section">
                <h3 className="result-kicker">{interpretationSource === "local" ? "本地演示解读" : "卦象解读"}</h3>
                <div className="space-y-6">
                  <div className="border-l-2 border-jade-500 bg-jade-50/60 px-4 py-3">
                    <p className="text-sm font-medium text-ink-800">体 {result.ti.name}（{result.ti.element}） · 用 {result.yong.name}（{result.yong.element}） · {result.tiYongRelation}</p>
                    <p className="mt-1 text-sm leading-7 text-ink-600">{result.elementInteraction}</p>
                  </div>
                  {[
                    ["本卦", result.benGua.name, interpretation.benGuaInterpretation],
                    ["互卦", result.huGua.name, interpretation.huGuaInterpretation],
                    ["变卦", result.bianGua.name, interpretation.bianGuaInterpretation],
                  ].map(([kind, name, text]) => (
                    <div key={kind}>
                      <h4 className="text-sm font-medium text-ink-800">{kind} · {name}</h4>
                      <div className="mt-2"><Paragraphs text={text} emphasizeLabels /></div>
                    </div>
                  ))}
                  {result.influences?.length > 0 && (
                    <div className="border-t border-ink-200 pt-5">
                      <h4 className="text-sm font-medium text-ink-800">各阶段对体卦的作用</h4>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {result.influences.map((item) => (
                          <div key={item.role} className="border border-ink-200 bg-white/30 px-3 py-2 text-sm text-ink-600">
                            <span className="font-medium text-ink-800">{item.role}</span> · {item.trigram.name}（{item.trigram.element}）· {item.relation}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {interpretation.overallInterpretation && (
                    <div className="border-t border-ink-200 pt-5">
                      <h4 className="text-sm font-medium text-ink-800">综合解读</h4>
                      <div className="mt-2"><Paragraphs text={interpretation.overallInterpretation} /></div>
                    </div>
                  )}
                  {result.influenceCounts && (
                    <p className="text-xs leading-6 text-ink-400">
                      关系统计：生体 {result.influenceCounts.nourishingTi} · 克体 {result.influenceCounts.restrainingTi} · 比和 {result.influenceCounts.sameElement} · 体生 {result.influenceCounts.drainingTi} · 体克 {result.influenceCounts.controlledByTi}
                    </p>
                  )}
                </div>
              </div>
              <div className="reading-section border-b border-ink-200">
                <h3 className="result-kicker">当代转译、反思与行动参考</h3>
                <ActionReference text={interpretation.modernReflection} />
              </div>
            </div>
          )}
        </section>

        <section aria-labelledby="next-step-title" className="mt-12 pt-10">
          <h2 id="next-step-title" className="step-title">第五步 · 落子与许愿</h2>
          <p className="mt-4 font-serif text-xl font-semibold text-ink-900">写下行动，也给自己一句祈愿</p>
          <p id="next-step-guide" className="mt-2 text-sm leading-7 text-ink-500">留下一件接下来愿意尝试的小事，或写下此刻想送给自己的祈愿；写下后才能让这次问事开成一朵梅花。</p>
          <label htmlFor="next-step" className="sr-only">行动与祈愿</label>
          <textarea
            id="next-step"
            value={nextStep}
            onChange={(event) => {
              setNextStep(event.target.value);
              if (archiveState === "error") setArchiveState("idle");
            }}
            disabled={archiveState === "saved"}
            required
            aria-required="true"
            aria-describedby="next-step-guide next-step-help next-step-count"
            maxLength={200}
            rows={3}
            placeholder="例如：行动：今天整理三个面试案例；祈愿：愿我从容表达真正的自己……"
            className="paper-input question-input mt-5 text-base"
          />
          <div className="mt-2 flex items-start justify-between gap-4 text-xs text-ink-400">
            <span id="next-step-help">行动、祈愿与梅花仅保存在当前浏览器。</span>
            <span id="next-step-count" className="shrink-0 tabular-nums">{nextStep.length} / 200</span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={archive}
              disabled={!interpretation || loading || !nextStep.trim() || archiveState === "saving" || archiveState === "saved"}
              className="primary-button flex-1"
              title={!interpretation ? "解读生成后即可存为梅花" : !nextStep.trim() ? "请先写下行动或祈愿" : undefined}
            >
              {archiveState === "saving" ? "正在保存…" : archiveState === "saved" ? "已存为梅花" : "存为梅花"}
            </button>
            <Link href="/plum-tree" className="secondary-button flex-1">查看梅树</Link>
          </div>
          <p className={`mt-3 text-sm ${archiveState === "error" ? "text-red-700" : "text-jade-700"}`} role="status" aria-live="polite">
            {archiveState === "saved" ? "这次行动与祈愿，已经化作梅树上属于你的一朵花。" : archiveState === "error" ? "保存失败，请确认已写下行动或祈愿后重试。" : ""}
          </p>
        </section>

        <footer className="mt-12 border-t border-ink-200 py-7 text-center text-xs leading-6 text-ink-400">
          <p>梅事仅作传统文化体验与自我观照，解读可能由 AI 或本地规则生成，不构成预测或专业建议。</p>
          <p className="mt-1 tabular-nums">Moonstone Unified MVP v0.3.0</p>
        </footer>
      </div>
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center"><p className="text-ink-400 animate-pulse-subtle">正在看卦…</p></div>}>
      <ResultContent />
    </Suspense>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { classifyQuestionRisk, getQuestionRiskMessage } from "@/lib/question-safety";

const STEPS = ["问事", "取数", "看卦", "分析", "许愿"];

export default function QuestionPage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(question.trim() && agreed);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const risk = classifyQuestionRisk(question);
    if (risk) {
      setError(getQuestionRiskMessage(risk));
      return;
    }
    sessionStorage.setItem("meishi_current_question", question.trim());
    router.push("/numbers");
  };

  return (
    <div className="min-h-dvh">
      <header className="border-b border-ink-200/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <BrandMark tagline />
          <nav className="flex items-center gap-4 text-sm text-ink-500" aria-label="辅助导航">
            <Link href="/history" className="quiet-link">历史签文</Link>
            <Link href="/plum-tree" className="quiet-link">我的梅树</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[0.95fr_1.05fr]">
        <section className="brand-hero relative overflow-hidden px-5 py-11 sm:px-8 sm:py-14 lg:px-12 lg:py-20">
          <Image
            src="/images/plum-moon-reference.png"
            alt="白梅枝映着一轮淡金色月影"
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="brand-hero-image"
          />
          <span className="petal petal-one" aria-hidden="true">✿</span>
          <span className="petal petal-two" aria-hidden="true">✿</span>
          <span className="petal petal-three" aria-hidden="true">✿</span>

          <div className="relative z-10">
            <p className="section-kicker">一问 · 一卦</p>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-none text-ink-950 text-balance sm:text-6xl">梅事</h1>
            <p className="mt-4 font-serif text-2xl leading-9 text-jade-900 text-balance sm:text-3xl">心有所思，数有所示</p>
            <p className="mt-6 max-w-md text-base leading-8 text-ink-600 text-pretty">
              写下此刻真正关心的事，以九位数字取卦。AI 从传统象意出发，陪你把模糊的担忧看清一点，落下一步可行动的选择。
            </p>
          </div>

          <ol className="relative z-10 mt-10 grid max-w-lg grid-cols-5 border-y border-jade-900/20 py-5 text-center lg:mt-16" aria-label="梅事五步">
            {STEPS.map((label, index) => (
              <li key={label} className="border-r border-jade-900/20 last:border-r-0">
                <p className="font-serif text-sm text-jade-900 tabular-nums">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-xs text-ink-500">{label}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="question-title" className="px-5 py-11 sm:px-8 sm:py-14 lg:border-l lg:border-jade-900/15 lg:px-14 lg:py-20">
          <h2 id="question-title" className="step-title text-balance">第一步 · 问事</h2>
          <p className="mt-4 font-serif text-xl font-semibold text-ink-900 text-balance">此刻，你最想看清什么？</p>
          <div className="mt-3 space-y-1 text-sm leading-7 text-ink-500 text-pretty">
            <p>何事无声，却在心头最响？</p>
            <p>一念复来，便是所问。</p>
          </div>

          <div className="mt-8">
            <label htmlFor="question" className="sr-only">输入你想了解的事情</label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                setError("");
              }}
              placeholder="例如：我应该如何准备这次面试？"
              rows={3}
              maxLength={200}
              className="paper-input question-input text-pretty"
              aria-describedby={error ? "question-error" : undefined}
            />
            <div className="mt-2 flex justify-end text-xs text-ink-400">
              <span className="tabular-nums">{question.length} / 200</span>
            </div>
          </div>

          {error && (
            <div id="question-error" className="mt-5 border-l-2 border-amber-700 bg-amber-50 px-4 py-3" role="alert">
              <p className="text-sm leading-6 text-amber-900 text-pretty">{error}</p>
            </div>
          )}

          <div className="mt-6 flex items-start gap-3 border-t border-ink-200 pt-5">
            <input
              id="agree"
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-1 size-4 rounded border-ink-300 text-jade-700 focus:ring-jade-600"
            />
            <label htmlFor="agree" className="text-sm leading-6 text-ink-500 text-pretty">
              我同意将问题与卦象发送给 AI 解读，并知悉结果仅供传统文化体验与自我观照参考。
            </label>
          </div>

          <button type="button" onClick={handleSubmit} disabled={!canSubmit} className="primary-button mt-7 w-full">
            开始取数 <span aria-hidden="true">→</span>
          </button>
        </section>
      </main>
    </div>
  );
}

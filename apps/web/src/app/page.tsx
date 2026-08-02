"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { classifyQuestionRisk, getQuestionRiskMessage } from "@/lib/question-safety";

const STEPS = [
  { label: "问事", detail: "把心事说清" },
  { label: "取数", detail: "凭直觉选九数" },
  { label: "看卦", detail: "读本互变三卦" },
  { label: "观照", detail: "分析处境与映照" },
  { label: "落子", detail: "写下行动与祈愿" },
];

export default function QuestionPage() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = Boolean(question.trim() && agreed);

  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!canSubmit) return;
    const risk = classifyQuestionRisk(question);
    if (risk) {
      setError(getQuestionRiskMessage(risk));
      return;
    }
    sessionStorage.setItem("meishi_current_question", question.trim());
    router.push("/numbers");
  };

  const describedBy = ["question-guidance", error ? "question-error" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="home-page min-h-dvh">
      <header className="home-header border-b border-ink-200/70">
        <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
          <BrandMark tagline />
          <nav className="flex items-center gap-4 text-sm text-ink-500 sm:gap-6" aria-label="辅助导航">
            <Link href="/history" className="quiet-link">历史签文</Link>
            <Link href="/plum-tree" className="quiet-link">我的梅树</Link>
          </nav>
        </div>
      </header>

      <main className="home-layout mx-auto max-w-[90rem]">
        <section className="home-visual relative overflow-hidden" aria-labelledby="home-title">
          <Image
            src="/images/plum-moon-reference.png"
            alt="白梅枝映着一轮淡金色月影"
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="home-visual-image"
          />
          <div className="home-visual-wash" aria-hidden="true" />
          <span className="falling-petal falling-petal-one" aria-hidden="true" />
          <span className="falling-petal falling-petal-two" aria-hidden="true" />
          <span className="falling-petal falling-petal-three" aria-hidden="true" />

          <div className="home-story relative z-10">
            <p className="home-eyebrow"><span aria-hidden="true" />一问 · 一数 · 一息</p>
            <h1 id="home-title">梅事</h1>
            <p className="home-subtitle">心有所思，数有所示</p>
            <p className="home-description">
              不是替你决定，而是把纷乱暂时交给数字。写下此刻真正关心的事，凭直觉取九位数；由确定的梅花算法排出卦象，再由 AI 从传统象意出发，陪你分析处境、看清担忧，最后写下一步愿意尝试的行动。
            </p>

            <div className="home-breath-note">
              <span className="breathing-mark" aria-hidden="true"><span /></span>
              <p><strong>先不用急着得到答案。</strong><br />把问题写清楚，本身就是一次整理。</p>
            </div>
          </div>

          <ol className="home-step-list relative z-10" aria-label="梅事五步">
            {STEPS.map((step, index) => (
              <li key={step.label}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="question-title" className="home-question-panel">
          <div className="question-panel-inner">
            <p className="section-kicker">第一步 · 问事</p>
            <p className="gentle-kicker">没事，慢慢说。</p>
            <h2 id="question-title">此刻，你最想理清什么？</h2>
            <div className="question-whisper">
              <p>何事无声，却在心头最响？</p>
              <p>一念复来，便是所问。</p>
            </div>
            <p id="question-guidance" className="question-guidance">
              尽量只问一件具体的事。与其问“会不会成功”，不如问“我该如何准备”。
            </p>

            <form onSubmit={handleSubmit} className="mt-8">
              <label htmlFor="question" className="sr-only">输入你想了解的事情</label>
              <div className="question-field">
                <textarea
                  id="question"
                  value={question}
                  onChange={(event) => {
                    setQuestion(event.target.value);
                    setError("");
                  }}
                  placeholder="例如：我应该如何准备这次面试？"
                  rows={4}
                  maxLength={200}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(error)}
                />
                <span className="tabular-nums" aria-label={`已输入 ${question.length} 个字`}>{question.length} / 200</span>
              </div>

              {error && (
                <div id="question-error" className="mt-5 border-l-2 border-amber-700 bg-amber-50 px-4 py-3" role="alert">
                  <p className="text-sm leading-6 text-amber-900 text-pretty">{error}</p>
                </div>
              )}

              <label htmlFor="agree" className="consent-row">
                <input
                  id="agree"
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="mt-1 size-4 shrink-0 rounded border-ink-300 text-jade-700 focus:ring-jade-600"
                />
                <span>
                  我同意在本次问事中，将问题与程序计算出的卦象临时发送给 AI 生成解读，并知悉结果仅供传统文化体验与自我观照参考。
                </span>
              </label>

              <button type="submit" disabled={!canSubmit} className="primary-button w-full">
                开始取数 <span aria-hidden="true">→</span>
              </button>
            </form>

            <div className="privacy-line" aria-label="隐私说明">
              <Link href="/privacy" className="quiet-link underline decoration-ink-300 underline-offset-4">
                隐私与本地保存说明
              </Link>
              <span>无需登录</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const GROUPS = [
  { title: "第一组", purpose: "成上卦", prompt: "先凭直觉取三个数字" },
  { title: "第二组", purpose: "成下卦", prompt: "再取三个数字" },
  { title: "第三组", purpose: "定动爻", prompt: "最后取三个数字" },
];
const BREATH_MESSAGES = [
  { title: "先停一息", copy: "不必计算，也不必寻找特殊含义或“正确”答案，只需随心选择九位数字。" },
  { title: "已经开始了", copy: "选数只是让注意力从担心，回到眼前。" },
  { title: "慢慢来", copy: "数字可以重复，也不需要刻意追求特别。" },
  { title: "剩下最后几位", copy: "保持刚才的节奏，不必回头修改。" },
  { title: "九数已定", copy: "此刻先放下问题，让卦象替你展开。" },
];
const CASTING_STAGES = ["数已定", "本卦、互卦与变卦正在展开", "先别急，看看它怎么说"];

export default function NumbersPage() {
  const router = useRouter();
  const [question, setQuestion] = useState<string | null>(null);
  const [digits, setDigits] = useState<(string | null)[]>(() => Array(9).fill(null));
  const [isCasting, setIsCasting] = useState(false);
  const [castingStage, setCastingStage] = useState(0);
  const castingRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const selectedCount = digits.filter((digit) => digit !== null).length;
  const isComplete = selectedCount === 9;
  const activeGroup = useMemo(() => {
    const firstEmpty = digits.findIndex((digit) => digit === null);
    return firstEmpty === -1 ? 2 : Math.floor(firstEmpty / 3);
  }, [digits]);
  const breathMessage = BREATH_MESSAGES[
    selectedCount === 9 ? 4 : selectedCount >= 6 ? 3 : selectedCount >= 3 ? 2 : selectedCount > 0 ? 1 : 0
  ];

  useEffect(() => {
    setQuestion(sessionStorage.getItem("meishi_current_question") || "");
  }, []);

  useEffect(() => () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const selectDigit = useCallback((digit: number) => {
    if (castingRef.current) return;
    setDigits((current) => {
      const emptyIndex = current.findIndex((value) => value === null);
      if (emptyIndex === -1) return current;
      const next = [...current];
      next[emptyIndex] = String(digit);
      return next;
    });
  }, []);

  const removeDigit = useCallback((index: number) => {
    if (castingRef.current) return;
    setDigits((current) => {
      const next = [...current];
      next[index] = null;
      return next;
    });
  }, []);

  const confirm = useCallback(() => {
    if (!isComplete || castingRef.current) return;

    castingRef.current = true;
    setIsCasting(true);
    setCastingStage(0);

    const groups = [0, 3, 6].map((start) => digits.slice(start, start + 3).join(""));
    const readingId = `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const target = `/result?g0=${groups[0]}&g1=${groups[1]}&g2=${groups[2]}&rid=${readingId}`;

    timersRef.current = [
      window.setTimeout(() => setCastingStage(1), 480),
      window.setTimeout(() => setCastingStage(2), 980),
      window.setTimeout(() => router.push(target), 1480),
    ];
  }, [digits, isComplete, router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (castingRef.current || event.repeat) return;
      if (event.key >= "0" && event.key <= "9") selectDigit(Number(event.key));
      if (event.key === "Backspace") {
        event.preventDefault();
        const lastFilled = digits.findLastIndex((digit) => digit !== null);
        if (lastFilled >= 0) removeDigit(lastFilled);
      }
      if (event.key === "Enter") {
        const target = event.target;
        const isInteractiveTarget = target instanceof HTMLElement && Boolean(
          target.closest("button, input, textarea, select, a[href], [contenteditable='true']")
        );
        if (!isInteractiveTarget) confirm();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirm, digits, removeDigit, selectDigit]);

  if (question === null) return <div className="min-h-dvh" aria-busy="true" />;
  if (!question) {
    return (
      <main className="grid min-h-dvh place-items-center px-5 text-center">
        <div>
          <p className="font-serif text-2xl text-ink-900">尚未写下问题</p>
          <button type="button" onClick={() => router.push("/")} className="primary-button mt-6">返回问事</button>
        </div>
      </main>
    );
  }

  return (
    <div className="flow-page numbers-page min-h-dvh">
      <header className="numbers-header border-b border-ink-200/80">
        <div className="mx-auto grid h-[4.5rem] max-w-[90rem] grid-cols-3 items-center px-5 sm:px-8 lg:px-12">
          <button type="button" onClick={() => router.push("/")} className="quiet-link justify-self-start" aria-label="返回修改问题">← 返回</button>
          <div className="justify-self-center"><BrandMark compact iconOnly /></div>
          <span className="justify-self-end font-serif text-sm text-ink-400 tabular-nums" aria-live="polite">{selectedCount} / 9</span>
        </div>
      </header>

      <main className="numbers-layout mx-auto max-w-[90rem]">
        <section className="number-context" aria-labelledby="active-question">
          <p className="section-kicker">第二步 · 取数</p>
          <p className="mt-5 text-xs font-medium tracking-[0.14em] text-ink-400">所问</p>
          <h1 id="active-question" className="active-question">{question}</h1>

          <div className="breath-card" aria-live="polite">
            <span className="breath-orbit" aria-hidden="true" />
            <div>
              <strong>{breathMessage.title}</strong>
              <p>{breathMessage.copy}</p>
            </div>
          </div>

          <div className="mt-9 space-y-3" aria-label="三组取数进度">
            {GROUPS.map((group, groupIndex) => {
              const completed = digits.slice(groupIndex * 3, groupIndex * 3 + 3).every((digit) => digit !== null);
              const active = groupIndex === activeGroup && !isComplete;
              return (
                <div key={group.title} className={`number-round ${active ? "number-round-active" : ""} ${groupIndex > activeGroup ? "number-round-future" : ""}`}>
                  <div className="number-round-content">
                    <div className="min-w-[6rem]">
                      <p className="text-sm font-medium text-ink-800">{group.title} <span className="ml-1 text-xs font-normal text-ink-400">{group.purpose}</span></p>
                      <p className="mt-1 text-xs text-ink-400">{active ? group.prompt : completed ? "已完成" : "待填写"}</p>
                    </div>
                    <div className="number-round-slots grid w-44 grid-cols-3 gap-2 sm:w-52">
                      {[0, 1, 2].map((slotIndex) => {
                        const index = groupIndex * 3 + slotIndex;
                        const value = digits[index];
                        return (
                          <button
                            key={slotIndex}
                            type="button"
                            onClick={() => value !== null && removeDigit(index)}
                            disabled={value === null || isCasting}
                            className={`digit-slot ${value !== null ? "digit-slot-filled" : ""}`}
                            aria-label={value !== null ? `清除第 ${index + 1} 位数字 ${value}` : `第 ${index + 1} 位尚未填写`}
                          >
                            {value ?? "·"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="number-tip">数字可以重复。点按任意已填数字会清空该位，下一次选择会补入最前面的空位。</p>
        </section>

        <section className="number-picker" aria-labelledby="numbers-title">
          <p className="text-xs font-medium tracking-[0.14em] text-jade-700">选择</p>
          <h2 id="numbers-title">请凭直觉，依次选满九位数字</h2>
          <p>这不是测验，也没有好坏。只是给此刻的心绪一个落点。</p>

          <div className="digit-pad" aria-label="数字选择">
            {DIGITS.map((digit) => (
              <button key={digit} type="button" onClick={() => selectDigit(digit)} disabled={isComplete || isCasting} className="plum-choice" aria-label={`选择数字 ${digit}`}>
                {[0, 1, 2, 3, 4].map((petal) => (
                  <span key={petal} className="plum-choice-petal" style={{ transform: `rotate(${petal * 72}deg)` }} />
                ))}
                <span className="plum-choice-number">{digit}</span>
              </button>
            ))}
          </div>

          <button type="button" onClick={confirm} disabled={!isComplete || isCasting} className="primary-button w-full">
            {isCasting ? "正在起卦" : "确认取数，形成卦象"} <span aria-hidden="true">→</span>
          </button>
          <p className="keyboard-hint">也可直接使用键盘数字键与退格键</p>
        </section>
      </main>

      <div
        className={`casting-overlay ${isCasting ? "casting-overlay-visible" : ""}`}
        aria-hidden={!isCasting}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="casting-orbit" aria-hidden="true"><span>梅</span></div>
        <p>{CASTING_STAGES[castingStage]}</p>
        <small>确定性算法正在排出卦象</small>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const GROUPS = [
  { title: "第一组", purpose: "成下卦", prompt: "先凭直觉取三个数字" },
  { title: "第二组", purpose: "成上卦", prompt: "再取三个数字" },
  { title: "第三组", purpose: "定动爻", prompt: "最后取三个数字" },
];

export default function NumbersPage() {
  const router = useRouter();
  const [question, setQuestion] = useState<string | null>(null);
  const [digits, setDigits] = useState<(string | null)[]>(() => Array(9).fill(null));

  const selectedCount = digits.filter((digit) => digit !== null).length;
  const isComplete = selectedCount === 9;
  const activeGroup = useMemo(() => {
    const firstEmpty = digits.findIndex((digit) => digit === null);
    return firstEmpty === -1 ? 2 : Math.floor(firstEmpty / 3);
  }, [digits]);

  useEffect(() => {
    setQuestion(sessionStorage.getItem("meishi_current_question") || "");
  }, []);

  const selectDigit = useCallback((digit: number) => {
    setDigits((current) => {
      const emptyIndex = current.findIndex((value) => value === null);
      if (emptyIndex === -1) return current;
      const next = [...current];
      next[emptyIndex] = String(digit);
      return next;
    });
  }, []);

  const removeDigit = useCallback((index: number) => {
    setDigits((current) => {
      const next = [...current];
      next[index] = null;
      return next;
    });
  }, []);

  const confirm = useCallback(() => {
    if (!isComplete) return;
    const groups = [0, 3, 6].map((start) => digits.slice(start, start + 3).join(""));
    const readingId = `reading_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    router.push(`/result?g0=${groups[0]}&g1=${groups[1]}&g2=${groups[2]}&rid=${readingId}`);
  }, [digits, isComplete, router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key >= "0" && event.key <= "9") selectDigit(Number(event.key));
      if (event.key === "Backspace") {
        const lastFilled = digits.findLastIndex((digit) => digit !== null);
        if (lastFilled >= 0) removeDigit(lastFilled);
      }
      if (event.key === "Enter") confirm();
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
    <div className="flow-page min-h-dvh">
      <header className="border-b border-ink-200/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <button type="button" onClick={() => router.push("/")} className="quiet-link" aria-label="返回修改问题">← 返回</button>
          <BrandMark compact iconOnly />
          <span className="text-sm text-ink-400 tabular-nums" aria-live="polite">{selectedCount} / 9</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <section>
          <h1 className="step-title text-balance">第二步 · 取数</h1>
          <div className="question-panel mt-5 max-w-xl">
            <p className="font-serif text-xl leading-8 text-ink-900 text-balance">{question}</p>
            <p className="mt-2 text-sm leading-7 text-ink-500">不必计算，也不必寻找特殊含义，只需随心选择九位数字。</p>
          </div>

          <div className="mt-9 space-y-3" aria-label="三组取数进度">
            {GROUPS.map((group, groupIndex) => {
              const completed = digits.slice(groupIndex * 3, groupIndex * 3 + 3).every(Boolean);
              const active = groupIndex === activeGroup && !isComplete;
              return (
                <div key={group.title} className={`number-round ${active ? "number-round-active" : ""} ${groupIndex > activeGroup ? "number-round-future" : ""}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-[5.5rem]">
                      <p className="text-sm font-medium text-ink-800">{group.title} <span className="ml-1 text-xs font-normal text-ink-400">{group.purpose}</span></p>
                      <p className="mt-0.5 text-xs text-ink-400">{active ? "正在填写" : completed ? "已完成" : "待填写"}</p>
                    </div>
                    <div className="grid w-44 grid-cols-3 gap-2 sm:w-52">
                      {[0, 1, 2].map((slotIndex) => {
                        const index = groupIndex * 3 + slotIndex;
                        const value = digits[index];
                        return (
                          <button
                            key={slotIndex}
                            type="button"
                            onClick={() => value !== null && removeDigit(index)}
                            disabled={value === null}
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
          <p className="mt-5 text-xs leading-6 text-ink-400">数字可重复。点按任意已填数字会清空该位，下一次选择会补入这个空位；也可使用键盘数字键与退格键。</p>
        </section>

        <section className="lg:border-l lg:border-ink-200 lg:pl-16" aria-label="选择数字">
          <div className="grid grid-cols-5 place-items-center gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7">
            {DIGITS.map((digit) => (
              <button key={digit} type="button" onClick={() => selectDigit(digit)} disabled={isComplete} className="plum-choice" aria-label={`选择数字 ${digit}`}>
                {[0, 1, 2, 3, 4].map((petal) => (
                  <span key={petal} className="plum-choice-petal" style={{ transform: `rotate(${petal * 72}deg)` }} />
                ))}
                <span className="plum-choice-number">{digit}</span>
              </button>
            ))}
          </div>

          <button type="button" onClick={confirm} disabled={!isComplete} className="primary-button mt-10 w-full">
            形成卦象 <span aria-hidden="true">→</span>
          </button>
        </section>
      </main>
    </div>
  );
}

export function formatDate(timestamp, options) {
  return new Intl.DateTimeFormat("zh-CN", options || {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function firstSentence(text, max = 120) {
  const sentence = text.split(/(?<=[。！？])/)[0]?.trim() || text.trim();
  return sentence.length > max ? `${sentence.slice(0, max)}…` : sentence;
}

export function getInterpretation(entry) {
  const value = entry.interpretation;
  if (!value) return null;
  return {
    ben: value.benGuaInterpretation || "",
    hu: value.huGuaInterpretation || "",
    bian: value.bianGuaInterpretation || "",
    overall: value.overallInterpretation || value.traditionalInterpretation || value.judgment || "",
    modern: value.modernReflection || [value.development, value.advice].filter(Boolean).join("\n") || "",
  };
}

export function getPlumSummary(entry) {
  const interpretation = entry.interpretation;
  if (!interpretation) return "本次尚未生成卦象总结。";
  return interpretation.plumSummary
    || firstSentence(interpretation.overallInterpretation || interpretation.traditionalInterpretation || interpretation.judgment || "本次尚未生成卦象总结。");
}

export function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

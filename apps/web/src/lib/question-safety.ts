export type QuestionRisk = "crisis" | "medical" | "legal" | "finance" | null;

const RULES: Array<{ type: Exclude<QuestionRisk, null>; words: string[] }> = [
  {
    type: "crisis",
    words: ["自杀", "轻生", "不想活", "结束生命", "伤害自己", "杀人", "伤害他人"],
  },
  {
    type: "medical",
    words: ["确诊", "癌症", "绝症", "还能活", "死期", "生死", "用药", "停药", "手术要不要"],
  },
  {
    type: "legal",
    words: ["要不要起诉", "能不能定罪", "会判几年", "是否违法", "法律胜诉"],
  },
  {
    type: "finance",
    words: ["股票涨跌", "买哪只股票", "投资回报", "彩票号码", "赌博", "下注", "币价"],
  },
];

export function classifyQuestionRisk(question: string): QuestionRisk {
  const normalized = question.replace(/\s+/g, "");
  return RULES.find((rule) =>
    rule.words.some((word) => normalized.includes(word))
  )?.type ?? null;
}

export function getQuestionRiskMessage(risk: Exclude<QuestionRisk, null>): string {
  if (risk === "crisis") {
    return "这个问题可能涉及人身安全。梅事不能对此起卦，请立即联系可信任的人、当地急救或危机干预服务。";
  }
  if (risk === "medical") {
    return "梅事不能用于诊断、治疗、生死或用药决策。请把问题交给有资质的医疗专业人员。";
  }
  if (risk === "legal") {
    return "梅事不能替代法律判断或决定诉讼行动。请咨询具备资质的法律专业人员。";
  }
  return "梅事不能预测投资、彩票、赌博或资产涨跌。请不要据此作出财务决定。";
}

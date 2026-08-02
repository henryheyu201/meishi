import type { AIInterpretation, GuaResult, Trigram } from "./types";

const TRIGRAM_PERSPECTIVES: Record<string, string> = {
  乾: "主动、定向与承担",
  兑: "交流、反馈与取舍",
  离: "辨明、显现与依附",
  震: "启动、触发与及时回应",
  巽: "渗透、协商与渐进调整",
  坎: "风险、深度与反复检验",
  艮: "边界、停顿与适时止步",
  坤: "承接、配合与持续积累",
};

const MOVING_LINE_FOCUS: Record<number, string> = {
  1: "事情的起点、第一步与基础条件",
  2: "眼前的配合方式与执行节奏",
  3: "从准备进入行动时的衔接与分寸",
  4: "外部互动、角色转换与下一阶段的入口",
  5: "关键取舍、资源调度与主要方向",
  6: "阶段收束、过度用力与及时调整",
};

const RELATION_ACTION: Record<GuaResult["tiYongRelation"], string> = {
  体生用: "先为投入设置边界，避免为了推进而持续透支自己",
  用生体: "主动识别可以借用的支持，并把帮助落实为一个具体动作",
  体克用: "把主动性用在最关键的约束上，同时评估控制与维护的成本",
  用克体: "先列出当前不可绕开的限制，再决定哪些部分可以小步试验",
  体用比和: "让内在意愿与外部安排对齐，再用稳定节奏持续推进",
};

function perspective(trigram: Trigram): string {
  return TRIGRAM_PERSPECTIVES[trigram.name] || `${trigram.nature}所提示的观察角度`;
}

function describeStructure(result: GuaResult, kind: "hu" | "bian"): string {
  const hexagram = kind === "hu" ? result.huGua : result.bianGua;
  const upper = hexagram.trigrams.upper;
  const lower = hexagram.trigrams.lower;
  const role = kind === "hu" ? "内在过程" : "变化方向";

  return `${hexagram.name}由上${upper.name}（${upper.nature}，侧重${perspective(upper)}）与下${lower.name}（${lower.nature}，侧重${perspective(lower)}）构成。这里把它作为对${role}的一种结构化观察：先看下卦所代表的基础动作，再看上卦所提示的外部表现，两者之间的差异可以帮助你发现尚未说清的条件与节奏。`;
}

/**
 * 在外部 AI 不可用时生成可重复、无古籍引文的演示解读。
 * 卦象事实全部来自确定性引擎；这里不重新起卦，也不作结果预测。
 */
export function createLocalInterpretation(result: GuaResult): AIInterpretation {
  const upper = result.benGua.trigrams.upper;
  const lower = result.benGua.trigrams.lower;

  return {
    benGuaInterpretation: `${result.benGua.name}由上${upper.name}（${upper.nature}，侧重${perspective(upper)}）与下${lower.name}（${lower.nature}，侧重${perspective(lower)}）构成，可先从“内在起点与外部表达是否一致”来观察此事。第${result.movingLine}爻是本次结构中的变化点，适合特别留意${MOVING_LINE_FOCUS[result.movingLine]}。体卦为${result.ti.name}（${result.ti.element}），用卦为${result.yong.name}（${result.yong.element}），关系为${result.tiYongRelation}。${result.elementInteraction}`,
    huGuaInterpretation: `${describeStructure(result, "hu")}互卦不替你给出结论，更适合用来检查事情推进中容易被忽略的内在联系。`,
    bianGuaInterpretation: `${describeStructure(result, "bian")}它并不代表注定的结果，而是提示：当关键条件或应对方式改变后，可以重新检视选择是否仍与最初所问一致。`,
    modernReflection: `【本地演示解读】以下内容由固定规则依据程序计算出的卦象生成，不是 AI 在线解读，也不构成预测或专业建议。\n\n面对“${result.question}”，可以先尝试：${RELATION_ACTION[result.tiYongRelation]}。把动作缩小到一次沟通、一项核实或一个可逆的小实验，并为复盘预留明确时间。此刻最值得先验证、而不是继续猜测的关键条件是什么？`,
  };
}

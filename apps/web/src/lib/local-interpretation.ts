import type {
  AIInterpretation,
  GuaInfluence,
  GuaResult,
  InfluenceRelation,
  Trigram,
} from "./types";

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

const INFLUENCE_MEANING: Record<InfluenceRelation, string> = {
  生体: "外部条件可能补充主体所需",
  克体: "外部条件可能形成约束或压力",
  比和: "内外条件较容易形成呼应",
  体生: "主体需要持续投入资源或精力",
  体克: "主体具有一定主动调整空间，也要承担控制成本",
};

type LocalStrategy = "顺势推进" | "等待观察" | "调整策略" | "收缩防守";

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

function describeInfluence(influence: GuaInfluence): string {
  return `${influence.role}${influence.trigram.name}（${influence.trigram.element}）与原体卦呈${influence.relation}，可理解为${INFLUENCE_MEANING[influence.relation]}`;
}

function describeCounts(result: GuaResult): string {
  const counts = result.influenceCounts;
  return `四项作用中，生体${counts.nourishingTi}项、克体${counts.restrainingTi}项、比和${counts.sameElement}项、体生${counts.drainingTi}项、体克${counts.controlledByTi}项`;
}

function chooseStrategy(result: GuaResult): LocalStrategy {
  const counts = result.influenceCounts;
  const support = counts.nourishingTi + counts.sameElement;

  if (counts.restrainingTi >= 2 && counts.restrainingTi > support) {
    return "收缩防守";
  }
  if (counts.drainingTi >= 2 && counts.drainingTi > support) {
    return "调整策略";
  }
  if (support >= 2 && support >= counts.restrainingTi + counts.drainingTi) {
    return "顺势推进";
  }
  return "等待观察";
}

function strategyReason(result: GuaResult, strategy: LocalStrategy): string {
  const counts = result.influenceCounts;
  if (strategy === "收缩防守") {
    return `克体作用有${counts.restrainingTi}项，现阶段更需要先降低外部约束带来的不可逆风险`;
  }
  if (strategy === "调整策略") {
    return `体生作用有${counts.drainingTi}项，持续投入可能放大资源与精力消耗`;
  }
  if (strategy === "顺势推进") {
    return `生体与比和合计${counts.nourishingTi + counts.sameElement}项，可用支持和内外呼应相对更值得先验证`;
  }
  return "支持、压力与投入信号并不集中，先补足关键事实比立即扩大行动更稳妥";
}

function strategyFocus(strategy: LocalStrategy): string {
  const focuses: Record<LocalStrategy, string> = {
    顺势推进: "可用支持与关键约束",
    等待观察: "尚未明确的现实条件",
    调整策略: "投入方式与资源消耗",
    收缩防守: "外部压力与不可逆风险",
  };
  return focuses[strategy];
}

/**
 * 在外部 AI 不可用时生成可重复、无古籍引文的演示解读。
 * 卦象事实全部来自确定性引擎；这里不重新起卦，也不作结果预测。
 */
export function createLocalInterpretation(result: GuaResult): AIInterpretation {
  const upper = result.benGua.trigrams.upper;
  const lower = result.benGua.trigrams.lower;
  const [benYong, tiHu, yongHu, changedYong] = result.influences;
  const strategy = chooseStrategy(result);
  const reason = strategyReason(result, strategy);
  const countsDescription = describeCounts(result);

  return {
    benGuaInterpretation: `传统象意：${result.benGua.name}由上${upper.name}（${upper.nature}，侧重${perspective(upper)}）与下${lower.name}（${lower.nature}，侧重${perspective(lower)}）构成。体卦为${result.ti.name}（${result.ti.element}），用卦为${result.yong.name}（${result.yong.element}），关系为${result.tiYongRelation}；${describeInfluence(benYong)}。\n\n现实含义：当前可先检查内在起点与外部表达是否一致。第${result.movingLine}爻是结构中的变化点，尤其适合留意${MOVING_LINE_FOCUS[result.movingLine]}。${result.elementInteraction}`,
    huGuaInterpretation: `传统象意：${describeStructure(result, "hu")}${describeInfluence(tiHu)}；${describeInfluence(yongHu)}。\n\n现实含义：互卦不替你给出结论，而是提示事情推进中的中间过程。可以分别检查与主体联系更近的内在变化，以及外部执行条件是否正在形成支持、消耗或约束。`,
    bianGuaInterpretation: `传统象意：${describeStructure(result, "bian")}${describeInfluence(changedYong)}。\n\n现实含义：这不是注定的结果，而是提示关键条件或应对方式改变后，后续方向可能随之调整。重新核对变化后的现实要求是否仍与最初所问一致，会比把变卦当成结论更有帮助。`,
    overallInterpretation: `面对“${result.question}”，本卦先呈现当前基础与体用关系，互卦补充中间过程，变卦则显示应对方式变化后需要重新检查的方向。${countsDescription}。这些数量是程序锁定的结构事实，可用来辨认支持、压力、投入与主动空间如何共同作用，不宜单独换算成吉凶。\n\n综合来看，当前更适合把注意力放在${strategyFocus(strategy)}上。${reason}；真正的转折点在于${MOVING_LINE_FOCUS[result.movingLine]}能否获得现实反馈，并据此决定继续、调整或暂停。`,
    plumSummary: `当前宜${strategy}：先看清${strategyFocus(strategy)}，再依据现实反馈调整。`,
    modernReflection: `【本地演示解读】以下内容由固定规则依据程序计算出的卦象生成，不是 AI 在线解读，也不构成预测或专业建议。\n\n关于“${result.question}”，当前可把${strategy}作为主策略：${RELATION_ACTION[result.tiYongRelation]}。核心矛盾是行动意愿与${strategyFocus(strategy)}之间能否形成可验证的配合。\n\n${reason}。需要留意的风险是把结构信号误当成确定结果，或在关键条件尚未核实时投入过多。\n\n- 围绕“${result.question}”写下当前最需要确认的一项事实，并标明它来自已有证据还是推测。\n- 针对${MOVING_LINE_FOCUS[result.movingLine]}，完成一次与问题直接相关的沟通、核实或小范围尝试。\n- 记录这次尝试带来的现实反馈，再决定保持${strategy}还是调整下一步。`,
  };
}

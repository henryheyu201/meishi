import type {
  GuaResult,
  TrigramNumber,
  MovingLinePosition,
  Hexagram,
  YaoLine,
  TiYongRelationship,
} from "./types";
import {
  TRIGRAMS,
  getHexagramInfo,
  getYaoLabel,
  findTrigramByLines,
  getElementRelation,
} from "./gua-data";

/**
 * 梅事起卦规则 v1 — 唯一权威计算引擎
 *
 * 下卦 = 第一组整数 % 8，余0为坤8
 * 上卦 = 第二组整数 % 8，余0为坤8
 * 动爻 = 第三组整数 % 6，余0为第六爻
 */

/** 计算八卦数 (1-8) */
function calcTrigramNum(n: number): TrigramNumber {
  const remainder = n % 8;
  return (remainder === 0 ? 8 : remainder) as TrigramNumber;
}

/** 计算动爻 (1-6) */
function calcMovingLine(n: number): MovingLinePosition {
  const remainder = n % 6;
  return (remainder === 0 ? 6 : remainder) as MovingLinePosition;
}

/** 构建完整的六爻卦象 */
function buildHexagram(
  upperNum: TrigramNumber,
  lowerNum: TrigramNumber,
  movingLine: MovingLinePosition | null
): Hexagram {
  const upper = TRIGRAMS[upperNum];
  const lower = TRIGRAMS[lowerNum];
  const info = getHexagramInfo(upperNum, lowerNum);

  // 六爻从下往上: 下卦的三爻 + 上卦的三爻
  const lowerLines = lower.lines;
  const upperLines = upper.lines;

  const lines: YaoLine[] = [];
  for (let i = 0; i < 3; i++) {
    const position = (i + 1) as MovingLinePosition;
    const type = lowerLines[i];
    lines.push({
      position,
      type,
      isMoving: movingLine === position,
      label: getYaoLabel(position, type),
    });
  }
  for (let i = 0; i < 3; i++) {
    const position = (i + 4) as MovingLinePosition;
    const type = upperLines[i];
    lines.push({
      position,
      type,
      isMoving: movingLine === position,
      label: getYaoLabel(position, type),
    });
  }

  return {
    trigrams: { upper, lower },
    lines,
    name: info.name,
    index: info.index,
  };
}

/** 构建互卦（本卦二三四爻为下卦，三四五爻为上卦） */
function buildHuGua(sourceGua: Hexagram): Hexagram {
  // 来源卦 lines[1], lines[2], lines[3] (二、三、四爻) → 互卦下卦
  // 来源卦 lines[2], lines[3], lines[4] (三、四、五爻) → 互卦上卦
  const huLowerLines = [
    sourceGua.lines[1].type,
    sourceGua.lines[2].type,
    sourceGua.lines[3].type,
  ] as ["yang" | "yin", "yang" | "yin", "yang" | "yin"];

  const huUpperLines = [
    sourceGua.lines[2].type,
    sourceGua.lines[3].type,
    sourceGua.lines[4].type,
  ] as ["yang" | "yin", "yang" | "yin", "yang" | "yin"];

  const lowerNum = findTrigramByLines(huLowerLines);
  const upperNum = findTrigramByLines(huUpperLines);

  return buildHexagram(upperNum, lowerNum, null);
}

/** 构建变卦（翻转唯一动爻） */
function buildBianGua(
  benGua: Hexagram,
  movingLine: MovingLinePosition
): Hexagram {
  // Flip the moving line in the original trigrams
  const upperLines = [...benGua.trigrams.upper.lines] as [
    "yang" | "yin",
    "yang" | "yin",
    "yang" | "yin"
  ];
  const lowerLines = [...benGua.trigrams.lower.lines] as [
    "yang" | "yin",
    "yang" | "yin",
    "yang" | "yin"
  ];

  // Flip the moving line
  const flip = (t: "yang" | "yin"): "yang" | "yin" =>
    t === "yang" ? "yin" : "yang";

  if (movingLine <= 3) {
    // 动爻在下卦
    lowerLines[movingLine - 1] = flip(lowerLines[movingLine - 1]);
  } else {
    // 动爻在上卦
    upperLines[movingLine - 4] = flip(upperLines[movingLine - 4]);
  }

  const newLower = findTrigramByLines(lowerLines);
  const newUpper = findTrigramByLines(upperLines);

  return buildHexagram(newUpper, newLower, movingLine);
}

/** 计算体用关系 */
function calcTiYong(
  benGua: Hexagram,
  movingLine: MovingLinePosition
): {
  ti: (typeof TRIGRAMS)[TrigramNumber];
  yong: (typeof TRIGRAMS)[TrigramNumber];
  relation: TiYongRelationship;
  interaction: string;
} {
  // 动爻在初、二、三爻 → 下卦为用，上卦为体
  // 动爻在四、五、上爻 → 上卦为用，下卦为体
  const isLowerMoving = movingLine <= 3;

  const ti = isLowerMoving
    ? benGua.trigrams.upper
    : benGua.trigrams.lower;
  const yong = isLowerMoving
    ? benGua.trigrams.lower
    : benGua.trigrams.upper;

  // 五行生克
  const tiElement = ti.element;
  const yongElement = yong.element;

  // 体用关系
  // 体生用 → 泄
  // 用生体 → 生 (吉)
  // 体克用 → 克 (吉)
  // 用克体 → 克 (凶)
  // 体用同五行 → 比和 (吉)
  let relation: TiYongRelationship;
  let interaction: string;

  if (tiElement === yongElement) {
    relation = "体用比和";
    interaction = `体卦${ti.name}(${tiElement})与用卦${yong.name}(${yongElement})五行相同，可从内外协调、彼此呼应的角度观察此事。`;
  } else {
    const rel = getElementRelation(tiElement, yongElement);
    if (rel === "生") {
      // ti generates yong
      relation = "体生用";
      interaction = `体卦${ti.name}(${tiElement})生用卦${yong.name}(${yongElement})，可理解为自身资源向外投入，提醒留意精力分配与推进节奏。`;
    } else if (rel === "被生") {
      relation = "用生体";
      interaction = `用卦${yong.name}(${yongElement})生体卦${ti.name}(${tiElement})，可理解为外部条件可能提供支持，适合识别并接住可用资源。`;
    } else if (rel === "克") {
      relation = "体克用";
      interaction = `体卦${ti.name}(${tiElement})克用卦${yong.name}(${yongElement})，可理解为自身具有一定主动性，同时需要评估控制成本。`;
    } else {
      relation = "用克体";
      interaction = `用卦${yong.name}(${yongElement})克体卦${ti.name}(${tiElement})，可理解为外部要求带来较强压力，宜先识别约束再选择应对方式。`;
    }
  }

  return { ti, yong, relation, interaction };
}

/**
 * 梅事起卦 — 唯一正式计算入口
 *
 * @param question 用户问题
 * @param group1 第一组三位字符串 (如 "012")
 * @param group2 第二组三位字符串 (如 "345")
 * @param group3 第三组三位字符串 (如 "678")
 * @returns 完整卦象结果
 */
export function calculateGua(
  question: string,
  group1: string,
  group2: string,
  group3: string
): GuaResult {
  if (!question.trim()) {
    throw new Error("请先输入问题");
  }

  for (const group of [group1, group2, group3]) {
    if (!/^\d{3}$/.test(group)) {
      throw new Error("每组数字必须恰好包含三位数字");
    }
  }

  // Parse integers
  const n1 = parseInt(group1, 10);
  const n2 = parseInt(group2, 10);
  const n3 = parseInt(group3, 10);

  // Calculate trigrams and moving line
  const lowerNum = calcTrigramNum(n1);
  const upperNum = calcTrigramNum(n2);
  const movingLine = calcMovingLine(n3);

  // Build hexagrams
  const benGua = buildHexagram(upperNum, lowerNum, movingLine);
  const bianGua = buildBianGua(benGua, movingLine);
  const isPureQianOrKun =
    (upperNum === 1 && lowerNum === 1) ||
    (upperNum === 8 && lowerNum === 8);
  const huGua = buildHuGua(isPureQianOrKun ? bianGua : benGua);

  // Calculate Ti Yong
  const { ti, yong, relation, interaction } = calcTiYong(benGua, movingLine);

  return {
    question,
    groups: [group1, group2, group3],
    groupInts: [n1, n2, n3],
    upperTrigramNum: upperNum,
    lowerTrigramNum: lowerNum,
    movingLine,
    benGua,
    huGua,
    bianGua,
    ti,
    yong,
    tiYongRelation: relation,
    elementInteraction: interaction,
  };
}

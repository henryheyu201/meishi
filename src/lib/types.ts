/** 八卦编号：先天八卦数 */
export type TrigramNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** 五行 */
export type FiveElement = "金" | "木" | "水" | "火" | "土";

/** 爻的阴阳 */
export type LineType = "yang" | "yin";

/** 动爻位置 (1-6) */
export type MovingLinePosition = 1 | 2 | 3 | 4 | 5 | 6;

/** 体用关系 */
export type TiYongRelationship =
  | "体生用" // 泄 — draining
  | "用生体" // 生 — nourishing
  | "体克用" // 克 — controlling (favorable)
  | "用克体" // 克 — being controlled (unfavorable)
  | "体用比和"; // harmonious

/** 其他卦对原体卦的五行作用 */
export type InfluenceRelation =
  | "生体"
  | "克体"
  | "比和"
  | "体生"
  | "体克";

/** 参与综合判断的卦象位置 */
export type InfluenceRole =
  | "本卦用卦"
  | "体互卦"
  | "用互卦"
  | "变卦用卦";

/** 八卦定义 */
export interface Trigram {
  number: TrigramNumber;
  name: string;
  symbol: string; // Unicode trigram symbol
  element: FiveElement;
  lines: LineType[]; // 3 lines, bottom to top
  nature: string;
  direction: string;
  unicode: string;
}

/** 六十四卦定义 */
export interface HexagramInfo {
  upper: TrigramNumber;
  lower: TrigramNumber;
  name: string;
  index: number; // Traditional sequence number (1-64)
}

/** 爻 */
export interface YaoLine {
  position: MovingLinePosition;
  type: LineType;
  isMoving: boolean;
  label: string; // 初六, 九二, etc.
}

/** 完整卦象 */
export interface Hexagram {
  trigrams: {
    upper: Trigram;
    lower: Trigram;
  };
  lines: YaoLine[];
  name: string;
  index: number;
}

/** 单个卦对原体卦的作用事实 */
export interface GuaInfluence {
  role: InfluenceRole;
  trigram: Trigram;
  relation: InfluenceRelation;
}

/** 全部作用关系的数量统计 */
export interface InfluenceCounts {
  nourishingTi: number; // 生体
  restrainingTi: number; // 克体
  sameElement: number; // 比和
  drainingTi: number; // 体生
  controlledByTi: number; // 体克
}

/** 计算结果 */
export interface GuaResult {
  // Input
  question: string;
  groups: [string, string, string]; // The three 3-digit groups as displayed
  groupInts: [number, number, number]; // Parsed integers

  // Calculations
  upperTrigramNum: TrigramNumber;
  lowerTrigramNum: TrigramNumber;
  movingLine: MovingLinePosition;

  // Hexagrams
  benGua: Hexagram; // 本卦
  huGua: Hexagram; // 互卦
  bianGua: Hexagram; // 变卦

  // Ti Yong
  ti: Trigram; // 体卦
  yong: Trigram; // 用卦
  tiYongRelation: TiYongRelationship;

  // 本卦用卦、体互、用互、变卦用卦相对原体卦的锁定事实
  influences: GuaInfluence[];
  influenceCounts: InfluenceCounts;

  // Five element interaction description
  elementInteraction: string;
}

/** DeepSeek interpretation output */
export interface AIInterpretation {
  benGuaInterpretation: string; // 本卦解读
  huGuaInterpretation: string; // 互卦解读
  bianGuaInterpretation: string; // 变卦解读
  overallInterpretation: string; // 三卦综合解读
  plumSummary?: string; // 一句卦象总结，旧记录可能没有
  modernReflection: string; // 当代转译与反思问题
}

/** 历史记录条目 */
export interface HistoryEntry {
  id: string;
  timestamp: number;
  question: string;
  groups: [string, string, string];
  result: GuaResult;
  interpretation: AIInterpretation | null;
  nextStep?: string;
}

/** 新生成的梅花必须带有用户确认的最小行动。 */
export interface PlumEntry extends Omit<HistoryEntry, "nextStep"> {
  nextStep: string;
}

export type TreeHoleMessageRole = "user" | "assistant";

export interface TreeHoleMessage {
  id: string;
  role: TreeHoleMessageRole;
  content: string;
  timestamp: number;
}

export interface TreeHoleState {
  id: "main";
  messages: TreeHoleMessage[];
  selectedPlumIds: string[];
  updatedAt: number;
}

/** API 请求 */
export interface InterpretRequest {
  question: string;
  groups: [string, string, string];
  benGuaName: string;
  huGuaName: string;
  bianGuaName: string;
  movingLine: number;
  upperTrigramName: string;
  lowerTrigramName: string;
  upperElement: FiveElement;
  lowerElement: FiveElement;
  tiName: string;
  yongName: string;
  tiElement: FiveElement;
  yongElement: FiveElement;
  tiYongRelation: string;
  elementInteraction: string;
  lines: {
    position: number;
    type: LineType;
    isMoving: boolean;
    label: string;
  }[];
}

/** API 响应 */
export interface InterpretResponse {
  success: boolean;
  data?: AIInterpretation;
  error?: string;
  suggestion?: string; // "建议重新起卦"
}

import type { Trigram, TrigramNumber, HexagramInfo, FiveElement } from "./types";

/**
 * 先天八卦数据
 * 乾1、兑2、离3、震4、巽5、坎6、艮7、坤8
 *
 * 爻从下往上排列: lines[0] = 初爻(bottom), lines[1] = 中爻, lines[2] = 上爻(top)
 */
export const TRIGRAMS: Record<TrigramNumber, Trigram> = {
  1: {
    number: 1,
    name: "乾",
    symbol: "☰",
    element: "金",
    lines: ["yang", "yang", "yang"],
    nature: "天",
    direction: "西北",
    unicode: "☰",
  },
  2: {
    number: 2,
    name: "兑",
    symbol: "☱",
    element: "金",
    lines: ["yang", "yang", "yin"],
    nature: "泽",
    direction: "西",
    unicode: "☱",
  },
  3: {
    number: 3,
    name: "离",
    symbol: "☲",
    element: "火",
    lines: ["yang", "yin", "yang"],
    nature: "火",
    direction: "南",
    unicode: "☲",
  },
  4: {
    number: 4,
    name: "震",
    symbol: "☳",
    element: "木",
    lines: ["yang", "yin", "yin"],
    nature: "雷",
    direction: "东",
    unicode: "☳",
  },
  5: {
    number: 5,
    name: "巽",
    symbol: "☴",
    element: "木",
    lines: ["yin", "yang", "yang"],
    nature: "风",
    direction: "东南",
    unicode: "☴",
  },
  6: {
    number: 6,
    name: "坎",
    symbol: "☵",
    element: "水",
    lines: ["yin", "yang", "yin"],
    nature: "水",
    direction: "北",
    unicode: "☵",
  },
  7: {
    number: 7,
    name: "艮",
    symbol: "☶",
    element: "土",
    lines: ["yin", "yin", "yang"],
    nature: "山",
    direction: "东北",
    unicode: "☶",
  },
  8: {
    number: 8,
    name: "坤",
    symbol: "☷",
    element: "土",
    lines: ["yin", "yin", "yin"],
    nature: "地",
    direction: "西南",
    unicode: "☷",
  },
};

/**
 * 六十四卦名称映射
 * key = `${upperNum}-${lowerNum}`
 */
const HEXAGRAM_NAMES: Record<string, { name: string; index: number }> = {
  "1-1": { name: "乾为天", index: 1 },
  "1-2": { name: "天泽履", index: 10 },
  "1-3": { name: "天火同人", index: 13 },
  "1-4": { name: "天雷无妄", index: 25 },
  "1-5": { name: "天风姤", index: 44 },
  "1-6": { name: "天水讼", index: 6 },
  "1-7": { name: "天山遁", index: 33 },
  "1-8": { name: "天地否", index: 12 },

  "2-1": { name: "泽天夬", index: 43 },
  "2-2": { name: "兑为泽", index: 58 },
  "2-3": { name: "泽火革", index: 49 },
  "2-4": { name: "泽雷随", index: 17 },
  "2-5": { name: "泽风大过", index: 28 },
  "2-6": { name: "泽水困", index: 47 },
  "2-7": { name: "泽山咸", index: 31 },
  "2-8": { name: "泽地萃", index: 45 },

  "3-1": { name: "火天大有", index: 14 },
  "3-2": { name: "火泽睽", index: 38 },
  "3-3": { name: "离为火", index: 30 },
  "3-4": { name: "火雷噬嗑", index: 21 },
  "3-5": { name: "火风鼎", index: 50 },
  "3-6": { name: "火水未济", index: 64 },
  "3-7": { name: "火山旅", index: 56 },
  "3-8": { name: "火地晋", index: 35 },

  "4-1": { name: "雷天大壮", index: 34 },
  "4-2": { name: "雷泽归妹", index: 54 },
  "4-3": { name: "雷火丰", index: 55 },
  "4-4": { name: "震为雷", index: 51 },
  "4-5": { name: "雷风恒", index: 32 },
  "4-6": { name: "雷水解", index: 40 },
  "4-7": { name: "雷山小过", index: 62 },
  "4-8": { name: "雷地豫", index: 16 },

  "5-1": { name: "风天小畜", index: 9 },
  "5-2": { name: "风泽中孚", index: 61 },
  "5-3": { name: "风火家人", index: 37 },
  "5-4": { name: "风雷益", index: 42 },
  "5-5": { name: "巽为风", index: 57 },
  "5-6": { name: "风水涣", index: 59 },
  "5-7": { name: "风山渐", index: 53 },
  "5-8": { name: "风地观", index: 20 },

  "6-1": { name: "水天需", index: 5 },
  "6-2": { name: "水泽节", index: 60 },
  "6-3": { name: "水火既济", index: 63 },
  "6-4": { name: "水雷屯", index: 3 },
  "6-5": { name: "水风井", index: 48 },
  "6-6": { name: "坎为水", index: 29 },
  "6-7": { name: "水山蹇", index: 39 },
  "6-8": { name: "水地比", index: 8 },

  "7-1": { name: "山天大畜", index: 26 },
  "7-2": { name: "山泽损", index: 41 },
  "7-3": { name: "山火贲", index: 22 },
  "7-4": { name: "山雷颐", index: 27 },
  "7-5": { name: "山风蛊", index: 18 },
  "7-6": { name: "山水蒙", index: 4 },
  "7-7": { name: "艮为山", index: 52 },
  "7-8": { name: "山地剥", index: 23 },

  "8-1": { name: "地天泰", index: 11 },
  "8-2": { name: "地泽临", index: 19 },
  "8-3": { name: "地火明夷", index: 36 },
  "8-4": { name: "地雷复", index: 24 },
  "8-5": { name: "地风升", index: 46 },
  "8-6": { name: "地水师", index: 7 },
  "8-7": { name: "地山谦", index: 15 },
  "8-8": { name: "坤为地", index: 2 },
};

/** 获取六十四卦信息 */
export function getHexagramInfo(
  upper: TrigramNumber,
  lower: TrigramNumber
): HexagramInfo {
  const key = `${upper}-${lower}`;
  const data = HEXAGRAM_NAMES[key];
  if (!data) {
    throw new Error(`未知卦象: 上${upper}下${lower}`);
  }
  return { upper, lower, ...data };
}

/** 五行生克关系说明 */
export const FIVE_ELEMENT_RELATIONS: Record<
  string,
  Record<string, string>
> = {
  金: { 金: "比和", 木: "金克木", 水: "金生水", 火: "火克金", 土: "土生金" },
  木: { 金: "金克木", 木: "比和", 水: "水生木", 火: "木生火", 土: "木克土" },
  水: { 金: "金生水", 木: "水生木", 水: "比和", 火: "水克火", 土: "土克水" },
  火: { 金: "火克金", 木: "木生火", 水: "水克火", 火: "比和", 土: "火生土" },
  土: { 金: "土生金", 木: "木克土", 水: "土克水", 火: "火生土", 土: "比和" },
};

/** 五行生克方向: "生" | "克" | "比和" */
export function getElementRelation(
  from: FiveElement,
  to: FiveElement
): "生" | "克" | "被生" | "被克" | "比和" {
  if (from === to) return "比和";

  // 生: 木→火→土→金→水→木
  const generates: Record<FiveElement, FiveElement> = {
    木: "火",
    火: "土",
    土: "金",
    金: "水",
    水: "木",
  };

  // 克: 木→土→水→火→金→木
  const controls: Record<FiveElement, FiveElement> = {
    木: "土",
    土: "水",
    水: "火",
    火: "金",
    金: "木",
  };

  if (generates[from] === to) return "生";
  if (controls[from] === to) return "克";
  if (controls[to] === from) return "被克";
  return "被生";
}

/** 爻位名称 */
export function getYaoLabel(
  position: number,
  type: "yang" | "yin"
): string {
  if (!Number.isInteger(position) || position < 1 || position > 6) {
    throw new Error(`无效爻位: ${position}`);
  }

  const value = type === "yang" ? "九" : "六";
  if (position === 1) return `初${value}`;
  if (position === 6) return `上${value}`;
  return `${value}${["", "", "二", "三", "四", "五"][position]}`;
}

/**
 * 根据三爻结构查找对应的八卦编号
 * lines: 3条爻，从下往上
 */
export function findTrigramByLines(lines: ["yang" | "yin", "yang" | "yin", "yang" | "yin"]): TrigramNumber {
  for (const num of [1, 2, 3, 4, 5, 6, 7, 8] as TrigramNumber[]) {
    const trigram = TRIGRAMS[num];
    if (
      trigram.lines[0] === lines[0] &&
      trigram.lines[1] === lines[1] &&
      trigram.lines[2] === lines[2]
    ) {
      return num;
    }
  }
  throw new Error(`找不到匹配的卦: ${lines.join(",")}`);
}

import { calculateGua } from "./gua-engine";
import { TRIGRAMS, getHexagramInfo } from "./gua-data";
import { createLocalInterpretation } from "./local-interpretation";
import type { TrigramNumber } from "./types";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAIL: ${message}`);
}

function changedLineCount(
  original: ReturnType<typeof calculateGua>["benGua"],
  changed: ReturnType<typeof calculateGua>["bianGua"]
): number {
  return original.lines.filter((line, index) => line.type !== changed.lines[index].type).length;
}

export function runTests(): void {
  const golden = calculateGua("黄金用例", "105", "789", "267");
  assert(golden.upperTrigramNum === 1, "第一组应取上卦乾");
  assert(golden.lowerTrigramNum === 5, "第二组应取下卦巽");
  assert(golden.movingLine === 3, "第三组267应取三爻动");
  assert(golden.benGua.name === "天风姤", "黄金用例本卦应为天风姤");
  assert(golden.huGua.name === "乾为天", "黄金用例互卦应为乾为天");
  assert(golden.bianGua.name === "天水讼", "黄金用例变卦应为天水讼");
  assert(golden.ti.name === "乾" && golden.yong.name === "巽", "黄金用例应为体乾用巽");
  assert(golden.tiYongRelation === "体克用", "黄金用例体用关系应为体克用");
  assert(golden.influences.length === 4, "综合判断应包含四个阶段作用");
  assert(
    golden.influences.map((item) => item.role).join(",") ===
      "本卦用卦,体互卦,用互卦,变卦用卦",
    "综合判断阶段顺序应固定"
  );
  assert(
    golden.influences[0].trigram.number === golden.yong.number &&
      golden.influences[0].relation === "体克",
    "本卦用卦应相对原体卦计算作用"
  );
  assert(
    golden.influences[1].trigram.number === golden.huGua.trigrams.upper.number,
    "体在上时互卦上卦应为体互"
  );
  assert(
    golden.influences[2].trigram.number === golden.huGua.trigrams.lower.number,
    "体在上时互卦下卦应为用互"
  );
  assert(
    golden.influences[3].trigram.number === golden.bianGua.trigrams.lower.number,
    "动爻在下时变卦下卦应为变卦用卦"
  );
  assert(
    golden.influenceCounts.nourishingTi === 0 &&
      golden.influenceCounts.restrainingTi === 0 &&
      golden.influenceCounts.sameElement === 2 &&
      golden.influenceCounts.drainingTi === 1 &&
      golden.influenceCounts.controlledByTi === 1,
    "黄金用例作用关系统计应准确"
  );

  const localInterpretation = createLocalInterpretation(golden);
  assert(
    Boolean(localInterpretation.overallInterpretation.trim()),
    "本地降级必须生成综合解读"
  );
  assert(
    Boolean(localInterpretation.plumSummary?.trim()) &&
      localInterpretation.plumSummary!.length <= 60,
    "本地降级必须生成不超过60字的一句总结"
  );
  assert(
    (localInterpretation.modernReflection.match(/^- /gm) || []).length >= 2,
    "本地降级必须生成结构化行动清单"
  );

  const zero = calculateGua("余零", "000", "016", "000");
  assert(zero.upperTrigramNum === 8, "第一组余0应取上卦坤");
  assert(zero.lowerTrigramNum === 8, "第二组余0应取下卦坤");
  assert(zero.movingLine === 6, "第三组余0应取第六爻");

  const onlyThirdControlsMoving = calculateGua("动爻", "001", "002", "004");
  assert(onlyThirdControlsMoving.movingLine === 4, "动爻只使用第三组数字");

  const normalHu = calculateGua("互卦", "001", "008", "003");
  assert(normalHu.benGua.name === "天地否", "第一组乾第二组坤应为天地否");
  assert(normalHu.huGua.name === "风山渐", "天地否互卦应为风山渐");

  const pureQian = calculateGua("乾卦特例", "001", "001", "002");
  assert(pureQian.benGua.name === "乾为天", "纯乾本卦应正确");
  assert(pureQian.bianGua.name === "天火同人", "乾二爻变应为天火同人");
  assert(pureQian.huGua.name === "天风姤", "纯乾应从变卦取互卦");
  assert(pureQian.ti.name === "乾" && pureQian.yong.name === "乾", "纯乾应为体用皆乾");
  assert(pureQian.tiYongRelation === "体用比和", "纯乾体用应比和");

  const pureKun = calculateGua("坤卦特例", "008", "008", "002");
  assert(pureKun.benGua.name === "坤为地", "纯坤本卦应正确");
  assert(pureKun.bianGua.name === "地水师", "坤二爻变应为地水师");
  assert(pureKun.huGua.name === "地雷复", "纯坤应从变卦取互卦");
  assert(pureKun.ti.name === "坤" && pureKun.yong.name === "坤", "纯坤应为体用皆坤");
  assert(pureKun.tiYongRelation === "体用比和", "纯坤体用应比和");

  assert(changedLineCount(golden.benGua, golden.bianGua) === 1, "变卦只能翻转一个动爻");
  assert(golden.benGua.lines[2].isMoving, "本卦第三爻应标记为动爻");
  assert(golden.ti.number === golden.benGua.trigrams.upper.number, "动爻1-3时上卦为体");
  assert(golden.yong.number === golden.benGua.trigrams.lower.number, "动爻1-3时下卦为用");

  const upperMoving = calculateGua("体用", "001", "003", "004");
  assert(upperMoving.ti.number === upperMoving.benGua.trigrams.lower.number, "动爻4-6时下卦为体");
  assert(upperMoving.yong.number === upperMoving.benGua.trigrams.upper.number, "动爻4-6时上卦为用");
  assert(upperMoving.tiYongRelation === "体克用", "体离火、用乾金应为体克用");
  assert(
    upperMoving.influences[1].trigram.number === upperMoving.huGua.trigrams.lower.number,
    "体在下时互卦下卦应为体互"
  );
  assert(
    upperMoving.influences[2].trigram.number === upperMoving.huGua.trigrams.upper.number,
    "体在下时互卦上卦应为用互"
  );
  assert(
    upperMoving.influences[3].trigram.number === upperMoving.bianGua.trigrams.upper.number,
    "动爻在上时变卦上卦应为变卦用卦"
  );

  const leadingZero = calculateGua("前导零", "012", "003", "000");
  assert(leadingZero.groups[0] === "012" && leadingZero.groupInts[0] === 12, "前导零须保留展示并按整数计算");
  assert(leadingZero.upperTrigramNum === 4, "前导零不应改变第一组上卦取余");
  assert(leadingZero.lowerTrigramNum === 3, "前导零不应改变第二组下卦取余");
  assert(leadingZero.movingLine === 6, "前导零组000应取第六爻");

  for (let upper = 1; upper <= 8; upper += 1) {
    for (let lower = 1; lower <= 8; lower += 1) {
      for (let moving = 1; moving <= 6; moving += 1) {
        const result = calculateGua(
          "全状态校验",
          String(upper).padStart(3, "0"),
          String(lower).padStart(3, "0"),
          String(moving).padStart(3, "0")
        );
        assert(result.benGua.name === getHexagramInfo(upper as TrigramNumber, lower as TrigramNumber).name, `状态 ${upper}-${lower}-${moving} 本卦有效`);
        assert(result.huGua.lines.length === 6 && result.bianGua.lines.length === 6, `状态 ${upper}-${lower}-${moving} 派生卦有效`);
        assert(changedLineCount(result.benGua, result.bianGua) === 1, `状态 ${upper}-${lower}-${moving} 只翻一爻`);
        const relationMap = {
          用生体: "生体",
          用克体: "克体",
          体用比和: "比和",
          体生用: "体生",
          体克用: "体克",
        } as const;
        assert(
          result.influences[0].relation === relationMap[result.tiYongRelation],
          `状态 ${upper}-${lower}-${moving} 本卦用卦关系一致`
        );
        const countTotal = Object.values(result.influenceCounts).reduce(
          (sum, count) => sum + count,
          0
        );
        assert(countTotal === 4, `状态 ${upper}-${lower}-${moving} 作用关系统计完整`);
      }
    }
  }

  assert(TRIGRAMS[4].lines.join(",") === "yang,yin,yin", "爻序必须自下而上");
  const allHexagrams = [] as Array<{ name: string; index: number }>;
  for (let upper = 1; upper <= 8; upper += 1) {
    for (let lower = 1; lower <= 8; lower += 1) {
      allHexagrams.push(getHexagramInfo(upper as TrigramNumber, lower as TrigramNumber));
    }
  }
  assert(new Set(allHexagrams.map((item) => item.name)).size === 64, "六十四卦名称必须完整且唯一");
  assert(new Set(allHexagrams.map((item) => item.index)).size === 64, "六十四卦序号必须完整且唯一");

  let invalidRejected = false;
  try {
    calculateGua("格式", "12", "003", "004");
  } catch {
    invalidRejected = true;
  }
  assert(invalidRejected, "非三位数字组必须拒绝");

  console.log("梅事起卦引擎：全部测试通过（含 384 个核心状态）");
}

if (typeof window === "undefined") runTests();

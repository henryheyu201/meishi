// src/lib/gua-data.ts
var TRIGRAMS = {
  1: {
    number: 1,
    name: "\u4E7E",
    symbol: "\u2630",
    element: "\u91D1",
    lines: ["yang", "yang", "yang"],
    nature: "\u5929",
    direction: "\u897F\u5317",
    unicode: "\u2630"
  },
  2: {
    number: 2,
    name: "\u5151",
    symbol: "\u2631",
    element: "\u91D1",
    lines: ["yang", "yang", "yin"],
    nature: "\u6CFD",
    direction: "\u897F",
    unicode: "\u2631"
  },
  3: {
    number: 3,
    name: "\u79BB",
    symbol: "\u2632",
    element: "\u706B",
    lines: ["yang", "yin", "yang"],
    nature: "\u706B",
    direction: "\u5357",
    unicode: "\u2632"
  },
  4: {
    number: 4,
    name: "\u9707",
    symbol: "\u2633",
    element: "\u6728",
    lines: ["yang", "yin", "yin"],
    nature: "\u96F7",
    direction: "\u4E1C",
    unicode: "\u2633"
  },
  5: {
    number: 5,
    name: "\u5DFD",
    symbol: "\u2634",
    element: "\u6728",
    lines: ["yin", "yang", "yang"],
    nature: "\u98CE",
    direction: "\u4E1C\u5357",
    unicode: "\u2634"
  },
  6: {
    number: 6,
    name: "\u574E",
    symbol: "\u2635",
    element: "\u6C34",
    lines: ["yin", "yang", "yin"],
    nature: "\u6C34",
    direction: "\u5317",
    unicode: "\u2635"
  },
  7: {
    number: 7,
    name: "\u826E",
    symbol: "\u2636",
    element: "\u571F",
    lines: ["yin", "yin", "yang"],
    nature: "\u5C71",
    direction: "\u4E1C\u5317",
    unicode: "\u2636"
  },
  8: {
    number: 8,
    name: "\u5764",
    symbol: "\u2637",
    element: "\u571F",
    lines: ["yin", "yin", "yin"],
    nature: "\u5730",
    direction: "\u897F\u5357",
    unicode: "\u2637"
  }
};
var HEXAGRAM_NAMES = {
  "1-1": { name: "\u4E7E\u4E3A\u5929", index: 1 },
  "1-2": { name: "\u5929\u6CFD\u5C65", index: 10 },
  "1-3": { name: "\u5929\u706B\u540C\u4EBA", index: 13 },
  "1-4": { name: "\u5929\u96F7\u65E0\u5984", index: 25 },
  "1-5": { name: "\u5929\u98CE\u59E4", index: 44 },
  "1-6": { name: "\u5929\u6C34\u8BBC", index: 6 },
  "1-7": { name: "\u5929\u5C71\u9041", index: 33 },
  "1-8": { name: "\u5929\u5730\u5426", index: 12 },
  "2-1": { name: "\u6CFD\u5929\u592C", index: 43 },
  "2-2": { name: "\u5151\u4E3A\u6CFD", index: 58 },
  "2-3": { name: "\u6CFD\u706B\u9769", index: 49 },
  "2-4": { name: "\u6CFD\u96F7\u968F", index: 17 },
  "2-5": { name: "\u6CFD\u98CE\u5927\u8FC7", index: 28 },
  "2-6": { name: "\u6CFD\u6C34\u56F0", index: 47 },
  "2-7": { name: "\u6CFD\u5C71\u54B8", index: 31 },
  "2-8": { name: "\u6CFD\u5730\u8403", index: 45 },
  "3-1": { name: "\u706B\u5929\u5927\u6709", index: 14 },
  "3-2": { name: "\u706B\u6CFD\u777D", index: 38 },
  "3-3": { name: "\u79BB\u4E3A\u706B", index: 30 },
  "3-4": { name: "\u706B\u96F7\u566C\u55D1", index: 21 },
  "3-5": { name: "\u706B\u98CE\u9F0E", index: 50 },
  "3-6": { name: "\u706B\u6C34\u672A\u6D4E", index: 64 },
  "3-7": { name: "\u706B\u5C71\u65C5", index: 56 },
  "3-8": { name: "\u706B\u5730\u664B", index: 35 },
  "4-1": { name: "\u96F7\u5929\u5927\u58EE", index: 34 },
  "4-2": { name: "\u96F7\u6CFD\u5F52\u59B9", index: 54 },
  "4-3": { name: "\u96F7\u706B\u4E30", index: 55 },
  "4-4": { name: "\u9707\u4E3A\u96F7", index: 51 },
  "4-5": { name: "\u96F7\u98CE\u6052", index: 32 },
  "4-6": { name: "\u96F7\u6C34\u89E3", index: 40 },
  "4-7": { name: "\u96F7\u5C71\u5C0F\u8FC7", index: 62 },
  "4-8": { name: "\u96F7\u5730\u8C6B", index: 16 },
  "5-1": { name: "\u98CE\u5929\u5C0F\u755C", index: 9 },
  "5-2": { name: "\u98CE\u6CFD\u4E2D\u5B5A", index: 61 },
  "5-3": { name: "\u98CE\u706B\u5BB6\u4EBA", index: 37 },
  "5-4": { name: "\u98CE\u96F7\u76CA", index: 42 },
  "5-5": { name: "\u5DFD\u4E3A\u98CE", index: 57 },
  "5-6": { name: "\u98CE\u6C34\u6DA3", index: 59 },
  "5-7": { name: "\u98CE\u5C71\u6E10", index: 53 },
  "5-8": { name: "\u98CE\u5730\u89C2", index: 20 },
  "6-1": { name: "\u6C34\u5929\u9700", index: 5 },
  "6-2": { name: "\u6C34\u6CFD\u8282", index: 60 },
  "6-3": { name: "\u6C34\u706B\u65E2\u6D4E", index: 63 },
  "6-4": { name: "\u6C34\u96F7\u5C6F", index: 3 },
  "6-5": { name: "\u6C34\u98CE\u4E95", index: 48 },
  "6-6": { name: "\u574E\u4E3A\u6C34", index: 29 },
  "6-7": { name: "\u6C34\u5C71\u8E47", index: 39 },
  "6-8": { name: "\u6C34\u5730\u6BD4", index: 8 },
  "7-1": { name: "\u5C71\u5929\u5927\u755C", index: 26 },
  "7-2": { name: "\u5C71\u6CFD\u635F", index: 41 },
  "7-3": { name: "\u5C71\u706B\u8D32", index: 22 },
  "7-4": { name: "\u5C71\u96F7\u9890", index: 27 },
  "7-5": { name: "\u5C71\u98CE\u86CA", index: 18 },
  "7-6": { name: "\u5C71\u6C34\u8499", index: 4 },
  "7-7": { name: "\u826E\u4E3A\u5C71", index: 52 },
  "7-8": { name: "\u5C71\u5730\u5265", index: 23 },
  "8-1": { name: "\u5730\u5929\u6CF0", index: 11 },
  "8-2": { name: "\u5730\u6CFD\u4E34", index: 19 },
  "8-3": { name: "\u5730\u706B\u660E\u5937", index: 36 },
  "8-4": { name: "\u5730\u96F7\u590D", index: 24 },
  "8-5": { name: "\u5730\u98CE\u5347", index: 46 },
  "8-6": { name: "\u5730\u6C34\u5E08", index: 7 },
  "8-7": { name: "\u5730\u5C71\u8C26", index: 15 },
  "8-8": { name: "\u5764\u4E3A\u5730", index: 2 }
};
function getHexagramInfo(upper, lower) {
  const key = `${upper}-${lower}`;
  const data = HEXAGRAM_NAMES[key];
  if (!data) {
    throw new Error(`\u672A\u77E5\u5366\u8C61: \u4E0A${upper}\u4E0B${lower}`);
  }
  return { upper, lower, ...data };
}
function getElementRelation(from, to) {
  if (from === to) return "\u6BD4\u548C";
  const generates = {
    \u6728: "\u706B",
    \u706B: "\u571F",
    \u571F: "\u91D1",
    \u91D1: "\u6C34",
    \u6C34: "\u6728"
  };
  const controls = {
    \u6728: "\u571F",
    \u571F: "\u6C34",
    \u6C34: "\u706B",
    \u706B: "\u91D1",
    \u91D1: "\u6728"
  };
  if (generates[from] === to) return "\u751F";
  if (controls[from] === to) return "\u514B";
  if (controls[to] === from) return "\u88AB\u514B";
  return "\u88AB\u751F";
}
function getYaoLabel(position, type) {
  if (!Number.isInteger(position) || position < 1 || position > 6) {
    throw new Error(`\u65E0\u6548\u723B\u4F4D: ${position}`);
  }
  const value = type === "yang" ? "\u4E5D" : "\u516D";
  if (position === 1) return `\u521D${value}`;
  if (position === 6) return `\u4E0A${value}`;
  return `${value}${["", "", "\u4E8C", "\u4E09", "\u56DB", "\u4E94"][position]}`;
}
function findTrigramByLines(lines) {
  for (const num of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const trigram = TRIGRAMS[num];
    if (trigram.lines[0] === lines[0] && trigram.lines[1] === lines[1] && trigram.lines[2] === lines[2]) {
      return num;
    }
  }
  throw new Error(`\u627E\u4E0D\u5230\u5339\u914D\u7684\u5366: ${lines.join(",")}`);
}

// src/lib/gua-engine.ts
function calcTrigramNum(n) {
  const remainder = n % 8;
  return remainder === 0 ? 8 : remainder;
}
function calcMovingLine(n) {
  const remainder = n % 6;
  return remainder === 0 ? 6 : remainder;
}
function buildHexagram(upperNum, lowerNum, movingLine) {
  const upper = TRIGRAMS[upperNum];
  const lower = TRIGRAMS[lowerNum];
  const info = getHexagramInfo(upperNum, lowerNum);
  const lowerLines = lower.lines;
  const upperLines = upper.lines;
  const lines = [];
  for (let i = 0; i < 3; i++) {
    const position = i + 1;
    const type = lowerLines[i];
    lines.push({
      position,
      type,
      isMoving: movingLine === position,
      label: getYaoLabel(position, type)
    });
  }
  for (let i = 0; i < 3; i++) {
    const position = i + 4;
    const type = upperLines[i];
    lines.push({
      position,
      type,
      isMoving: movingLine === position,
      label: getYaoLabel(position, type)
    });
  }
  return {
    trigrams: { upper, lower },
    lines,
    name: info.name,
    index: info.index
  };
}
function buildHuGua(sourceGua) {
  const huLowerLines = [
    sourceGua.lines[1].type,
    sourceGua.lines[2].type,
    sourceGua.lines[3].type
  ];
  const huUpperLines = [
    sourceGua.lines[2].type,
    sourceGua.lines[3].type,
    sourceGua.lines[4].type
  ];
  const lowerNum = findTrigramByLines(huLowerLines);
  const upperNum = findTrigramByLines(huUpperLines);
  return buildHexagram(upperNum, lowerNum, null);
}
function buildBianGua(benGua, movingLine) {
  const upperLines = [...benGua.trigrams.upper.lines];
  const lowerLines = [...benGua.trigrams.lower.lines];
  const flip = (t) => t === "yang" ? "yin" : "yang";
  if (movingLine <= 3) {
    lowerLines[movingLine - 1] = flip(lowerLines[movingLine - 1]);
  } else {
    upperLines[movingLine - 4] = flip(upperLines[movingLine - 4]);
  }
  const newLower = findTrigramByLines(lowerLines);
  const newUpper = findTrigramByLines(upperLines);
  return buildHexagram(newUpper, newLower, movingLine);
}
function calcTiYong(benGua, movingLine) {
  const isLowerMoving = movingLine <= 3;
  const ti = isLowerMoving ? benGua.trigrams.upper : benGua.trigrams.lower;
  const yong = isLowerMoving ? benGua.trigrams.lower : benGua.trigrams.upper;
  const tiElement = ti.element;
  const yongElement = yong.element;
  let relation;
  let interaction;
  if (tiElement === yongElement) {
    relation = "\u4F53\u7528\u6BD4\u548C";
    interaction = `\u4F53\u5366${ti.name}(${tiElement})\u4E0E\u7528\u5366${yong.name}(${yongElement})\u4E94\u884C\u76F8\u540C\uFF0C\u53EF\u4ECE\u5185\u5916\u534F\u8C03\u3001\u5F7C\u6B64\u547C\u5E94\u7684\u89D2\u5EA6\u89C2\u5BDF\u6B64\u4E8B\u3002`;
  } else {
    const rel = getElementRelation(tiElement, yongElement);
    if (rel === "\u751F") {
      relation = "\u4F53\u751F\u7528";
      interaction = `\u4F53\u5366${ti.name}(${tiElement})\u751F\u7528\u5366${yong.name}(${yongElement})\uFF0C\u53EF\u7406\u89E3\u4E3A\u81EA\u8EAB\u8D44\u6E90\u5411\u5916\u6295\u5165\uFF0C\u63D0\u9192\u7559\u610F\u7CBE\u529B\u5206\u914D\u4E0E\u63A8\u8FDB\u8282\u594F\u3002`;
    } else if (rel === "\u88AB\u751F") {
      relation = "\u7528\u751F\u4F53";
      interaction = `\u7528\u5366${yong.name}(${yongElement})\u751F\u4F53\u5366${ti.name}(${tiElement})\uFF0C\u53EF\u7406\u89E3\u4E3A\u5916\u90E8\u6761\u4EF6\u53EF\u80FD\u63D0\u4F9B\u652F\u6301\uFF0C\u9002\u5408\u8BC6\u522B\u5E76\u63A5\u4F4F\u53EF\u7528\u8D44\u6E90\u3002`;
    } else if (rel === "\u514B") {
      relation = "\u4F53\u514B\u7528";
      interaction = `\u4F53\u5366${ti.name}(${tiElement})\u514B\u7528\u5366${yong.name}(${yongElement})\uFF0C\u53EF\u7406\u89E3\u4E3A\u81EA\u8EAB\u5177\u6709\u4E00\u5B9A\u4E3B\u52A8\u6027\uFF0C\u540C\u65F6\u9700\u8981\u8BC4\u4F30\u63A7\u5236\u6210\u672C\u3002`;
    } else {
      relation = "\u7528\u514B\u4F53";
      interaction = `\u7528\u5366${yong.name}(${yongElement})\u514B\u4F53\u5366${ti.name}(${tiElement})\uFF0C\u53EF\u7406\u89E3\u4E3A\u5916\u90E8\u8981\u6C42\u5E26\u6765\u8F83\u5F3A\u538B\u529B\uFF0C\u5B9C\u5148\u8BC6\u522B\u7EA6\u675F\u518D\u9009\u62E9\u5E94\u5BF9\u65B9\u5F0F\u3002`;
    }
  }
  return { ti, yong, relation, interaction };
}
function calcInfluenceRelation(ti, influence) {
  const relation = getElementRelation(influence.element, ti.element);
  if (relation === "\u751F") return "\u751F\u4F53";
  if (relation === "\u514B") return "\u514B\u4F53";
  if (relation === "\u6BD4\u548C") return "\u6BD4\u548C";
  if (relation === "\u88AB\u751F") return "\u4F53\u751F";
  return "\u4F53\u514B";
}
function buildInfluenceAnalysis(huGua, bianGua, ti, yong, movingLine) {
  const isTiUpper = movingLine <= 3;
  const tiHu = isTiUpper ? huGua.trigrams.upper : huGua.trigrams.lower;
  const yongHu = isTiUpper ? huGua.trigrams.lower : huGua.trigrams.upper;
  const changedYong = isTiUpper ? bianGua.trigrams.lower : bianGua.trigrams.upper;
  const influences = [
    { role: "\u672C\u5366\u7528\u5366", trigram: yong, relation: calcInfluenceRelation(ti, yong) },
    { role: "\u4F53\u4E92\u5366", trigram: tiHu, relation: calcInfluenceRelation(ti, tiHu) },
    { role: "\u7528\u4E92\u5366", trigram: yongHu, relation: calcInfluenceRelation(ti, yongHu) },
    { role: "\u53D8\u5366\u7528\u5366", trigram: changedYong, relation: calcInfluenceRelation(ti, changedYong) }
  ];
  const counts = {
    nourishingTi: influences.filter((item) => item.relation === "\u751F\u4F53").length,
    restrainingTi: influences.filter((item) => item.relation === "\u514B\u4F53").length,
    sameElement: influences.filter((item) => item.relation === "\u6BD4\u548C").length,
    drainingTi: influences.filter((item) => item.relation === "\u4F53\u751F").length,
    controlledByTi: influences.filter((item) => item.relation === "\u4F53\u514B").length
  };
  return { influences, counts };
}
function calculateGua(question, group1, group2, group3) {
  if (!question.trim()) {
    throw new Error("\u8BF7\u5148\u8F93\u5165\u95EE\u9898");
  }
  for (const group of [group1, group2, group3]) {
    if (!/^\d{3}$/.test(group)) {
      throw new Error("\u6BCF\u7EC4\u6570\u5B57\u5FC5\u987B\u6070\u597D\u5305\u542B\u4E09\u4F4D\u6570\u5B57");
    }
  }
  const n1 = parseInt(group1, 10);
  const n2 = parseInt(group2, 10);
  const n3 = parseInt(group3, 10);
  const lowerNum = calcTrigramNum(n1);
  const upperNum = calcTrigramNum(n2);
  const movingLine = calcMovingLine(n3);
  const benGua = buildHexagram(upperNum, lowerNum, movingLine);
  const bianGua = buildBianGua(benGua, movingLine);
  const isPureQianOrKun = upperNum === 1 && lowerNum === 1 || upperNum === 8 && lowerNum === 8;
  const huGua = buildHuGua(isPureQianOrKun ? bianGua : benGua);
  const { ti, yong, relation, interaction } = calcTiYong(benGua, movingLine);
  const { influences, counts } = buildInfluenceAnalysis(
    huGua,
    bianGua,
    ti,
    yong,
    movingLine
  );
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
    influences,
    influenceCounts: counts,
    elementInteraction: interaction
  };
}
export {
  calculateGua
};

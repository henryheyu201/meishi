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
var FIVE_ELEMENT_RELATIONS = {
  \u91D1: { \u91D1: "\u6BD4\u548C", \u6728: "\u91D1\u514B\u6728", \u6C34: "\u91D1\u751F\u6C34", \u706B: "\u706B\u514B\u91D1", \u571F: "\u571F\u751F\u91D1" },
  \u6728: { \u91D1: "\u91D1\u514B\u6728", \u6728: "\u6BD4\u548C", \u6C34: "\u6C34\u751F\u6728", \u706B: "\u6728\u751F\u706B", \u571F: "\u6728\u514B\u571F" },
  \u6C34: { \u91D1: "\u91D1\u751F\u6C34", \u6728: "\u6C34\u751F\u6728", \u6C34: "\u6BD4\u548C", \u706B: "\u6C34\u514B\u706B", \u571F: "\u571F\u514B\u6C34" },
  \u706B: { \u91D1: "\u706B\u514B\u91D1", \u6728: "\u6728\u751F\u706B", \u6C34: "\u6C34\u514B\u706B", \u706B: "\u6BD4\u548C", \u571F: "\u706B\u751F\u571F" },
  \u571F: { \u91D1: "\u571F\u751F\u91D1", \u6728: "\u6728\u514B\u571F", \u6C34: "\u571F\u514B\u6C34", \u706B: "\u706B\u751F\u571F", \u571F: "\u6BD4\u548C" }
};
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
export {
  FIVE_ELEMENT_RELATIONS,
  TRIGRAMS,
  findTrigramByLines,
  getElementRelation,
  getHexagramInfo,
  getYaoLabel
};

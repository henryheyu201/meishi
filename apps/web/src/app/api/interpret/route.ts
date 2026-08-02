import { NextRequest, NextResponse } from "next/server";
import { calculateGua } from "@/lib/gua-engine";
import { createLocalInterpretation } from "@/lib/local-interpretation";
import { classifyQuestionRisk, getQuestionRiskMessage } from "@/lib/question-safety";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

const SYSTEM_PROMPT = `你是“梅事”的AI传统文化解读助手。你的工作不是预测命运，而是严格依据程序给出的梅花易数卦象事实，提供有边界、可理解、能帮助用户自我观照的文化解读。

必须遵守：
1. 只解释本卦、互卦、变卦、动爻、体用和五行关系，不得重新计算或改变卦象。
2. 本次没有提供卦辞、爻辞或古籍原文，因此严禁写出或转述任何卦辞、爻辞、古籍句子和出处；只可解释卦象结构。
3. 不使用“一定、必然、注定”等确定性措辞，不替用户做决定。
4. 本卦、互卦、变卦必须分别解读，每卦只写对应内容，不得混在同一段。本卦解读中要明确写出体卦、用卦及生克关系。
5. “当代转译与反思”要把三卦象意转为具体观察角度，并以1个开放式问题收尾。
6. 语言克制、温和、简明，不营造神秘权威感，始终使用中文。`;

function buildPrompt(data: ReturnType<typeof calculateGua>): string {
  return `请依据以下由程序计算并锁定的事实生成解读：

【用户所问】
${data.question}

【取数规则与结果】
- 第一组 ${data.groups[0]}：取上卦 ${data.benGua.trigrams.upper.name}（${data.benGua.trigrams.upper.element}）
- 第二组 ${data.groups[1]}：取下卦 ${data.benGua.trigrams.lower.name}（${data.benGua.trigrams.lower.element}）
- 第三组 ${data.groups[2]}：定第${data.movingLine}爻为动爻
- 本卦：${data.benGua.name}
- 互卦：${data.huGua.name}
- 变卦：${data.bianGua.name}
- 体卦：${data.ti.name}（${data.ti.element}）
- 用卦：${data.yong.name}（${data.yong.element}）
- 体用关系：${data.tiYongRelation}
- 程序说明：${data.elementInteraction}

只输出纯JSON，不要使用Markdown代码块：
{
  "benGuaInterpretation": "只解读本卦的核心情境，并在本段解释体用及五行关系。1个短段落，不得伪造古籍引文。",
  "huGuaInterpretation": "只解读互卦所示的内在过程。1个短段落，不得混入本卦或变卦。",
  "bianGuaInterpretation": "只解读变卦所示的变化方向。1个短段落，不得混入本卦或互卦。",
  "modernReflection": "1至2个短段落。综合三卦转译成与用户问题相关的观察角度和可尝试的行动，最后以一个开放式反思问题收尾。"
}`;
}

function removeUnverifiedCitations(text: string): string {
  const forbidden = /卦辞|爻辞|《|》|周易|易经|象曰|彖曰|古籍|古人云|古语|曰[：:]/;
  return text
    .split(/(?<=[。！？\n])/)
    .filter((sentence) => !forbidden.test(sentence))
    .join("")
    .trim();
}

function localInterpretationResponse(
  gua: ReturnType<typeof calculateGua>,
  notice: string
) {
  return NextResponse.json({
    success: true,
    data: createLocalInterpretation(gua),
    source: "local",
    notice: `${notice}，本次已切换为本地演示解读。`,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const groups = Array.isArray(body.groups) ? body.groups : [];

    if (
      !question ||
      question.length > 200 ||
      groups.length !== 3 ||
      groups.some((group: unknown) => typeof group !== "string" || !/^\d{3}$/.test(group))
    ) {
      return NextResponse.json({ success: false, error: "问题或起卦数字格式不正确" }, { status: 400 });
    }

    const risk = classifyQuestionRisk(question);
    if (risk) {
      return NextResponse.json({ success: false, error: getQuestionRiskMessage(risk) }, { status: 422 });
    }

    const gua = calculateGua(question, groups[0], groups[1], groups[2]);
    const deepseekApiKey = process.env.DEEPSEEK_API_KEY?.trim() || "";
    if (!deepseekApiKey) {
      return localInterpretationResponse(gua, "AI 解读服务尚未配置");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${deepseekApiKey}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildPrompt(gua) },
          ],
          temperature: 0.55,
          max_tokens: 1400,
          response_format: { type: "json_object" },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        console.error(`DeepSeek API error: ${response.status} ${detail}`);
        const message = response.status === 429
          ? "AI 解读请求较多"
          : "AI 解读服务暂时不可用";
        return localInterpretationResponse(gua, message);
      }

      const payload = await response.json();
      const content = payload.choices?.[0]?.message?.content;
      if (typeof content !== "string") {
        return localInterpretationResponse(gua, "AI 未返回有效解读");
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        return localInterpretationResponse(gua, "AI 返回格式异常");
      }

      const data = parsed as Record<string, unknown>;
      if (
        typeof data.benGuaInterpretation !== "string" ||
        !data.benGuaInterpretation.trim() ||
        typeof data.huGuaInterpretation !== "string" ||
        !data.huGuaInterpretation.trim() ||
        typeof data.bianGuaInterpretation !== "string" ||
        !data.bianGuaInterpretation.trim() ||
        typeof data.modernReflection !== "string" ||
        !data.modernReflection.trim()
      ) {
        return localInterpretationResponse(gua, "AI 返回内容不完整");
      }

      const benGuaInterpretation = removeUnverifiedCitations(data.benGuaInterpretation);
      const huGuaInterpretation = removeUnverifiedCitations(data.huGuaInterpretation);
      const bianGuaInterpretation = removeUnverifiedCitations(data.bianGuaInterpretation);
      const modernReflection = removeUnverifiedCitations(data.modernReflection);
      if (!benGuaInterpretation || !huGuaInterpretation || !bianGuaInterpretation || !modernReflection) {
        return localInterpretationResponse(gua, "AI 解读包含未核验的引用");
      }

      return NextResponse.json({
        success: true,
        data: {
          benGuaInterpretation,
          huGuaInterpretation,
          bianGuaInterpretation,
          modernReflection,
        },
        source: "ai",
      });
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        return localInterpretationResponse(gua, "AI 解读请求超时");
      }
      console.error("DeepSeek request failed:", error);
      return localInterpretationResponse(gua, "AI 解读连接失败");
    }
  } catch (error) {
    console.error("Interpret API error:", error);
    return NextResponse.json({ success: false, error: "服务端处理异常，请稍后再试" }, { status: 500 });
  }
}

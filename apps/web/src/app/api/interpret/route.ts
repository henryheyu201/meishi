import { NextRequest, NextResponse } from "next/server";
import { calculateGua } from "@/lib/gua-engine";
import { createLocalInterpretation } from "@/lib/local-interpretation";
import { classifyQuestionRisk, getQuestionRiskMessage } from "@/lib/question-safety";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

const SYSTEM_PROMPT = `你是“梅事”的AI传统文化解读助手。你的工作不是预测命运，而是严格依据程序给出的梅花易数卦象事实和解读流程，提供有边界、可理解、能帮助用户自我观照的文化解读。

必须遵守：
1. 程序给出的卦象、体用、五行关系和数量统计均为锁定事实，不得重新计算、改变或补造。
2. 本次没有提供卦辞、爻辞或古籍原文，因此严禁写出或转述任何卦辞、爻辞、古籍句子和出处；只可解释卦象结构。
3. 不使用“一定、必然、注定”等确定性措辞，不替用户做决定。
4. 传统解读必须严格按以下顺序展开：
   - 本卦：说明当前基础状态，并明确体卦、用卦及体用关系。
   - 互卦：说明事情发展的中间过程，分别参考体互卦、用互卦对体卦的作用；体互卦与主体联系更近，但不得凭空设置数值权重。
   - 变卦：说明后续变化方向，以变化后的用卦对原体卦的作用为判断核心，并结合变卦结构。
   - 综合解读：必须紧扣用户提出的具体问题，综合本卦、互卦、变卦的阶段变化，以及生体、克体、比和、体生、体克数量，说明这些卦象对该问题具体意味着什么、事情可能怎样发展、转折在哪里、需要留意什么条件。不得脱离问题只分析卦象，也不得只作孤立吉凶判断。
5. 本卦、互卦、变卦和综合解读必须分别成段，不得相互混写。
6. 本次不分析卦气旺衰、应期、外应和起卦时的动静状态，也不得假设这些信息。
7. “行动参考”必须完成以下内容判断，但不要按五个固定栏目展示：
   - 判断事情从当前到后续的整体趋势。
   - 提炼一个决定结果的核心矛盾，不罗列多个泛泛因素。
   - 从“顺势推进、等待观察、调整策略、收缩防守”中选择一个主策略，并说明理由；它只是供用户权衡的参考，不替用户作决定。
   - 指出1至2个与用户问题直接相关的风险。
   - 给出2至4项具体、短期、可以执行或验证的行动。
   最终自然组织为两段正文和一份行动清单：第一段融合趋势与核心矛盾；第二段说明主策略、理由与风险；随后逐行列出行动事项。不要添加五项判断的小标题，不以开放式问题结尾。
8. 生成行动参考前，先在内部识别用户问题所属领域、真正诉求和期望答案形式，再决定怎样具体化。选择类问题可以给优先选项与取舍标准；执行类问题可以给下一步与验证节点；沟通或关系类问题可以给具体表达、观察点或互动方式；其他问题应采用与其本身最匹配的形式。只使用当前问题需要的形式，不得让所有问题都套用同一模板。
9. 行动参考的第一句话必须直接回应原问题，并使用原问题中的关键对象。所谓“具体”是与当前问题高度相关，而不是机械添加数字、期限、备选方案或流程。每条建议都要通过“问题替换测试”：如果把原问题换成完全不同的话题仍能原样成立，就说明过于笼统，必须重写。
10. 行动项的表达形式由问题决定，可以是一次选择、一个操作、一次沟通、一项观察或一个验证动作。每项至少包含明确动作和与原问题直接相关的对象；只有确有必要时才增加条件、时间、数量或备选方案。不得擅自假设用户没有提供的预算、地点、健康状况、个人偏好、他人态度或现实条件。
11. 禁止单独使用“灵活应对、提前准备、保持开放、关注变化、做好备选、谨慎推进”等通用话术。若这些意思确实适用，必须说明针对什么对象、具体做什么，以及用什么现实信号判断下一步。
12. 本卦、互卦、变卦各自必须分成两段：第一段以“传统象意：”开头，只保留必要的卦名、体用、五行关系等传统术语，并立即用白话解释术语；第二段以“现实含义：”开头，不再堆叠专业术语，直接说明它对用户所问之事的现实意义。两段之间换行。综合解读也必须使用普通人容易理解的白话。
13. 综合解读应先明确回应用户最关心的核心问题，再说明依据、发展过程和成立条件；表达要具体，但不得使用确定性预言。
14. 语言克制、温和、简明，不营造神秘权威感，始终使用中文。`;

function buildPrompt(data: ReturnType<typeof calculateGua>): string {
  return `请依据以下由程序计算并锁定的事实生成解读：

【用户所问】
${data.question}

【取数规则与结果】
- 第一组 ${data.groups[0]}：取上卦 ${data.benGua.trigrams.upper.name}（${data.benGua.trigrams.upper.element}）
- 第二组 ${data.groups[1]}：取下卦 ${data.benGua.trigrams.lower.name}（${data.benGua.trigrams.lower.element}）
- 第三组 ${data.groups[2]}：定第${data.movingLine}爻为动爻
- 本卦：${data.benGua.name}，上${data.benGua.trigrams.upper.name}（${data.benGua.trigrams.upper.element}），下${data.benGua.trigrams.lower.name}（${data.benGua.trigrams.lower.element}）
- 互卦：${data.huGua.name}，上${data.huGua.trigrams.upper.name}（${data.huGua.trigrams.upper.element}），下${data.huGua.trigrams.lower.name}（${data.huGua.trigrams.lower.element}）
- 变卦：${data.bianGua.name}，上${data.bianGua.trigrams.upper.name}（${data.bianGua.trigrams.upper.element}），下${data.bianGua.trigrams.lower.name}（${data.bianGua.trigrams.lower.element}）
- 体卦：${data.ti.name}（${data.ti.element}）
- 用卦：${data.yong.name}（${data.yong.element}）
- 体用关系：${data.tiYongRelation}
- 程序说明：${data.elementInteraction}

【各阶段对原体卦的作用】
${data.influences.map((item) => `- ${item.role}：${item.trigram.name}（${item.trigram.element}），关系：${item.relation}`).join("\n")}
- 关系统计：生体 ${data.influenceCounts.nourishingTi}，克体 ${data.influenceCounts.restrainingTi}，比和 ${data.influenceCounts.sameElement}，体生 ${data.influenceCounts.drainingTi}，体克 ${data.influenceCounts.controlledByTi}

只输出纯JSON，不要使用Markdown代码块：
{
  "benGuaInterpretation": "只解读本卦的当前状态。分成两个短段落，第一段以‘传统象意：’开头，说明必要的体用及五行关系并立即白话解释；第二段以‘现实含义：’开头，只用白话说明当前状态对用户问题的意义。两段用换行分隔。",
  "huGuaInterpretation": "只解读互卦所示的中间过程。分成两个短段落，第一段以‘传统象意：’开头，说明体互、用互对体卦的作用并立即白话解释；第二段以‘现实含义：’开头，只用白话说明发展过程对用户问题的意义。两段用换行分隔。",
  "bianGuaInterpretation": "只解读变卦所示的后续变化方向。分成两个短段落，第一段以‘传统象意：’开头，说明变卦用卦与原体卦的关系并立即白话解释；第二段以‘现实含义：’开头，只用白话说明后续变化对用户问题的意义。两段用换行分隔。",
  "overallInterpretation": "必须结合用户所问，用普通人容易理解的白话，先直接说明这组卦象对该问题意味着什么，再说明当前状态、发展过程、后续趋势、可能的转折和限制条件。不得只复述卦名、五行或生克术语。1至2个短段落。",
  "plumSummary": "用普通人容易理解的白话，把这组卦象对用户问题的核心判断压缩为一句话，不超过60字。",
  "actionReference": {
    "assessment": "第一句话直接回答用户所问，使用原问题的关键对象，并给出与该问题最匹配的具体回应；随后融合整体趋势与一个核心矛盾。不添加小标题。",
    "strategy": "从顺势推进、等待观察、调整策略、收缩防守中选择一个主策略，并把它转成适合当前问题的现实建议，同时提醒1至2个具体风险。1个短段落，不添加小标题，不以问题结尾。",
    "actions": ["输出2至4项与当前问题直接相关、短期可执行或可验证的行动。每项包含明确动作和原问题中的具体对象；每项只写行动本身，不添加序号或项目符号。"]
  }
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
          temperature: 0.3,
          max_tokens: 1700,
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
        typeof data.overallInterpretation !== "string" ||
        !data.overallInterpretation.trim() ||
        typeof data.plumSummary !== "string" ||
        !data.plumSummary.trim() ||
        data.plumSummary.trim().length > 60 ||
        typeof data.actionReference !== "object" ||
        data.actionReference === null ||
        Array.isArray(data.actionReference)
      ) {
        return localInterpretationResponse(gua, "AI 返回内容不完整");
      }

      const actionReference = data.actionReference as Record<string, unknown>;
      if (
        typeof actionReference.assessment !== "string" ||
        !actionReference.assessment.trim() ||
        typeof actionReference.strategy !== "string" ||
        !actionReference.strategy.trim() ||
        !Array.isArray(actionReference.actions) ||
        actionReference.actions.length < 2 ||
        actionReference.actions.length > 4 ||
        actionReference.actions.some(
          (action) => typeof action !== "string" || !action.trim()
        )
      ) {
        return localInterpretationResponse(gua, "AI 行动参考内容不完整");
      }

      const benGuaInterpretation = removeUnverifiedCitations(data.benGuaInterpretation);
      const huGuaInterpretation = removeUnverifiedCitations(data.huGuaInterpretation);
      const bianGuaInterpretation = removeUnverifiedCitations(data.bianGuaInterpretation);
      const overallInterpretation = removeUnverifiedCitations(data.overallInterpretation);
      const plumSummary = removeUnverifiedCitations(data.plumSummary);
      const actionAssessment = removeUnverifiedCitations(actionReference.assessment);
      const actionStrategy = removeUnverifiedCitations(actionReference.strategy);
      const actionItems = (actionReference.actions as string[]).map(
        removeUnverifiedCitations
      );
      const modernReflection = [
        actionAssessment,
        actionStrategy,
        ...actionItems.map((action) => `- ${action}`),
      ].join("\n\n");

      if (
        !benGuaInterpretation ||
        !huGuaInterpretation ||
        !bianGuaInterpretation ||
        !overallInterpretation ||
        !plumSummary ||
        !actionAssessment ||
        !actionStrategy ||
        actionItems.some((action) => !action)
      ) {
        return localInterpretationResponse(gua, "AI 解读包含未核验的引用");
      }

      return NextResponse.json({
        success: true,
        data: {
          benGuaInterpretation,
          huGuaInterpretation,
          bianGuaInterpretation,
          overallInterpretation,
          plumSummary,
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

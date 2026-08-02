import Link from "next/link";

export const metadata = {
  title: "隐私政策 — 梅事",
  description: "梅事隐私政策",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh px-5 py-12 sm:px-8">
      <div className="w-full max-w-lg mx-auto">
        <Link
          href="/"
          className="text-ink-400 hover:text-ink-600 transition-colors text-sm"
        >
          ← 返回首页
        </Link>

        <h1 className="mt-8 mb-2 font-serif text-3xl font-bold text-ink-900 text-balance">
          隐私政策
        </h1>
        <p className="text-ink-400 text-sm mb-8">
          最后更新日期：2026年8月
        </p>

        <div className="space-y-8 border-t border-ink-200 pt-8 text-sm leading-7 text-ink-700 text-pretty">
          <section>
            <h2 className="font-medium text-ink-900 mb-2">1. 信息收集</h2>
            <p>
              梅事是一个传统文化观照工具。我们<strong>不在服务端保存</strong>用户主动输入的问题与卦象记录。
            </p>
            <ul className="list-disc pl-4 mt-2 space-y-1">
              <li>用户输入的问题由用户主动发送至 DeepSeek API 以生成卦象解读。</li>
              <li>树洞仅在用户单独确认后，将所选梅花信息和本次对话临时发送给 AI 生成回复。</li>
              <li>我们不在服务端保存问题原文、起卦数字、解读结果或树洞对话。</li>
              <li>我们不在请求日志中记录上述内容的正文。</li>
            </ul>
          </section>

          <section>
            <h2 className="font-medium text-ink-900 mb-2">2. AI 服务</h2>
            <p>
              当用户同意发送问题至 DeepSeek API 后，相关问题、卦象计算结果和固定解释要求会被发送至 DeepSeek
              服务以生成 AI 卦意解读。树洞使用独立授权，不会沿用问事时的同意状态。DeepSeek 的隐私政策请参阅其官方平台。
            </p>
          </section>

          <section>
            <h2 className="font-medium text-ink-900 mb-2">
              3. 本地保存
            </h2>
            <p>
              梅事的历史、梅树与树洞记录保存在当前浏览器的 IndexedDB 中。树洞的 AI 授权确认不会持久化，开始对话及每次发送前都需要重新勾选。
            </p>
            <ul className="list-disc pl-4 mt-2 space-y-1">
              <li><strong>历史签文：</strong>每次形成卦象后自动保存问题、取数、卦象和 AI 解读。</li>
              <li><strong>存为梅花：</strong>仅在用户填写“行动与祈愿”并主动点击后，将本次结果与这句话保存到梅树。</li>
              <li>历史签文与梅树数据彼此独立，删除一处不会影响另一处。</li>
              <li>用户可以分别删除单条记录或清空全部内容。本地归档不会自动同步到服务端；仅在用户明确发起 AI 解读或树洞发送时，才会临时传输生成回复所需的内容。</li>
              <li><strong>树洞对话：</strong>聊天记录与参考记录选择保存在当前浏览器；用户确认后，本次选择的梅花信息和对话内容会临时发送给 AI 生成回复，服务端不保存对话。</li>
              <li>清除浏览器数据或卸载浏览器可能导致历史记录丢失。</li>
            </ul>
          </section>

          <section>
            <h2 className="font-medium text-ink-900 mb-2">4. 免责声明</h2>
            <p>
              梅事提供的卦象解读可能由 AI 或本地固定规则生成，仅供<strong>传统文化体验与自我观照</strong>参考。解读内容不构成任何形式的预测、专业建议或承诺。
              请理性看待卦象解读，勿将其作为医疗、法律、投资等重要决策的唯一依据。
            </p>
          </section>

        </div>
      </div>
    </main>
  );
}

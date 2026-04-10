import { Link } from "react-router"

const BOTRIX_QUICK_PROMPTS = [
  "帮我总结《阳主阴从论》核心要点",
  "根据当前课程推荐下一步学习路径",
  "生成本周学习计划（每天30分钟）",
  "整理脉诊与舌诊的对照记忆表",
]

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function ChuanchengBotrixPage() {
  const workflowNotes = [
    "主流程：课程学习后进入 Botrix 复盘 -> 返回活动中心完成实践。",
    "建议先完成课程重点学习，再使用快捷提问整理知识结构。",
    "完成 AI 辅学后进入用户中心更新待办与学习资产。",
  ]

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_45%,#334155_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#334155] bg-[#0b1220]/90 p-6 text-white shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#93c5fd]">AIGC LEARNING ASSISTANT</p>
        <h2 className="mt-2 text-3xl font-bold text-[#f8fafc]">Botrix 学习助手</h2>
        <p className="mt-2 text-sm text-[#cbd5e1]">智能问答、课程总结、学习路径建议。流程补充入口（支持随时返回主流程）。</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span key={step} className={`rounded-full border px-3 py-1 ${idx < 2 ? "border-[#86efac]/40 bg-[#162a1f] text-[#86efac]" : "border-[#475569] bg-transparent text-[#cbd5e1]"}`}>
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#475569] bg-[#0f172a] p-3">
          <p className="text-sm font-semibold text-[#93c5fd]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#334155] bg-[#111827] px-3 py-2 text-xs text-[#cbd5e1]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/pages/course/list" className="inline-flex h-9 items-center rounded-md border border-[#475569] px-3 text-sm text-[#e2e8f0] hover:bg-[#1e293b]">上一步：课程中心</Link>
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：活动中心</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md border border-[#475569] px-3 text-sm text-[#e2e8f0] hover:bg-[#1e293b]">辅助入口：用户中心</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#334155] bg-[#111827]/90 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#f8fafc]">对话窗口</h3>
            <span className="rounded-full bg-[#1e293b] px-3 py-1 text-xs text-[#93c5fd]">实时响应</span>
          </div>
          <div className="mt-4 space-y-3 rounded-xl border border-[#334155] bg-[#0f172a] p-4">
            <div className="rounded-lg bg-[#1e293b] p-3 text-sm text-[#e2e8f0]">请分析《桂枝法与附子法》在寒热错杂证中的应用边界。</div>
            <div className="rounded-lg bg-[#172554] p-3 text-sm text-[#dbeafe]">可从病机主次、舌脉证据、处方先后手三个维度判断...</div>
            <div className="rounded-lg border border-dashed border-[#334155] p-3 text-xs text-[#94a3b8]">演示态输入框：支持课程问答、知识总结、学习计划生成</div>
          </div>
        </article>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#334155] bg-[#111827]/90 p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-[#e2e8f0]">快捷提问</h3>
            <div className="mt-3 space-y-2">
              {BOTRIX_QUICK_PROMPTS.map((prompt) => (
                <button key={prompt} type="button" className="w-full rounded-lg border border-[#334155] bg-[#0f172a] px-3 py-2 text-left text-xs text-[#cbd5e1] hover:border-[#60a5fa] hover:text-[#eff6ff]">
                  {prompt}
                </button>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-[#334155] bg-[#111827]/90 p-5 shadow-lg text-sm text-[#cbd5e1]">
            <h3 className="text-sm font-semibold text-[#e2e8f0]">学习建议</h3>
            <p className="mt-2">1. 先在课程详情完成章节学习，再用 Botrix 总结要点。</p>
            <p className="mt-1">2. 每次输出建议后回到用户中心更新待办。</p>
          </section>
        </aside>
      </section>
    </div>
  )
}

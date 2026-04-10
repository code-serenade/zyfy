import { Link } from "react-router"

type ArticleConfig = {
  title: string
  subtitle: string
  gradient: string
  tags: string[]
  reading: string
  level: string
  focus: string
  outline: string[]
}

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function ChuanchengArticleDetailBase({ config }: { config: ArticleConfig }) {
  const workflowNotes = [
    "主流程：课程中心选专栏 -> 图文学习 -> 进入活动中心实践。",
    "建议先完成本页阅读与大纲复盘，再进入活动报名。",
    "学习完成后可在用户中心汇总阅读记录与任务。",
  ]

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-xl bg-white p-6 shadow-sm">
        <div className="text-sm text-[#999]">
          <Link to="/chuancheng/pages/course/list" className="text-[#666] hover:text-[#ff6633]">课程列表</Link>
          <span className="mx-2">/</span>
          <span>图文专栏详情</span>
        </div>
        <p className="mt-2 text-sm text-[#666]">流程第 3/5 步：课程详情</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${idx < 2 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : idx === 2 ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]" : "border-[#e5e7eb] bg-white text-[#6b7280]"}`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#ffd9c8] bg-[#fff5f0] p-3">
          <p className="text-sm font-semibold text-[#cf5a2b]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#ffd9c8] bg-white px-3 py-2 text-xs text-[#9a5d45]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/pages/course/list" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：课程中心</Link>
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：活动中心</Link>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
          <div className={`flex h-64 items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} text-5xl text-white`}>📖</div>
          <div>
            <h2 className="text-3xl font-semibold text-[#2a2a2a]">{config.title}</h2>
            <p className="mt-2 text-sm text-[#666]">{config.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {config.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-[#fff3ee] px-3 py-1 text-xs text-[#ff6633]">{tag}</span>
              ))}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <div className="rounded-md border border-[#eee] bg-[#fafafa] p-2 text-sm text-[#444]">{config.reading}</div>
              <div className="rounded-md border border-[#eee] bg-[#fafafa] p-2 text-sm text-[#444]">{config.level}</div>
              <div className="rounded-md border border-[#eee] bg-[#fafafa] p-2 text-sm text-[#444]">{config.focus}</div>
            </div>
            <button type="button" className="mt-4 h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white">继续阅读</button>
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-[#333]">专栏大纲</h3>
        <div className="mt-3 space-y-2">
          {config.outline.map((line) => (
            <div key={line} className="rounded-lg border border-[#efefef] bg-[#fafafa] p-3 text-sm text-[#555]">{line}</div>
          ))}
        </div>
      </section>
    </div>
  )
}

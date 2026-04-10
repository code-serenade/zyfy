import { Link } from "react-router"

type SkillDetailConfig = {
  key: string
  title: string
  subtitle: string
  gradient: string
  accent: string
  badge: string
  meta: string[]
  intro: string
  knowledge: Array<{ title: string; content: string }>
  tags: string[]
  courses: Array<{ title: string; desc: string; meta: string }>
}

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function ChuanchengSkillDetailBase({ config }: { config: SkillDetailConfig }) {
  const workflowNotes = [
    "主流程：活动中心选择技能赛道 -> 完成认证学习 -> 返回用户中心沉淀成果。",
    "建议先完成本页知识要点，再进入课程训练与案例演练。",
    "认证完成后可在用户中心查看证书、班级与任务状态。",
  ]

  return (
    <div className="space-y-6 bg-[#f5f5f5] pb-8">
      <section className={`rounded-2xl bg-gradient-to-br ${config.gradient} px-6 py-8 text-white shadow-[0_14px_32px_rgba(15,26,55,0.2)] md:px-8`}>
        <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs">{config.badge}</span>
        <h2 className="mt-3 text-2xl font-semibold md:text-3xl">{config.title}</h2>
        <p className="mt-2 text-sm text-white/90">{config.subtitle}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/85">
          {config.meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,26,55,0.08)]">
        <p className="text-sm text-[#666]">流程第 4/5 步：活动中心技能赛道</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${idx < 3 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : idx === 3 ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]" : "border-[#e5e7eb] bg-white text-[#6b7280]"}`}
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
            <Link to="/chuancheng/pages/activity/skills" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：技能总览</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：用户中心</Link>
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">返回活动中心</Link>
          </div>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-[#222]">认证概述</h3>
        <p className="mt-2 text-sm leading-6 text-[#666]">{config.intro}</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,26,55,0.08)]">
          <h3 className="text-lg font-semibold text-[#222]">知识要点</h3>
          <div className="mt-4 space-y-3">
            {config.knowledge.map((item) => (
              <div key={item.title} className="rounded-xl border border-[#efefef] bg-[#fafafa] p-4" style={{ borderLeftColor: config.accent, borderLeftWidth: "4px" }}>
                <p className="text-sm font-semibold text-[#333]">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-[#666]">{item.content}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,26,55,0.08)]">
          <h3 className="text-lg font-semibold text-[#222]">能力标签</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {config.tags.map((tag) => (
              <span key={tag} className="rounded-full border px-3 py-1 text-sm" style={{ color: config.accent, borderColor: `${config.accent}55`, backgroundColor: `${config.accent}12` }}>{tag}</span>
            ))}
          </div>

          <h4 className="mt-6 text-base font-semibold text-[#333]">推荐训练课程</h4>
          <div className="mt-3 space-y-3">
            {config.courses.map((course) => (
              <div key={course.title} className="rounded-xl border border-[#efefef] bg-[#fafafa] p-4">
                <p className="text-sm font-semibold text-[#333]">{course.title}</p>
                <p className="mt-1 text-sm text-[#666]">{course.desc}</p>
                <p className="mt-1 text-xs text-[#999]">{course.meta}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}

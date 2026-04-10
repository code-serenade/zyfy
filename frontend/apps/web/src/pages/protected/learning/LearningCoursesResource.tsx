import { Link } from "react-router"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const resources = [
  {
    title: "阳主阴从论",
    tag: "理论",
    desc: "阐述扶阳学术核心：阳为主，阴为从。",
    to: "/chuancheng/pages/course/article-yangzhuyin",
  },
  {
    title: "桂枝法与附子法",
    tag: "治法",
    desc: "梳理桂枝、附子法在不同证型中的应用边界。",
    to: "/chuancheng/pages/course/article-guizhi",
  },
  {
    title: "全息舌诊",
    tag: "诊断",
    desc: "通过舌象与脉象联动实现快速分型判断。",
    to: "/chuancheng/pages/course/article-shezhen",
  },
  {
    title: "卢氏临证",
    tag: "医案",
    desc: "典型病例全程复盘，沉淀处方策略。",
    to: "/chuancheng/pages/course/article-linzheng",
  },
]

export default function LearningCoursesResourcePage() {
  const workflowNotes = [
    "主流程：课程中心选择图文专栏 -> 完成阅读学习 -> 进入活动中心实践。",
    "建议先读理论专栏，再进入诊断与医案专栏。",
    "完成阅读后可在用户中心整理收藏与任务。",
  ]

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">RESOURCE LIBRARY</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">资源库</h2>
        <p className="mt-2 text-sm text-[#666]">图文专栏、理论资料与临床内容沉淀。</p>
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white/95 p-5 shadow-lg">
        <p className="text-sm text-[#666]">流程第 2/5 步：课程中心</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 1
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 1
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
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
            <Link to="/chuancheng/index" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：传承首页</Link>
            <Link to="/chuancheng/pages/course/detail" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：课程详情</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">专题数量</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{resources.length}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">核心方向</p><p className="mt-1 text-2xl font-black text-[#1f2937]">理论 + 医案</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">学习建议</p><p className="mt-1 text-2xl font-black text-[#1f2937]">每周2专题</p></article>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {resources.map((item) => (
          <article key={item.title} className="rounded-2xl border border-[#eadfcd] bg-white/95 p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <span className="inline-block rounded-full bg-[#fff7e6] px-3 py-1 text-xs text-[#fa8c16]">{item.tag}</span>
            <h3 className="mt-3 text-lg font-bold text-[#333]">{item.title}</h3>
            <p className="mt-2 text-sm leading-7 text-[#666]">{item.desc}</p>
            <Link
              to={item.to}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-md border border-[#ff6633] px-4 text-sm font-medium text-[#ff6633] hover:bg-[#fff3ee]"
            >
              阅读详情
            </Link>
          </article>
        ))}
      </section>
    </div>
  )
}

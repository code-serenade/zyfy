import { Link } from "react-router"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const premiumCourses = [
  {
    title: "中原火神扶阳传承导论（进阶）",
    desc: "系统拆解扶阳核心理论、诊疗路径与经典医案。",
    level: "核心进阶",
    price: "¥199",
    to: "/chuancheng/pages/course/detail-yangzhuyin",
  },
  {
    title: "桂枝法与附子法专项训练",
    desc: "聚焦桂枝法、附子法与表里同治场景。",
    level: "临床进阶",
    price: "¥299",
    to: "/chuancheng/pages/course/detail-guizhi",
  },
  {
    title: "全息舌诊与脉象联合判读",
    desc: "结合图文与视频实操，建立诊断闭环。",
    level: "诊断实战",
    price: "¥399",
    to: "/chuancheng/pages/course/detail-shezhen",
  },
  {
    title: "卢氏临证医案复盘",
    desc: "从证候、方药到复诊调整的完整过程。",
    level: "医案精修",
    price: "¥499",
    to: "/chuancheng/pages/course/detail-linzheng",
  },
]

export default function LearningCoursesPremiumPage() {
  const workflowNotes = [
    "主流程：课程中心选择理论课程 -> 进入课程详情学习 -> 进入活动中心实践。",
    "建议优先从导论课程进入，再进入专项课程与临床精修。",
    "课程完成后可在用户中心查看学习资产与证书进度。",
  ]

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] p-8 text-white shadow-xl">
        <p className="text-xs tracking-[0.2em] text-white/85">PREMIUM COURSES</p>
        <h2 className="mt-2 text-3xl font-bold">理论课程</h2>
        <p className="mt-2 text-white/90">中原火神扶阳传承核心课程体系与进阶训练路径。</p>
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
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">课程数量</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{premiumCourses.length}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">价格区间</p><p className="mt-1 text-2xl font-black text-[#1f2937]">¥199 - ¥499</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">推荐路径</p><p className="mt-1 text-2xl font-black text-[#1f2937]">导论→专项</p></article>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        {premiumCourses.map((course) => (
          <article key={course.title} className="rounded-2xl border border-[#eadfcd] bg-white/95 p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-[#fff3ee] px-3 py-1 text-xs text-[#ff6633]">{course.level}</span>
              <span className="text-lg font-semibold text-[#ff6633]">{course.price}</span>
            </div>
            <h3 className="text-xl font-semibold text-[#333]">{course.title}</h3>
            <p className="mt-3 text-sm leading-7 text-[#666]">{course.desc}</p>
            <Link
              to={course.to}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-[#ff6633] px-5 text-sm font-medium text-white hover:bg-[#ff7a54]"
            >
              查看课程
            </Link>
          </article>
        ))}
      </section>
    </div>
  )
}

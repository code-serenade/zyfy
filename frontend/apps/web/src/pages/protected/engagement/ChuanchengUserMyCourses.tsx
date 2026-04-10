import { useMemo, useState } from "react"
import { Link } from "react-router"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const myCourses = [
  {
    title: "中原火神扶阳传承导论",
    teacher: "卢崇汉教授",
    period: "2026.03.01 - 2026.06.30",
    progress: 72,
    notes: 14,
    coverTone: "from-[#ff6633] to-[#ff8855]",
    to: "/chuancheng/pages/course/video-study",
  },
  {
    title: "桂枝法与附子法进阶课",
    teacher: "彭重善老师",
    period: "2026.04.01 - 2026.07.15",
    progress: 46,
    notes: 8,
    coverTone: "from-[#4caf50] to-[#8bc34a]",
    to: "/chuancheng/pages/course/video-guizhi",
  },
  {
    title: "卢氏临证医案复盘",
    teacher: "卢永定传人",
    period: "2026.04.10 - 2026.07.30",
    progress: 31,
    notes: 5,
    coverTone: "from-[#9b59b6] to-[#8e44ad]",
    to: "/chuancheng/pages/course/video-linzheng",
  },
]

export default function ChuanchengUserMyCoursesPage() {
  const [tab, setTab] = useState<"theory" | "mooc" | "completed">("theory")

  const list = useMemo(() => {
    if (tab === "completed") return myCourses.filter((item) => item.progress >= 100)
    if (tab === "mooc") return myCourses.filter((item) => item.to.includes("/mooc") || item.title.includes("慕课"))
    return myCourses
  }, [tab])

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f1e2d8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#2a2a2a]">我的课程</h2>
            <p className="mt-1 text-sm text-[#666]">课程进度、笔记与下一步学习计划。</p>
          </div>
          <button type="button" className="h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white">加入班级</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span key={step} className={`rounded-full border px-3 py-1 ${idx < 4 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"}`}>
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">返回用户中心</Link>
          <Link to="/chuancheng/pages/course/list" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">去课程中心</Link>
        </div>
      </section>

      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex gap-6 border-b border-[#e8e8e8] text-sm">
          <button type="button" onClick={() => setTab("theory")} className={`relative py-3 ${tab === "theory" ? "font-medium text-[#333]" : "text-[#666]"}`}>
            理论课程 ({myCourses.length})
            {tab === "theory" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}
          </button>
          <button type="button" onClick={() => setTab("mooc")} className={`relative py-3 ${tab === "mooc" ? "font-medium text-[#333]" : "text-[#666]"}`}>
            慕课培训 ({myCourses.filter((item) => item.to.includes("/mooc") || item.title.includes("慕课")).length})
            {tab === "mooc" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}
          </button>
          <button type="button" onClick={() => setTab("completed")} className={`relative py-3 ${tab === "completed" ? "font-medium text-[#333]" : "text-[#666]"}`}>
            已完成 ({myCourses.filter((item) => item.progress >= 100).length})
            {tab === "completed" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}
          </button>
        </div>

        {list.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((course) => (
              <article key={course.title} className="overflow-hidden rounded-xl border border-[#f0f0f0] bg-white shadow-sm">
                <div className={`relative h-44 bg-gradient-to-br ${course.coverTone} p-4 text-white`}>
                  <p className="text-xs opacity-90">中原火神扶阳传承平台</p>
                  <p className="mt-4 line-clamp-2 text-lg font-semibold">{course.title}</p>
                  <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span>学习进度</span>
                      <span>{course.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded bg-white/30">
                      <div className="h-full rounded bg-[#52c41a]" style={{ width: `${course.progress}%` }} />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold text-[#333]">{course.title}</h3>
                  <p className="text-xs text-[#666]">讲师：{course.teacher}</p>
                  <p className="text-xs text-[#999]">学习周期：{course.period}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-[#999]">
                    <span>📚 已学{Math.max(1, Math.round((course.progress / 100) * 12))}/12节</span>
                    <span>📝 笔记 {course.notes} 条</span>
                  </div>
                  <div className="border-t border-[#f0f0f0] pt-3">
                    <Link to={course.to} className="block rounded-md bg-[#52c41a] py-2 text-center text-sm text-white hover:brightness-105">
                      继续学习
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#e5e5e5] p-8 text-center text-sm text-[#999]">暂无该分类课程</div>
        )}
      </section>
    </div>
  )
}

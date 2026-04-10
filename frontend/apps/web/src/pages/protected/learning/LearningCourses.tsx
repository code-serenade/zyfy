import { useMemo, useState } from "react"
import { Link, useLocation } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  enrollLearningCourseApi,
  getLearningCourseApi,
  listLearningCoursesApi,
  listMyLearningProgressApi,
  updateLearningProgressApi,
  type LearningCourseItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

function getTypeMeta(type: string) {
  if (type === "video") return { label: "视频课程", badge: "bg-[#e6f7ff] text-[#1890ff]", icon: "📹" }
  if (type === "article") return { label: "图文专栏", badge: "bg-[#fff7e6] text-[#fa8c16]", icon: "📘" }
  if (type === "mooc") return { label: "慕课培训", badge: "bg-[#f6ffed] text-[#52c41a]", icon: "🎓" }
  return { label: type || "课程", badge: "bg-[#f5f5f5] text-[#666]", icon: "📚" }
}

const TYPE_FILTERS = ["", "video", "article", "mooc"]
const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function LearningCoursesPage() {
  const [authUserId] = useState(getAuthUserId())
  const [courseType, setCourseType] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [keyword, setKeyword] = useState("")
  const [courseIdForDetail, setCourseIdForDetail] = useState("")

  const [lessonId, setLessonId] = useState("")
  const [progressPercent, setProgressPercent] = useState("0")
  const [lastPositionSec, setLastPositionSec] = useState("0")
  const location = useLocation()
  const inChuancheng = location.pathname.startsWith("/chuancheng/")
  const homePath = inChuancheng ? "/chuancheng/index" : "/learning/hub"
  const detailPath = inChuancheng ? "/chuancheng/pages/course/detail" : "/learning/courses"
  const nextPath = inChuancheng ? "/chuancheng/pages/activity/list" : "/learning/activities"

  const qc = useQueryClient()

  const coursesQuery = useQuery({
    queryKey: ["learning-page", "courses", courseType, categoryId, keyword],
    queryFn: () =>
      listLearningCoursesApi({
        course_type: courseType || undefined,
        category_id: categoryId || undefined,
        keyword: keyword || undefined,
      }),
  })

  const courseDetailQuery = useQuery({
    queryKey: ["learning-page", "course-detail", courseIdForDetail],
    enabled: Boolean(courseIdForDetail),
    queryFn: () => getLearningCourseApi(courseIdForDetail),
  })

  const progressQuery = useQuery({
    queryKey: ["learning-page", "progress", authUserId],
    queryFn: () => listMyLearningProgressApi({ auth_user_id: authUserId }),
  })

  const enrollMutation = useMutation({
    mutationFn: (courseId: string) => enrollLearningCourseApi(courseId, { auth_user_id: authUserId }),
    onSuccess: () => {
      toast.success("课程报名成功")
      qc.invalidateQueries({ queryKey: ["learning-page", "progress", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const updateProgressMutation = useMutation({
    mutationFn: () =>
      updateLearningProgressApi(lessonId, {
        auth_user_id: authUserId,
        progress_percent: Number(progressPercent),
        last_position_sec: Number(lastPositionSec),
      }),
    onSuccess: () => {
      toast.success("学习进度已更新")
      qc.invalidateQueries({ queryKey: ["learning-page", "progress", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const totalCount = coursesQuery.data?.length ?? 0

  const progressSummary = useMemo(() => {
    const rows = progressQuery.data ?? []
    if (!rows.length) return { count: 0, avg: 0 }
    const avg = Math.round(rows.reduce((acc, item) => acc + item.progress_percent, 0) / rows.length)
    return { count: rows.length, avg }
  }, [progressQuery.data])

  const hotCourses = useMemo(() => {
    const rows = coursesQuery.data ?? []
    return rows.slice(0, 3)
  }, [coursesQuery.data])

  const completionStats = useMemo(() => {
    const rows = progressQuery.data ?? []
    const finished = rows.filter((item) => item.progress_percent >= 100).length
    const active = rows.filter((item) => item.progress_percent > 0 && item.progress_percent < 100).length
    return { finished, active }
  }, [progressQuery.data])

  const workflowNotes = useMemo(
    () => [
      "主流程：课程中心筛选与报名 -> 课程详情学习 -> 活动中心实践。",
      `当前课程 ${totalCount} 门，已报名 ${progressSummary.count} 门。`,
      `学习中 ${completionStats.active} 门，已完成 ${completionStats.finished} 门。`,
    ],
    [totalCount, progressSummary.count, completionStats.active, completionStats.finished]
  )

  return (
    <div className="space-y-6 bg-[#f8f9fa] p-4 md:p-6">
      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#2a2a2a]">课程中心</h2>
            <p className="mt-1 text-sm text-[#666]">流程第 2/5 步：课程列表、报名学习、进度追踪</p>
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
          </div>
          <div className="rounded-full bg-[#fff3ee] px-4 py-1.5 text-sm text-[#ff6633]">共找到 {totalCount} 门课程</div>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="分类ID" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="关键词" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
          <input value={courseIdForDetail} onChange={(e) => setCourseIdForDetail(e.target.value)} placeholder="课程ID（查看详情）" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
        </div>

        <div className="mt-4 rounded-xl border border-[#ffd9c8] bg-[#fff5f0] p-3">
          <p className="text-sm font-semibold text-[#cf5a2b]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#ffd9c8] bg-white px-3 py-2 text-xs text-[#9a5d45]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={homePath} className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：传承首页</Link>
            <Link to={detailPath} className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：课程详情</Link>
            <Link to={nextPath} className="inline-flex h-9 items-center rounded-md border border-[#ffd9c8] bg-[#fff5f0] px-3 text-sm text-[#ff6633]">并行下一步：活动中心</Link>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <article className="rounded-xl border border-[#ffe1d4] bg-[#fff5f0] p-3">
            <p className="text-xs text-[#9a5d45]">已报名课程</p>
            <p className="mt-1 text-2xl font-bold text-[#ff6633]">{progressSummary.count}</p>
          </article>
          <article className="rounded-xl border border-[#e5e7eb] bg-white p-3">
            <p className="text-xs text-[#6b7280]">学习中</p>
            <p className="mt-1 text-2xl font-bold text-[#1f2937]">{completionStats.active}</p>
          </article>
          <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-3">
            <p className="text-xs text-[#166534]">已完成</p>
            <p className="mt-1 text-2xl font-bold text-[#15803d]">{completionStats.finished}</p>
          </article>
          <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-3">
            <p className="text-xs text-[#1d4ed8]">平均进度</p>
            <p className="mt-1 text-2xl font-bold text-[#2563eb]">{progressSummary.avg}%</p>
          </article>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TYPE_FILTERS.map((type) => (
            <button
              key={type || "all"}
              type="button"
              onClick={() => setCourseType(type)}
              className={`rounded-md px-3 py-1.5 text-sm ${courseType === type ? "bg-[#fff5f0] text-[#ff6633]" : "bg-[#f7f7f7] text-[#666]"}`}
            >
              {type === "" ? "全部" : type}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#333]">课程列表</h3>
            {coursesQuery.isLoading ? <span className="text-sm text-[#999]">加载中...</span> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(coursesQuery.data ?? []).map((course: LearningCourseItem) => {
              const meta = getTypeMeta(course.course_type)
              return (
                <article key={course.course_id} className="overflow-hidden rounded-lg border border-[#efefef] bg-white transition hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(0,0,0,0.12)]">
                  <div className="h-28 bg-[linear-gradient(135deg,#667eea_0%,#764ba2_100%)] p-3">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs ${meta.badge}`}>{meta.label}</span>
                    <p className="mt-6 text-3xl">{meta.icon}</p>
                  </div>

                  <div className="space-y-3 p-4">
                    <h4 className="line-clamp-2 min-h-10 text-sm font-semibold text-[#333]">{course.title}</h4>
                    <p className="line-clamp-2 min-h-9 text-xs text-[#777]">{course.summary || "暂无课程简介"}</p>
                    <div className="flex items-center justify-between text-xs text-[#999]">
                      <span>{course.category_id || "未分类"}</span>
                      <span>#{course.course_id.slice(0, 6)}</span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button type="button" className="h-9 flex-1 rounded-md border border-[#e0e0e0] bg-white text-sm text-[#555]" onClick={() => setCourseIdForDetail(course.course_id)}>
                        查看
                      </button>
                      <button type="button" className="h-9 flex-1 rounded-md bg-[#ff6633] text-sm text-white" onClick={() => enrollMutation.mutate(course.course_id)}>
                        报名
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {!coursesQuery.isLoading && totalCount === 0 ? <p className="mt-4 rounded-lg bg-[#fafafa] p-4 text-sm text-[#888]">暂无匹配课程，请调整筛选条件。</p> : null}
        </div>

        <div className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-lg font-semibold text-[#333]">热门课程</h3>
            <div className="space-y-2">
              {hotCourses.map((item, idx) => (
                <button
                  key={item.course_id}
                  type="button"
                  onClick={() => setCourseIdForDetail(item.course_id)}
                  className="flex w-full items-center justify-between rounded-lg border border-[#f1f5f9] bg-[#f8fafc] px-3 py-2 text-left hover:border-[#ffccb8]"
                >
                  <div>
                    <p className="text-xs text-[#6b7280]">TOP {idx + 1}</p>
                    <p className="line-clamp-1 text-sm font-medium text-[#1f2937]">{item.title}</p>
                  </div>
                  <span className="text-xs text-[#ff6633]">查看详情</span>
                </button>
              ))}
              {hotCourses.length === 0 ? <p className="text-sm text-[#999]">暂无课程数据</p> : null}
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-lg font-semibold text-[#333]">课程详情</h3>
            {courseDetailQuery.data ? (
              <div className="space-y-2 rounded-lg border border-[#f0f0f0] bg-[#fcfcfc] p-4 text-sm text-[#666]">
                <p><span className="font-medium text-[#333]">标题：</span>{courseDetailQuery.data.title}</p>
                <p><span className="font-medium text-[#333]">类型：</span>{courseDetailQuery.data.course_type}</p>
                <p><span className="font-medium text-[#333]">分类：</span>{courseDetailQuery.data.category_id || "-"}</p>
                <p><span className="font-medium text-[#333]">简介：</span>{courseDetailQuery.data.summary || "-"}</p>
              </div>
            ) : (
              <p className="text-sm text-[#999]">输入或点选课程后显示详情。</p>
            )}
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-lg font-semibold text-[#333]">学习进度</h3>
            <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-[#fff3ee] p-3 text-[#ff6633]">记录数：{progressSummary.count}</div>
              <div className="rounded-lg bg-[#fff3ee] p-3 text-[#ff6633]">平均进度：{progressSummary.avg}%</div>
            </div>

            <div className="grid gap-2">
              <input value={lessonId} onChange={(e) => setLessonId(e.target.value)} placeholder="课时ID" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
              <div className="grid grid-cols-2 gap-2">
                <input value={progressPercent} onChange={(e) => setProgressPercent(e.target.value)} placeholder="学习进度（%）" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
                <input value={lastPositionSec} onChange={(e) => setLastPositionSec(e.target.value)} placeholder="上次学习位置（秒）" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
              </div>
              <button type="button" disabled={!lessonId.trim()} onClick={() => updateProgressMutation.mutate()} className="h-10 rounded-md bg-[#ff6633] text-sm text-white disabled:opacity-60">
                更新进度
              </button>
            </div>

            <div className="mt-4 space-y-1 text-xs text-[#777]">
              {(progressQuery.data ?? []).slice(0, 6).map((p) => (
                <p key={p.progress_id}>{`${p.course_id} -> ${p.progress_percent}% (${p.last_position_sec}s)`}</p>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  )
}


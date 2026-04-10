import { useMemo, useState } from "react"
import { useLocation } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  listCourseReportsApi,
  listPatientCoursesApi,
  type MedicalCourseItem,
  type ReportItem,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

function mapCourseStatus(status: string) {
  switch (status) {
    case "ongoing":
      return { label: "进行中", className: "bg-[#fff5e6] text-[#b77617]" }
    case "healed":
      return { label: "已治愈", className: "bg-[#ebf8ef] text-[#2e8a4c]" }
    case "paused":
      return { label: "已暂停", className: "bg-[#f1f1f1] text-[#666]" }
    default:
      return { label: status, className: "bg-[#f1f1f1] text-[#666]" }
  }
}

export default function PatientCourseReportsPage() {
  const location = useLocation()
  const isConsultationStatus = location.pathname.includes("my-consultation-status")
  const isMyCoursesVariant = location.pathname.includes("my-courses")

  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["patient-page", "course-reports", "courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["patient-page", "course-reports", "reports", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseReportsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((course) => course.course_id === selectedCourseId),
    [coursesQuery.data, selectedCourseId]
  )

  const stats = useMemo(() => {
    const rows = coursesQuery.data ?? []
    return {
      total: rows.length,
      ongoing: rows.filter((item) => item.status === "ongoing").length,
      healed: rows.filter((item) => item.status === "healed").length,
    }
  }, [coursesQuery.data])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-1">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-5 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-xl font-semibold text-[#6e1717]">{isConsultationStatus ? "问诊进度" : isMyCoursesVariant ? "我的课程" : "我的病程"}</h2>
        <p className="mt-1 text-sm text-[#6f6654]">
          {isConsultationStatus
            ? "展示病程当前问诊状态与报告记录。"
            : isMyCoursesVariant
              ? "课程视图：按学习任务查看病程课程与报告。"
              : "对照原型展示病程统计、病程列表与报告时间线。"}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#56482e]">auth_user_id</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#6c6c6c]">{isMyCoursesVariant ? "全部课程" : "全部病程"}</p>
          <p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.total}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#6c6c6c]">进行中</p>
          <p className="mt-2 text-4xl font-bold text-[#d1841b]">{stats.ongoing}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]">
          <p className="text-sm text-[#6c6c6c]">已治愈</p>
          <p className="mt-2 text-4xl font-bold text-[#2e8a4c]">{stats.healed}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">{isMyCoursesVariant ? "课程列表" : "病程列表"}</h3>
        <div className="mt-4 space-y-3">
          {(coursesQuery.data ?? []).map((course: MedicalCourseItem) => {
            const active = selectedCourseId === course.course_id
            const status = mapCourseStatus(course.status)
            return (
              <article
                key={course.course_id}
                className={`rounded-xl border px-5 py-4 transition ${
                  active ? "border-[#d4af37] bg-[#fff9ec]" : "border-[#eee2cb] bg-white"
                }`}
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                      {status.label}
                    </span>
                    <p className="text-base font-semibold text-[#2f2f2f]">{course.disease_name}</p>
                    <p className="text-xs text-[#6d6454]">病程号：{course.course_id}</p>
                    <p className="text-xs text-[#6d6454]">起始日期：{course.start_date}</p>
                    {course.summary ? <p className="text-sm text-[#655d4e]">{course.summary}</p> : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(course.course_id)}
                    className="inline-flex h-9 items-center rounded-full border border-[#d4af37] px-5 text-sm font-medium text-[#b37f10] hover:bg-[#fff4dd]"
                  >
                    {active ? "已选中" : "查看报告"}
                  </button>
                </div>
              </article>
            )
          })}
          {coursesQuery.data?.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
              暂无病程记录。
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">{isMyCoursesVariant ? "课程报告时间线" : "病程报告时间线"}</h3>
        <p className="mt-1 text-sm text-[#6f6654]">
          当前{isMyCoursesVariant ? "课程" : "病程"}：{selectedCourse ? `${selectedCourse.disease_name} (${selectedCourse.course_id})` : "未选择"}
        </p>

        {selectedCourseId ? (
          <div className="mt-4 space-y-3">
            {(reportsQuery.data ?? []).map((report: ReportItem, index) => (
              <article key={report.report_id} className="relative rounded-xl border border-[#eee2cb] bg-white px-5 py-4 pl-12">
                <span className="absolute left-4 top-5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d4af37] text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <p className="text-sm font-semibold text-[#2f2f2f]">{report.title}</p>
                <p className="mt-1 text-xs text-[#6d6454]">类型：{report.report_type}</p>
                <p className="text-xs text-[#6d6454]">时间：{report.report_time}</p>
                <p className="text-xs text-[#6d6454]">报告号：{report.report_id}</p>
              </article>
            ))}
            {reportsQuery.data?.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
                当前病程暂无报告。
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
            请先从病程列表选择一个病程查看报告。
          </div>
        )}
      </section>
    </div>
  )
}

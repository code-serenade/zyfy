import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  listCourseReportsApi,
  listPatientCoursesApi,
  type MedicalCourseItem,
  type ReportItem,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

function courseStatusBadge(status: string) {
  switch (status) {
    case "ongoing":
      return "bg-[#fff4e5] text-[#b97916]"
    case "healed":
      return "bg-[#ebf8ef] text-[#2f8a4d]"
    case "paused":
      return "bg-[#f1f1f1] text-[#666]"
    default:
      return "bg-[#f1f1f1] text-[#666]"
  }
}

function courseStatusText(status: string) {
  switch (status) {
    case "ongoing":
      return "进行中"
    case "healed":
      return "已治愈"
    case "paused":
      return "已暂停"
    default:
      return status
  }
}

export default function HuanzheMyCoursesPage() {
  const [authUserId] = useState(getAuthUserId())
  const [activeCourseId, setActiveCourseId] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["patient-page", "my-courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["patient-page", "my-courses", "reports", authUserId, activeCourseId],
    enabled: Boolean(activeCourseId),
    queryFn: () => listCourseReportsApi(activeCourseId, { auth_user_id: authUserId }),
  })

  const stats = useMemo(() => {
    const rows = coursesQuery.data ?? []
    return {
      total: rows.length,
      ongoing: rows.filter((item) => item.status === "ongoing").length,
      healed: rows.filter((item) => item.status === "healed").length,
    }
  }, [coursesQuery.data])

  return (
    <div className="min-h-full bg-[linear-gradient(135deg,#F5F1E8_0%,#FFF8E7_50%,#F5F1E8_100%)] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-3xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_14px_36px_rgba(68,51,15,0.1)] md:p-8">
          <h2 className="text-2xl font-bold text-[#8B1A1A]">我的病程（患者）</h2>
          <p className="mt-2 text-sm text-[#6f6654]">查看全部病程、诊疗报告与关键治疗节点</p>
          <p className="mt-3 inline-flex rounded-full bg-[#fff7e9] px-3 py-1 text-xs text-[#996f1f]">当前账号：{authUserId}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-[#dbe9ff] bg-[linear-gradient(135deg,#eff6ff_0%,#f8fbff_100%)] p-5 shadow-sm">
              <p className="text-xs text-[#5d7ca8]">全部病程</p>
              <p className="mt-2 text-4xl font-bold text-[#1f4f9a]">{stats.total}</p>
              <p className="mt-1 text-xs text-[#7490b5]">累计治疗病程总数</p>
            </article>
            <article className="rounded-2xl border border-[#f0dcc2] bg-[linear-gradient(135deg,#fff5e8_0%,#fffbf4_100%)] p-5 shadow-sm">
              <p className="text-xs text-[#8a6a35]">进行中</p>
              <p className="mt-2 text-4xl font-bold text-[#bf7b16]">{stats.ongoing}</p>
              <p className="mt-1 text-xs text-[#9b7e4e]">当前正在治疗中</p>
            </article>
            <article className="rounded-2xl border border-[#d4e8db] bg-[linear-gradient(135deg,#eef9f1_0%,#f7fcf9_100%)] p-5 shadow-sm">
              <p className="text-xs text-[#5b826c]">已治愈</p>
              <p className="mt-2 text-4xl font-bold text-[#2f8a4d]">{stats.healed}</p>
              <p className="mt-1 text-xs text-[#6e8f7b]">成功完成治疗</p>
            </article>
          </div>
        </section>

        <section className="space-y-4">
          {(coursesQuery.data ?? []).map((course: MedicalCourseItem) => {
            const active = activeCourseId === course.course_id
            return (
              <article
                key={course.course_id}
                className="rounded-3xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_12px_28px_rgba(68,51,15,0.08)]"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-semibold text-[#2f2f2f]">{course.disease_name}</h3>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${courseStatusBadge(course.status)}`}>
                        {courseStatusText(course.status)}
                      </span>
                    </div>
                    <p className="text-sm text-[#665d4d]">病程号：{course.course_id}</p>
                    <p className="text-sm text-[#665d4d]">起始日期：{course.start_date}</p>
                    {course.summary ? <p className="text-sm text-[#5f5645]">{course.summary}</p> : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCourseId(active ? "" : course.course_id)}
                    className="inline-flex h-10 items-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] px-6 text-sm font-semibold text-white hover:brightness-105"
                  >
                    {active ? "收起详情" : "展开详情"}
                  </button>
                </div>

                {active ? (
                  <div className="mt-5 space-y-4 rounded-2xl border border-[#efe3c9] bg-[#fffdf7] p-5">
                    <h4 className="text-base font-semibold text-[#7b5d20]">诊疗时间线</h4>
                    <div className="space-y-3">
                      {(reportsQuery.data ?? []).map((report: ReportItem, index) => (
                        <article key={report.report_id} className="relative rounded-xl border border-[#eadfca] bg-white px-4 py-3 pl-11">
                          <span className="absolute left-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#d4af37] text-xs font-semibold text-white">
                            {index + 1}
                          </span>
                          <p className="text-sm font-semibold text-[#2f2f2f]">{report.title}</p>
                          <p className="mt-1 text-xs text-[#6d6454]">类型：{report.report_type}</p>
                          <p className="text-xs text-[#6d6454]">时间：{report.report_time}</p>
                        </article>
                      ))}
                      {(reportsQuery.data ?? []).length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-7 text-center text-sm text-[#846a35]">
                          当前病程暂无报告。
                        </div>
                      ) : null}
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => window.location.assign(`/huanzhe/my-prescriptions-by-course?courseId=${course.course_id}`)}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#3b82f6] px-4 text-sm font-medium text-white hover:bg-[#2f74df]"
                      >
                        查看诊疗记录
                      </button>
                      <button
                        type="button"
                        onClick={() => window.location.assign("/huanzhe/patient-chat")}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#10b981] px-4 text-sm font-medium text-white hover:bg-[#0da572]"
                      >
                        查看沟通记录
                      </button>
                      <button
                        type="button"
                        onClick={() => window.location.assign(`/huanzhe/my-prescriptions?courseId=${course.course_id}`)}
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#8b5cf6] px-4 text-sm font-medium text-white hover:bg-[#7a4de0]"
                      >
                        查看用药记录
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            )
          })}

          {(coursesQuery.data ?? []).length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-6 py-10 text-center text-sm text-[#846a35]">
              暂无病程记录。
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}

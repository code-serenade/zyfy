import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { listCourseReportsApi, listPatientCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

function statusMeta(stage: "waiting" | "consulting" | "completed") {
  switch (stage) {
    case "consulting":
      return {
        title: "正在问诊中",
        desc: "医生正在为您诊断，请保持在线。",
        icon: "🩺",
        color: "text-[#6d28d9]",
        bg: "bg-[#f4ebff]",
      }
    case "completed":
      return {
        title: "问诊已完成",
        desc: "诊断建议已生成，可前往处方页面查看。",
        icon: "✅",
        color: "text-[#15803d]",
        bg: "bg-[#ecfdf3]",
      }
    default:
      return {
        title: "请耐心等待",
        desc: "前方仍有患者，系统会按顺序安排接诊。",
        icon: "⏳",
        color: "text-[#1d4ed8]",
        bg: "bg-[#eff6ff]",
      }
  }
}

export default function HuanzheMyConsultationStatusPage() {
  const [authUserId] = useState(getAuthUserId())

  const coursesQuery = useQuery({
    queryKey: ["patient-page", "consult-status", "courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(() => {
    const ongoing = (coursesQuery.data ?? []).find((course) => course.status === "ongoing")
    return ongoing ?? (coursesQuery.data ?? [])[0]
  }, [coursesQuery.data])

  const reportsQuery = useQuery({
    queryKey: ["patient-page", "consult-status", "reports", authUserId, selectedCourse?.course_id],
    enabled: Boolean(selectedCourse?.course_id),
    queryFn: () => listCourseReportsApi(selectedCourse!.course_id, { auth_user_id: authUserId }),
  })

  const stage = useMemo<"waiting" | "consulting" | "completed">(() => {
    const reportCount = (reportsQuery.data ?? []).length
    if (!selectedCourse) return "waiting"
    if (selectedCourse.status === "healed") return "completed"
    if (reportCount >= 2) return "consulting"
    return "waiting"
  }, [reportsQuery.data, selectedCourse])

  const meta = statusMeta(stage)
  const reports = reportsQuery.data ?? []

  return (
    <div className="min-h-full bg-[linear-gradient(135deg,#667eea_0%,#1E5E8B_100%)] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="text-center text-white">
          <h2 className="text-3xl font-bold">问诊进度（患者）</h2>
          <p className="mt-2 text-sm text-white/85">查看您的当前问诊状态与关键流程节点</p>
          <p className="mt-3 inline-flex rounded-full bg-white/20 px-4 py-1 text-xs">当前账号：{authUserId}</p>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-[0_22px_55px_rgba(14,34,81,0.3)] md:p-8">
          <div className="text-center">
            <div className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full text-5xl ${meta.bg}`}>{meta.icon}</div>
            <h3 className={`mt-4 text-2xl font-semibold ${meta.color}`}>{meta.title}</h3>
            <p className="mt-2 text-sm text-[#616b7d]">{meta.desc}</p>
          </div>

          <div className="mt-6 rounded-2xl border border-[#d7e1f7] bg-[#f9fbff] p-5">
            <h4 className="text-sm font-semibold text-[#285093]">流程进度</h4>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <article className="rounded-xl border border-[#d2e3ff] bg-white p-4">
                <p className="text-xs text-[#607fae]">步骤 1</p>
                <p className="mt-1 text-base font-semibold text-[#23426f]">签到完成</p>
                <p className="mt-1 text-xs text-[#70839f]">已进入候诊队列</p>
              </article>
              <article className="rounded-xl border border-[#e5ddff] bg-white p-4">
                <p className="text-xs text-[#7a69ad]">步骤 2</p>
                <p className="mt-1 text-base font-semibold text-[#4f3d8d]">问诊状态</p>
                <p className="mt-1 text-xs text-[#8376a7]">{meta.title}</p>
              </article>
              <article className="rounded-xl border border-[#d9eadf] bg-white p-4">
                <p className="text-xs text-[#58806a]">步骤 3</p>
                <p className="mt-1 text-base font-semibold text-[#2f6f46]">配药处理</p>
                <p className="mt-1 text-xs text-[#5e7f6b]">{stage === "completed" ? "可领取药品" : "待问诊完成"}</p>
              </article>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-[#dbe6ff] bg-[#f8faff] p-5">
            <h4 className="text-sm font-semibold text-[#2b4e8d]">当前病程信息</h4>
            {selectedCourse ? (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#6d7ca0]">病程号</p>
                  <p className="mt-1 text-sm font-semibold text-[#2f2f2f]">{selectedCourse.course_id}</p>
                </div>
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs text-[#6d7ca0]">病名</p>
                  <p className="mt-1 text-sm font-semibold text-[#2f2f2f]">{selectedCourse.disease_name}</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#6d7ca0]">暂无病程数据。</p>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white/95 p-6 shadow-[0_16px_40px_rgba(14,34,81,0.2)]">
          <h3 className="text-lg font-semibold text-[#2f2f2f]">诊断信息与报告</h3>
          <div className="mt-4 space-y-3">
            {reports.map((report, index) => (
              <article key={report.report_id} className="rounded-xl border border-[#e4e7f5] bg-white px-4 py-3">
                <p className="text-sm font-semibold text-[#353a4d]">{index + 1}. {report.title}</p>
                <p className="mt-1 text-xs text-[#6e758a]">类型：{report.report_type}</p>
                <p className="text-xs text-[#6e758a]">时间：{report.report_time}</p>
              </article>
            ))}
            {reports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d3d9ef] bg-[#f7f9ff] px-4 py-8 text-center text-sm text-[#677089]">
                当前暂无问诊报告，请等待医生录入。
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.assign("/huanzhe/view-prescription")}
              className="inline-flex h-10 items-center rounded-full bg-[#2563eb] px-5 text-sm font-medium text-white hover:brightness-105"
            >
              查看处方
            </button>
            <button
              type="button"
              onClick={() => window.location.assign("/huanzhe/medication-delivery")}
              className="inline-flex h-10 items-center rounded-full border border-[#d6def2] px-5 text-sm font-medium text-[#53648c] hover:bg-[#f4f7ff]"
            >
              查看配药进度
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

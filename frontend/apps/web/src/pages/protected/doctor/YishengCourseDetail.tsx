import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listCourseConsultationsApi, listDoctorCoursesApi, listCourseReportsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

export default function YishengCourseDetailPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "course-detail-page", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((c) => c.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "course-detail-page", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["yisheng", "course-detail-page", "reports", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseReportsApi(courseId, { auth_user_id: authUserId }),
  })

  const stats = useMemo(() => ({
    consultations: consultationsQuery.data?.length ?? 0,
    reports: reportsQuery.data?.length ?? 0,
  }), [consultationsQuery.data?.length, reportsQuery.data?.length])

  const enterWorkflow = () => {
    if (!selectedCourse) return
    setDoctorWorkflowContext({ courseId: selectedCourse.course_id, patientId: selectedCourse.patient_id })
    navigate("/yisheng/patient-info")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fffbeb_0%,#fff 50%,#fff7ed 100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#7c2d12]">病程详情</h2>
        <p className="mt-1 text-sm text-[#6b7280]">面向医生端的单病程信息总览与问诊记录入口。</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((item) => (
              <option key={item.course_id} value={item.course_id}>{`${item.course_id} / ${item.disease_name}`}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4"><p className="text-xs text-[#1d4ed8]">病程状态</p><p className="mt-1 text-sm font-semibold text-[#2563eb]">{selectedCourse?.status || "-"}</p></article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4"><p className="text-xs text-[#166534]">问诊记录</p><p className="mt-1 text-2xl font-bold text-[#15803d]">{stats.consultations}</p></article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4"><p className="text-xs text-[#c2410c]">报告数量</p><p className="mt-1 text-2xl font-bold text-[#c2410c]">{stats.reports}</p></article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4"><p className="text-xs text-[#be123c]">患者ID</p><p className="mt-1 text-sm font-semibold text-[#be123c]">{selectedCourse?.patient_id || "-"}</p></article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">病程信息</h3>
          {selectedCourse ? (
            <div className="mt-3 space-y-2 text-sm text-[#374151]">
              <p>病程ID：{selectedCourse.course_id}</p>
              <p>患者ID：{selectedCourse.patient_id}</p>
              <p>疾病：{selectedCourse.disease_name}</p>
              <p>状态：{selectedCourse.status}</p>
              <p className="rounded-lg bg-[#f8fafc] p-3">初始症状：{selectedCourse.initial_symptoms || "-"}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#9ca3af]">请选择病程查看详情</p>
          )}
        </article>

        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">快捷动作</h3>
          <div className="mt-3 space-y-2">
            <button type="button" onClick={enterWorkflow} disabled={!selectedCourse} className="h-10 w-full rounded-lg bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">进入问诊流程</button>
            <button type="button" onClick={() => navigate("/yisheng/medical-record")} disabled={!selectedCourse} className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm text-[#374151] disabled:opacity-60">查看完整病历</button>
            <button type="button" onClick={() => navigate("/yisheng/prescription")} disabled={!selectedCourse} className="h-10 w-full rounded-lg bg-[#ea580c] px-3 text-sm text-white disabled:opacity-60">进入处方页</button>
          </div>
        </article>
      </section>
    </div>
  )
}

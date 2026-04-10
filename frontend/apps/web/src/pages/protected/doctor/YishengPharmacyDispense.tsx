import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

export default function YishengPharmacyDispensePage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "pharmacy-dispense", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "pharmacy-dispense", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const selected = useMemo(
    () => (consultationsQuery.data ?? []).find((c) => c.consultation_id === consultationId) ?? (consultationsQuery.data ?? [])[0],
    [consultationsQuery.data, consultationId]
  )

  const stats = useMemo(() => ({
    total: consultationsQuery.data?.length ?? 0,
    initial: (consultationsQuery.data ?? []).filter((c) => c.consultation_type === "initial").length,
    followUp: (consultationsQuery.data ?? []).filter((c) => c.consultation_type !== "initial").length,
  }), [consultationsQuery.data])

  const goPrescription = () => {
    if (!courseId || !selected) return
    setDoctorWorkflowContext({ courseId, consultationId: selected.consultation_id, patientId: selected.patient_id })
    navigate("/yisheng/prescription")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fef2f2_0%,#fff 45%,#fff7ed 100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#fecaca] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#991b1b]">发药处理台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">按病程选择诊疗记录，进入处方/归档流程进行发药相关处理。</p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select value={courseId} onChange={(e) => { setCourseId(e.target.value); setConsultationId("") }} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((item) => (
              <option key={item.course_id} value={item.course_id}>{`${item.course_id} / ${item.disease_name}`}</option>
            ))}
          </select>
          <select value={consultationId} onChange={(e) => setConsultationId(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" disabled={!courseId}>
            <option value="">请选择诊疗记录</option>
            {(consultationsQuery.data ?? []).map((item) => (
              <option key={item.consultation_id} value={item.consultation_id}>{`${item.consultation_id} / ${item.consultation_type}`}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4"><p className="text-xs text-[#1d4ed8]">诊疗记录</p><p className="mt-1 text-2xl font-bold text-[#2563eb]">{stats.total}</p></article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4"><p className="text-xs text-[#166534]">首诊</p><p className="mt-1 text-2xl font-bold text-[#15803d]">{stats.initial}</p></article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4"><p className="text-xs text-[#c2410c]">复诊</p><p className="mt-1 text-2xl font-bold text-[#c2410c]">{stats.followUp}</p></article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#fecaca] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">诊疗记录</h3>
          <div className="mt-4 space-y-3">
            {(consultationsQuery.data ?? []).map((row) => (
              <button
                key={row.consultation_id}
                type="button"
                onClick={() => setConsultationId(row.consultation_id)}
                className={`w-full rounded-xl border p-4 text-left ${selected?.consultation_id === row.consultation_id ? "border-[#dc2626] bg-[#fff1f2]" : "border-[#e5e7eb] bg-white"}`}
              >
                <p className="font-semibold text-[#111827]">{row.consultation_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">类型：{row.consultation_type} · 患者：{row.patient_id}</p>
                <p className="mt-1 text-sm text-[#374151] line-clamp-2">主诉：{row.chief_complaint || row.present_illness || "-"}</p>
              </button>
            ))}
            {(consultationsQuery.data ?? []).length === 0 ? <p className="text-sm text-[#9ca3af]">当前病程暂无诊疗记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#fecaca] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">发药操作</h3>
          <div className="mt-3 space-y-2 rounded-lg bg-[#fef2f2] p-3 text-sm text-[#7f1d1d]">
            <p>病程：{courseId || "-"}</p>
            <p>诊疗：{selected?.consultation_id || "-"}</p>
            <p>患者：{selected?.patient_id || "-"}</p>
            <p>诊断：{selected?.tcm_diagnosis || selected?.syndrome || "-"}</p>
          </div>
          <button type="button" onClick={goPrescription} disabled={!courseId || !selected} className="mt-4 h-10 w-full rounded-lg bg-[#dc2626] px-3 text-sm text-white disabled:opacity-60">进入处方处理</button>
          <button type="button" onClick={() => navigate("/yisheng/complete-diagnosis")} disabled={!courseId || !selected} className="mt-2 h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm text-[#374151] disabled:opacity-60">进入完成归档</button>
        </article>
      </section>
    </div>
  )
}

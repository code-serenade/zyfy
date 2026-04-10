import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listCourseConsultationsApi, listDoctorAppointmentsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status || "-"
}

export default function DoctorPatientDetailPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [patientId, setPatientId] = useState("")
  const [selectedCourseId, setSelectedCourseId] = useState("")

  const appointmentsQuery = useQuery({
    queryKey: ["doctor-v2", "patient-detail", "appointments", authUserId],
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "patient-detail", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const filteredAppointments = useMemo(
    () => (appointmentsQuery.data ?? []).filter((item) => item.patient_id === patientId),
    [appointmentsQuery.data, patientId]
  )
  const filteredCourses = useMemo(
    () => (coursesQuery.data ?? []).filter((item) => item.patient_id === patientId),
    [coursesQuery.data, patientId]
  )

  const selectedCourse = useMemo(
    () => filteredCourses.find((item) => item.course_id === selectedCourseId),
    [filteredCourses, selectedCourseId]
  )

  const consultationsQuery = useQuery({
    queryKey: ["doctor-v2", "patient-detail", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const openPatientProfile = () => {
    setDoctorWorkflowContext({ patientId, courseId: selectedCourseId || filteredCourses[0]?.course_id })
    navigate("/yisheng/patient-detail")
  }

  const openTimeline = () => {
    setDoctorWorkflowContext({ patientId, courseId: selectedCourseId || filteredCourses[0]?.course_id })
    navigate("/yisheng/patient-timeline")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">患者详情</h2>
        <p className="mt-1 text-sm text-[#6b7280]">按患者 ID 聚合预约、病程、诊疗记录并快速进入完整档案。</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="患者编号" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-[#dfcda8] bg-white/95 p-4 shadow"><p className="text-xs text-[#6b7280]">预约数</p><p className="mt-2 text-2xl font-bold text-[#2563eb]">{filteredAppointments.length}</p></article>
        <article className="rounded-xl border border-[#dfcda8] bg-white/95 p-4 shadow"><p className="text-xs text-[#6b7280]">病程数</p><p className="mt-2 text-2xl font-bold text-[#d97706]">{filteredCourses.length}</p></article>
        <article className="rounded-xl border border-[#dfcda8] bg-white/95 p-4 shadow"><p className="text-xs text-[#6b7280]">诊疗记录</p><p className="mt-2 text-2xl font-bold text-[#7c3aed]">{consultationsQuery.data?.length || 0}</p></article>
        <article className="rounded-xl border border-[#dfcda8] bg-white/95 p-4 shadow"><p className="text-xs text-[#6b7280]">当前病程</p><p className="mt-2 text-sm font-semibold text-[#1f2937]">{selectedCourse?.disease_name || "未选择"}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">病程记录</h3>
          <div className="mt-3 space-y-2">
            {filteredCourses.map((item) => (
              <button
                key={item.course_id}
                type="button"
                onClick={() => {
                  setSelectedCourseId(item.course_id)
                  setDoctorWorkflowContext({ patientId, courseId: item.course_id })
                }}
                className={`w-full rounded-lg border p-3 text-left text-sm ${selectedCourseId === item.course_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece7db] bg-[#faf8f4]"}`}
              >
                <p className="font-semibold text-[#1f2937]">{item.disease_name}</p>
                <p className="mt-1 text-xs text-[#6b7280]">病程ID：{item.course_id} · 状态：{item.status}</p>
                <p className="text-xs text-[#6b7280]">开始：{item.start_date} · 结束：{item.end_date || "-"}</p>
              </button>
            ))}
            {patientId && filteredCourses.length === 0 ? <p className="text-sm text-[#888]">暂无病程记录</p> : null}
          </div>

          <h3 className="mt-6 text-lg font-semibold text-[#1f2937]">预约记录</h3>
          <div className="mt-3 space-y-2 text-sm">
            {filteredAppointments.map((item) => (
              <article key={item.appointment_id} className="rounded-lg border border-[#ece7db] bg-[#faf8f4] p-3">
                <p className="font-semibold text-[#1f2937]">{item.appointment_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">{item.appointment_date} {item.appointment_time} · {statusLabel(item.status)}</p>
                <p className="text-xs text-[#6b7280]">主诉：{item.reason || "-"}</p>
              </article>
            ))}
            {patientId && filteredAppointments.length === 0 ? <p className="text-sm text-[#888]">暂无预约记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">诊疗记录</h3>
          <div className="mt-3 max-h-80 space-y-2 overflow-auto text-sm">
            {(consultationsQuery.data ?? []).map((item) => (
              <article key={item.consultation_id} className="rounded-lg border border-[#ece7db] bg-[#faf8f4] p-3">
                <p className="font-semibold text-[#1f2937]">{item.consultation_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">类型：{item.consultation_type} · 时间：{item.consultation_time || item.created_at}</p>
                <p className="text-xs text-[#6b7280]">主诉：{item.chief_complaint || "-"}</p>
              </article>
            ))}
            {selectedCourseId && consultationsQuery.data?.length === 0 ? <p className="text-sm text-[#888]">当前病程暂无诊疗记录</p> : null}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={openPatientProfile} disabled={!patientId} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">打开完整患者档案</button>
            <button type="button" onClick={openTimeline} disabled={!patientId} className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">打开患者时间轴</button>
          </div>
        </article>
      </section>
    </div>
  )
}

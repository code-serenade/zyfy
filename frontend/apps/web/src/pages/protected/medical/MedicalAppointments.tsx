import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelPatientAppointmentApi,
  createPatientAppointmentApi,
  getDoctorSchedulesApi,
  listDoctorAppointmentsApi,
  listDoctorsApi,
  listPatientAppointmentsApi,
  updateDoctorAppointmentStatusApi,
  type DoctorItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status || "-"
}

export default function MedicalAppointmentsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [doctorMode, setDoctorMode] = useState("")
  const [doctorStatus, setDoctorStatus] = useState("")
  const [selectedDoctorId, setSelectedDoctorId] = useState("")
  const [appointmentDate, setAppointmentDate] = useState("2026-04-08")
  const [appointmentTime, setAppointmentTime] = useState("09:00")
  const [appointmentMode, setAppointmentMode] = useState("online")
  const [appointmentReason, setAppointmentReason] = useState("")
  const [selectedPatientAppointmentId, setSelectedPatientAppointmentId] = useState("")
  const [selectedDoctorAppointmentId, setSelectedDoctorAppointmentId] = useState("")
  const [doctorActionStatus, setDoctorActionStatus] = useState("confirmed")

  const qc = useQueryClient()

  const doctorsQuery = useQuery({
    queryKey: ["medical-page", "doctors", doctorMode, doctorStatus],
    queryFn: () =>
      listDoctorsApi({ mode: doctorMode || undefined, status: doctorStatus || undefined }),
  })

  const schedulesQuery = useQuery({
    queryKey: ["medical-page", "schedules", selectedDoctorId],
    enabled: Boolean(selectedDoctorId),
    queryFn: () => getDoctorSchedulesApi(selectedDoctorId),
  })

  const patientAppointmentsQuery = useQuery({
    queryKey: ["medical-page", "patient-appointments", authUserId],
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  const doctorAppointmentsQuery = useQuery({
    queryKey: ["medical-page", "doctor-appointments", authUserId],
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const appointmentStats = useMemo(() => {
    const rows = patientAppointmentsQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((r) => r.status === "pending").length,
      confirmed: rows.filter((r) => r.status === "confirmed").length,
      completed: rows.filter((r) => r.status === "completed").length,
    }
  }, [patientAppointmentsQuery.data])

  const createAppointmentMutation = useMutation({
    mutationFn: () =>
      createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: selectedDoctorId,
        mode: appointmentMode,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: appointmentReason || undefined,
      }),
    onSuccess: () => {
      toast.success("预约已创建")
      qc.invalidateQueries({ queryKey: ["medical-page", "patient-appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelPatientAppointmentApi(selectedPatientAppointmentId, { auth_user_id: authUserId }),
    onSuccess: () => {
      toast.success("预约已取消")
      qc.invalidateQueries({ queryKey: ["medical-page", "patient-appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const doctorUpdateMutation = useMutation({
    mutationFn: () =>
      updateDoctorAppointmentStatusApi(selectedDoctorAppointmentId, {
        auth_user_id: authUserId,
        status: doctorActionStatus,
      }),
    onSuccess: () => {
      toast.success("预约状态已更新")
      qc.invalidateQueries({ queryKey: ["medical-page", "doctor-appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">预约联调工作台</h2>
        <p className="mt-1 text-sm text-[#666]">覆盖“选医生→排班→创建预约→患者取消→医生处理”全流程。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">预约总数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{appointmentStats.total}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">待处理</p><p className="mt-1 text-2xl font-black text-[#b45309]">{appointmentStats.pending}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">已确认</p><p className="mt-1 text-2xl font-black text-[#2563eb]">{appointmentStats.confirmed}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">已完成</p><p className="mt-1 text-2xl font-black text-[#16a34a]">{appointmentStats.completed}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">医生与排班</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <input value={doctorMode} onChange={(e) => setDoctorMode(e.target.value)} placeholder="模式（online/offline）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={doctorStatus} onChange={(e) => setDoctorStatus(e.target.value)} placeholder="状态（pending/confirmed/completed）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
          </div>
          <div className="mt-4 space-y-2 text-sm">
            {(doctorsQuery.data ?? []).map((d: DoctorItem) => (
              <button key={d.doctor_id} type="button" onClick={() => setSelectedDoctorId(d.doctor_id)} className={`w-full rounded-lg border p-3 text-left ${selectedDoctorId === d.doctor_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                <p className="font-semibold text-[#2f241d]">{d.display_name}</p>
                <p className="text-xs text-[#666]">{d.doctor_id} · {d.specialty || "-"}</p>
              </button>
            ))}
            {doctorsQuery.data?.length === 0 ? <p className="text-[#888]">暂无可预约医生</p> : null}
          </div>
          <div className="mt-3 rounded-lg bg-[#f8fafc] p-3 text-xs text-[#666]">
            {(schedulesQuery.data ?? []).map((s) => (
              <p key={s.schedule_id}>{`${s.mode} 周${s.weekday} ${s.slot_start}-${s.slot_end} 容量${s.capacity}`}</p>
            ))}
            {selectedDoctorId && schedulesQuery.data?.length === 0 ? <p>当前医生暂无排班</p> : null}
          </div>
        </article>

        <article className="space-y-6">
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">创建预约</h3>
            <div className="mt-3 grid gap-3">
              <input value={appointmentMode} onChange={(e) => setAppointmentMode(e.target.value)} placeholder="模式（online/offline）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} placeholder="YYYY-MM-DD" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} placeholder="HH:mm" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={appointmentReason} onChange={(e) => setAppointmentReason(e.target.value)} placeholder="主诉/预约原因" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <button type="button" onClick={() => createAppointmentMutation.mutate()} disabled={!selectedDoctorId.trim()} className="h-10 rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">创建预约</button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">医生处理预约</h3>
            <input value={doctorActionStatus} onChange={(e) => setDoctorActionStatus(e.target.value)} placeholder="confirmed/completed/cancelled" className="mt-3 h-10 w-full rounded-md border border-[#ddd] px-3 text-sm" />
            <div className="mt-3 max-h-52 space-y-2 overflow-auto text-sm">
              {(doctorAppointmentsQuery.data ?? []).map((a) => (
                <button key={a.appointment_id} type="button" onClick={() => setSelectedDoctorAppointmentId(a.appointment_id)} className={`w-full rounded-lg border p-3 text-left ${selectedDoctorAppointmentId === a.appointment_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                  <p className="font-semibold text-[#2f241d]">{a.appointment_id}</p>
                  <p className="text-xs text-[#666]">{a.patient_id} · {statusLabel(a.status)}</p>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => doctorUpdateMutation.mutate()} disabled={!selectedDoctorAppointmentId.trim()} className="mt-3 h-10 w-full rounded-md bg-[#2563eb] px-3 text-sm text-white disabled:opacity-60">更新状态</button>
          </section>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">患者预约管理</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(patientAppointmentsQuery.data ?? []).map((a) => (
            <button key={a.appointment_id} type="button" onClick={() => setSelectedPatientAppointmentId(a.appointment_id)} className={`rounded-xl border p-4 text-left ${selectedPatientAppointmentId === a.appointment_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
              <p className="font-semibold text-[#2f241d]">{a.appointment_id}</p>
              <p className="mt-1 text-xs text-[#666]">{a.appointment_date} {a.appointment_time}</p>
              <p className="text-xs text-[#666]">状态：{statusLabel(a.status)}</p>
            </button>
          ))}
        </div>
        {patientAppointmentsQuery.data?.length === 0 ? <p className="mt-3 text-sm text-[#888]">暂无患者预约</p> : null}
        <button type="button" onClick={() => cancelMutation.mutate()} disabled={!selectedPatientAppointmentId.trim()} className="mt-4 h-10 rounded-md border border-[#dc2626] px-4 text-sm text-[#dc2626] disabled:opacity-60">取消已选预约</button>
      </section>
    </div>
  )
}

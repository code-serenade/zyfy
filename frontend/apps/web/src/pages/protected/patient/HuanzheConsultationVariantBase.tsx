import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createPatientAppointmentApi,
  listDoctorsApi,
  listPatientAppointmentsApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getPatientWorkflowContext, setPatientWorkflowContext } from "@/utils/patientWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

type ConsultationVariantConfig = {
  title: string
  subtitle: string
  defaultMode: "online" | "offline"
  nextLabel: string
  nextTo: string
}

const flowSteps = ["填写问诊", "医患沟通", "处方确认", "配送追踪", "反馈"]

function getStatusLabel(status: string) {
  if (status === "pending") return "待确认"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status
}

export default function HuanzheConsultationVariantBase({ config }: { config: ConsultationVariantConfig }) {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [doctorId, setDoctorId] = useState("")
  const [mode, setMode] = useState<"online" | "offline">(config.defaultMode)
  const [appointmentDate, setAppointmentDate] = useState("2026-04-08")
  const [appointmentTime, setAppointmentTime] = useState("10:00")
  const [reason, setReason] = useState("")
  const [selectedAppointmentId, setSelectedAppointmentId] = useState("")

  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getPatientWorkflowContext()
    if (ctx.doctorId) setDoctorId(ctx.doctorId)
    if (ctx.appointmentId) setSelectedAppointmentId(ctx.appointmentId)
  }, [])

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "doctors"],
    queryFn: () => listDoctorsApi(),
  })

  const appointmentQuery = useQuery({
    queryKey: ["huanzhe", "appointments", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedAppointmentId) return
    const rows = appointmentQuery.data ?? []
    if (rows.length === 0) return

    const ctx = getPatientWorkflowContext()
    const matched = ctx.appointmentId
      ? rows.find((a) => a.appointment_id === ctx.appointmentId)
      : undefined
    const selected = matched ?? rows[0]

    setSelectedAppointmentId(selected.appointment_id)
    setPatientWorkflowContext({
      appointmentId: selected.appointment_id,
      doctorId: selected.doctor_id,
    })
  }, [appointmentQuery.data, selectedAppointmentId])

  const createMutation = useMutation({
    mutationFn: () =>
      createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: doctorId,
        mode,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: reason || undefined,
      }),
    onSuccess: (data) => {
      setSelectedAppointmentId(data.appointment_id)
      setPatientWorkflowContext({
        appointmentId: data.appointment_id,
        doctorId: data.doctor_id,
      })
      toast.success("问诊申请已提交")
      qc.invalidateQueries({ queryKey: ["huanzhe", "appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const selectedDoctor = useMemo(
    () => (doctorsQuery.data ?? []).find((d) => d.doctor_id === doctorId),
    [doctorId, doctorsQuery.data]
  )

  const records = appointmentQuery.data ?? []

  const recordStats = useMemo(() => {
    return {
      total: records.length,
      pending: records.filter((r) => r.status === "pending").length,
      confirmed: records.filter((r) => r.status === "confirmed").length,
      completed: records.filter((r) => r.status === "completed").length,
    }
  }, [records])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">CONSULTATION APPLY</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">{config.title}</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">{config.subtitle}</p>

        <div className="mt-5 flex w-full max-w-md gap-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/huanzhe/doctors-list")} className="h-9 rounded-lg border border-white/40 bg-white/10 px-4 text-xs font-medium text-white">
            上一步：医生列表
          </button>
          <button type="button" onClick={() => navigate(config.nextTo)} className="h-9 rounded-lg bg-white px-4 text-xs font-medium text-[#8b1a1a]">
            {config.nextLabel}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {flowSteps.map((step, idx) => (
            <span key={step} className={`rounded-full border px-3 py-1 ${idx === 0 ? "border-white/40 bg-white/20" : "border-white/25 bg-white/10"}`}>
              {idx + 1}. {step}
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2"><p className="text-xs text-white/85">问诊记录</p><p className="mt-1 text-2xl font-semibold">{recordStats.total}</p></article>
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2"><p className="text-xs text-white/85">待确认</p><p className="mt-1 text-2xl font-semibold">{recordStats.pending}</p></article>
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2"><p className="text-xs text-white/85">已确认</p><p className="mt-1 text-2xl font-semibold">{recordStats.confirmed}</p></article>
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2"><p className="text-xs text-white/85">已完成</p><p className="mt-1 text-2xl font-semibold">{recordStats.completed}</p></article>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">问诊信息填写</h3>
          <p className="mt-1 text-sm text-[#746459]">请先选择接诊医生，再填写就诊方式、时间和主诉。</p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="space-y-1.5 text-sm text-[#5f5147]"><span>接诊医生</span>
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]">
                <option value="">请选择医生</option>
                {(doctorsQuery.data ?? []).map((d) => <option key={d.doctor_id} value={d.doctor_id}>{d.display_name}</option>)}
              </select>
            </label>

            <label className="space-y-1.5 text-sm text-[#5f5147]"><span>问诊方式</span>
              <select value={mode} onChange={(e) => setMode(e.target.value as "online" | "offline")} className="h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]">
                <option value="online">线上问诊</option>
                <option value="offline">线下面诊</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm text-[#5f5147]"><span>预约日期</span>
              <input type="date" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} className="h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]" />
            </label>

            <label className="space-y-1.5 text-sm text-[#5f5147]"><span>预约时间</span>
              <input type="time" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} className="h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]" />
            </label>

            <label className="space-y-1.5 text-sm text-[#5f5147] md:col-span-2"><span>主诉描述</span>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="例如：夜间咳嗽三周，畏寒乏力，睡眠差" className="h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]" />
            </label>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg bg-[#fff8f3] p-3 text-sm text-[#6b5a4f]">当前医生：<span className="font-medium text-[#3f3128]">{selectedDoctor?.display_name || "未选择"}</span></div>
            <div className="rounded-lg bg-[#f8fafc] p-3 text-sm text-[#4b5563]">当前选中问诊：<span className="font-medium">{selectedAppointmentId || "未选择"}</span></div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={!doctorId.trim() || createMutation.isPending} onClick={() => createMutation.mutate()} className="h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-medium text-white disabled:opacity-60">提交申请</button>
            <button type="button" disabled={!selectedAppointmentId} onClick={() => navigate(config.nextTo)} className="h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-medium text-white disabled:opacity-60">{config.nextLabel}</button>
          </div>
        </article>

        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">申请说明</h3>
          <div className="mt-4 space-y-2 text-sm text-[#5f5147]">
            <p className="rounded-lg bg-[#fff8f3] px-3 py-2">1. 问诊申请提交后，可在下方“我的问诊记录”查看状态。</p>
            <p className="rounded-lg bg-[#fff8f3] px-3 py-2">2. 若医生已确认，请直接进入“医患沟通”继续后续流程。</p>
            <p className="rounded-lg bg-[#fff8f3] px-3 py-2">3. 填写主诉时建议包含主要症状、持续时间和近期变化。</p>
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-semibold text-[#2f241d]">我的问诊记录</h3><span className="text-xs text-[#8d7b70]">共 {records.length} 条</span></div>
        <div className="grid gap-2 md:grid-cols-2">
          {records.map((a) => (
            <button key={a.appointment_id} type="button" onClick={() => { setSelectedAppointmentId(a.appointment_id); setDoctorId(a.doctor_id); setPatientWorkflowContext({ appointmentId: a.appointment_id, doctorId: a.doctor_id }) }} className={`rounded-lg border px-3 py-3 text-left text-sm transition ${selectedAppointmentId === a.appointment_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#eaded3] bg-white hover:bg-[#fffaf7]"}`}>
              <p className="font-medium text-[#3f3128]">{a.appointment_id}</p>
              <p className="mt-1 text-xs text-[#7a675b]">{a.appointment_date} {a.appointment_time} · {getStatusLabel(a.status)}</p>
            </button>
          ))}
        </div>
        {records.length === 0 ? <p className="text-sm text-[#8d7c70]">暂无问诊记录</p> : null}
      </section>
    </div>
  )
}

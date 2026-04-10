import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listDoctorAppointmentsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "confirmed") return "已接诊"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status || "-"
}

export default function YishengTriageStationPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [selectedAppointmentId, setSelectedAppointmentId] = useState("")

  const listQuery = useQuery({
    queryKey: ["yisheng", "triage-station", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const rows = listQuery.data ?? []

  const selected = useMemo(
    () => rows.find((r) => r.appointment_id === selectedAppointmentId) ?? rows[0],
    [rows, selectedAppointmentId]
  )

  const stats = useMemo(() => ({
    total: rows.length,
    waiting: rows.filter((r) => r.status === "pending").length,
    inProgress: rows.filter((r) => r.status === "confirmed").length,
    finished: rows.filter((r) => r.status === "completed").length,
  }), [rows])

  const enterCase = () => {
    if (!selected) return
    setDoctorWorkflowContext({ appointmentId: selected.appointment_id, patientId: selected.patient_id })
    navigate("/yisheng/patient-info")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#eff6ff_0%,#ffffff_45%,#f8fafc_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dbeafe] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#1d4ed8]">分诊台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">门诊场景队列管理：先分诊，再进入问诊单。</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/mode-select")} className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">返回模式选择</button>
          <button type="button" onClick={() => navigate("/yisheng/patient-requests")} className="inline-flex h-9 items-center rounded-md bg-[#8b1a1a] px-3 text-sm text-white">切到在线申请列表</button>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4"><p className="text-xs text-[#1d4ed8]">总排队</p><p className="mt-1 text-2xl font-bold text-[#2563eb]">{stats.total}</p></article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4"><p className="text-xs text-[#c2410c]">待处理</p><p className="mt-1 text-2xl font-bold text-[#c2410c]">{stats.waiting}</p></article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4"><p className="text-xs text-[#166534]">接诊中</p><p className="mt-1 text-2xl font-bold text-[#15803d]">{stats.inProgress}</p></article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4"><p className="text-xs text-[#be123c]">已完成</p><p className="mt-1 text-2xl font-bold text-[#be123c]">{stats.finished}</p></article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#dbeafe] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">分诊队列</h3>
          <div className="mt-4 space-y-3">
            {rows.map((item) => (
              <button
                key={item.appointment_id}
                type="button"
                onClick={() => setSelectedAppointmentId(item.appointment_id)}
                className={`w-full rounded-xl border p-4 text-left ${selected?.appointment_id === item.appointment_id ? "border-[#2563eb] bg-[#eff6ff]" : "border-[#e5e7eb] bg-white"}`}
              >
                <p className="font-semibold text-[#111827]">预约号：{item.appointment_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">患者：{item.patient_id} · 状态：{statusLabel(item.status)} · {item.mode}</p>
                <p className="mt-1 text-sm text-[#374151] line-clamp-2">{item.reason || "无主诉"}</p>
              </button>
            ))}
            {rows.length === 0 ? <p className="text-sm text-[#9ca3af]">暂无队列记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#dbeafe] bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">分诊处理</h3>
          <div className="mt-3 space-y-2 rounded-lg bg-[#f8fafc] p-3 text-sm text-[#334155]">
            <p>预约号：{selected?.appointment_id || "-"}</p>
            <p>患者ID：{selected?.patient_id || "-"}</p>
            <p>状态：{selected ? statusLabel(selected.status) : "-"}</p>
            <p>时间：{selected ? `${selected.appointment_date} ${selected.appointment_time}` : "-"}</p>
          </div>
          <button type="button" onClick={enterCase} disabled={!selected} className="mt-4 h-10 w-full rounded-lg bg-[#1d4ed8] px-3 text-sm text-white disabled:opacity-60">进入问诊单</button>
          <button type="button" onClick={() => navigate("/yisheng/patient-detail")} disabled={!selected} className="mt-2 h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#334155] disabled:opacity-60">查看患者详情</button>
        </article>
      </section>
    </div>
  )
}

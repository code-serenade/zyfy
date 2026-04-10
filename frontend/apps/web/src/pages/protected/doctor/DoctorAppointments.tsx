import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listDoctorAppointmentsApi, updateDoctorAppointmentStatusApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

type FilterStatus = "all" | "pending" | "confirmed" | "completed" | "cancelled"
type FilterMode = "all" | "online" | "offline"

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status
}

function statusStyle(status: string) {
  if (status === "pending") return "bg-[#fff7ed] text-[#9a3412]"
  if (status === "confirmed") return "bg-[#dbeafe] text-[#1e40af]"
  if (status === "completed") return "bg-[#dcfce7] text-[#166534]"
  if (status === "cancelled") return "bg-[#fee2e2] text-[#991b1b]"
  return "bg-[#f3f4f6] text-[#374151]"
}

function modeLabel(mode: string) {
  if (mode === "online") return "线上"
  if (mode === "offline") return "线下"
  return mode
}

export default function DoctorAppointmentsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all")
  const [modeFilter, setModeFilter] = useState<FilterMode>("all")

  const listQuery = useQuery({
    queryKey: ["doctor-v2", "appointments", authUserId],
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ appointmentId, status }: { appointmentId: string; status: string }) => {
      return updateDoctorAppointmentStatusApi(appointmentId, {
        auth_user_id: authUserId,
        status,
      })
    },
    onSuccess: (_, variables) => {
      toast.success(`预约状态已更新为 ${statusLabel(variables.status)}`)
      qc.invalidateQueries({ queryKey: ["doctor-v2", "appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const filtered = useMemo(() => {
    return (listQuery.data ?? []).filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (modeFilter !== "all" && item.mode !== modeFilter) return false
      return true
    })
  }, [listQuery.data, statusFilter, modeFilter])

  const stats = useMemo(() => {
    const rows = listQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((row) => row.status === "pending").length,
      confirmed: rows.filter((row) => row.status === "confirmed").length,
      completed: rows.filter((row) => row.status === "completed").length,
    }
  }, [listQuery.data])

  const openWorkflow = (patientId: string) => {
    setDoctorWorkflowContext({ patientId })
    navigate("/yisheng/patient-requests")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">医生预约处理台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">按状态分拣预约，快速确认、完成或取消，并可直接进入分诊工作流。</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="all">全部状态</option>
            <option value="pending">待处理</option>
            <option value="confirmed">已确认</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as FilterMode)}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="all">全部模式</option>
            <option value="online">线上</option>
            <option value="offline">线下</option>
          </select>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg"><p className="text-xs text-[#6b7280]">预约总数</p><p className="mt-2 text-3xl font-black text-[#1d4ed8]">{stats.total}</p></article>
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg"><p className="text-xs text-[#6b7280]">待处理</p><p className="mt-2 text-3xl font-black text-[#d97706]">{stats.pending}</p></article>
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg"><p className="text-xs text-[#6b7280]">已确认</p><p className="mt-2 text-3xl font-black text-[#2563eb]">{stats.confirmed}</p></article>
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg"><p className="text-xs text-[#6b7280]">已完成</p><p className="mt-2 text-3xl font-black text-[#16a34a]">{stats.completed}</p></article>
      </section>

      <section className="space-y-4">
        {filtered.map((a) => (
          <article key={a.appointment_id} className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold text-[#1f2937]">预约号：{a.appointment_id}</p>
                  <span className={`rounded-full px-2 py-1 text-xs ${statusStyle(a.status)}`}>{statusLabel(a.status)}</span>
                  <span className="rounded-full bg-[#f3f4f6] px-2 py-1 text-xs text-[#4b5563]">{modeLabel(a.mode)}</span>
                </div>
                <div className="grid gap-1 text-sm text-[#4b5563] md:grid-cols-2 lg:grid-cols-4">
                  <p>患者ID：{a.patient_id}</p>
                  <p>时间：{a.appointment_date} {a.appointment_time}</p>
                  <p>来源：{a.source}</p>
                  <p>更新时间：{a.updated_at}</p>
                </div>
                <p className="text-sm text-[#6b7280]">主诉：{a.reason || "未填写"}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => updateMutation.mutate({ appointmentId: a.appointment_id, status: "confirmed" })} className="h-9 rounded-lg bg-[#2563eb] px-3 text-xs text-white" disabled={updateMutation.isPending || a.status === "confirmed"}>确认</button>
                <button type="button" onClick={() => updateMutation.mutate({ appointmentId: a.appointment_id, status: "completed" })} className="h-9 rounded-lg bg-[#16a34a] px-3 text-xs text-white" disabled={updateMutation.isPending || a.status === "completed"}>完成</button>
                <button type="button" onClick={() => updateMutation.mutate({ appointmentId: a.appointment_id, status: "cancelled" })} className="h-9 rounded-lg bg-[#dc2626] px-3 text-xs text-white" disabled={updateMutation.isPending || a.status === "cancelled"}>取消</button>
                <button type="button" onClick={() => openWorkflow(a.patient_id)} className="h-9 rounded-lg border border-[#d1d5db] bg-white px-3 text-xs text-[#374151]">进入分诊流</button>
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 ? (
          <article className="rounded-2xl border border-dashed border-[#d6c6a8] bg-white/80 px-6 py-12 text-center text-sm text-[#8b8b8b]">暂无预约记录</article>
        ) : null}
      </section>
    </div>
  )
}

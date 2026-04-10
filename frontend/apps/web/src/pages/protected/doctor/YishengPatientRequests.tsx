import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listDoctorAppointmentsApi, updateDoctorAppointmentStatusApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

const STATUS_OPTIONS = [
  { value: "pending", label: "待处理" },
  { value: "confirmed", label: "已接诊" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
] as const

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"] as const
const WORKFLOW_STEPS = [
  "申请列表",
  "患者信息",
  "视频问诊",
  "舌/脉诊",
  "诊断处方",
  "完成归档",
] as const

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "confirmed") return "已接诊"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status || "-"
}

function statusClass(status: string) {
  if (status === "pending") return "border-amber-300 bg-amber-100 text-amber-800"
  if (status === "confirmed") return "border-emerald-300 bg-emerald-100 text-emerald-800"
  if (status === "completed") return "border-blue-300 bg-blue-100 text-blue-800"
  if (status === "cancelled") return "border-red-300 bg-red-100 text-red-800"
  return "border-slate-300 bg-slate-100 text-slate-800"
}

function modeLabel(mode: string) {
  if (mode === "online") return "线上"
  if (mode === "offline") return "线下"
  return mode || "-"
}

function isUrgent(reason?: string | null) {
  if (!reason) return false
  return ["急", "疼", "痛", "发热", "出血", "呼吸"].some((k) => reason.includes(k))
}

export default function YishengPatientRequestsPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("all")
  const [keyword, setKeyword] = useState("")
  const [selectedAppointmentId, setSelectedAppointmentId] = useState("")
  const [status, setStatus] = useState("confirmed")
  const qc = useQueryClient()

  const listQuery = useQuery({
    queryKey: ["yisheng", "patient-requests", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (!selectedAppointmentId && (listQuery.data?.length ?? 0) > 0) {
      setSelectedAppointmentId(listQuery.data![0].appointment_id)
    }
  }, [listQuery.data, selectedAppointmentId])

  const filteredList = useMemo(() => {
    const rows = listQuery.data ?? []
    return rows.filter((row) => {
      const passFilter = activeFilter === "all" ? true : row.status === activeFilter
      const passKeyword =
        keyword.trim() === ""
          ? true
          : `${row.appointment_id} ${row.patient_id} ${row.reason || ""}`
              .toLowerCase()
              .includes(keyword.toLowerCase())
      return passFilter && passKeyword
    })
  }, [listQuery.data, activeFilter, keyword])

  const selected = useMemo(
    () => filteredList.find((row) => row.appointment_id === selectedAppointmentId) || (listQuery.data ?? []).find((row) => row.appointment_id === selectedAppointmentId),
    [filteredList, listQuery.data, selectedAppointmentId]
  )

  const stats = useMemo(() => {
    const rows = listQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((x) => x.status === "pending").length,
      confirmed: rows.filter((x) => x.status === "confirmed").length,
      completed: rows.filter((x) => x.status === "completed").length,
      urgent: rows.filter((x) => isUrgent(x.reason)).length,
      online: rows.filter((x) => x.mode === "online").length,
      offline: rows.filter((x) => x.mode === "offline").length,
    }
  }, [listQuery.data])

  const updateMutation = useMutation({
    mutationFn: () =>
      updateDoctorAppointmentStatusApi(selectedAppointmentId, {
        auth_user_id: authUserId,
        status,
      }),
    onSuccess: () => {
      toast.success("状态更新成功")
      qc.invalidateQueries({ queryKey: ["yisheng", "patient-requests", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const goToPatientInfo = () => {
    if (!selected) {
      toast.error("请先选择一条预约记录")
      return
    }
    setDoctorWorkflowContext({
      appointmentId: selected.appointment_id,
      patientId: selected.patient_id,
      consultationId: undefined,
    })
    navigate("/yisheng/patient-info")
  }

  const jumpToPatientDetail = () => {
    if (!selected) {
      toast.error("请先选择一条预约记录")
      return
    }
    setDoctorWorkflowContext({ patientId: selected.patient_id, appointmentId: selected.appointment_id })
    navigate("/yisheng/patient-detail")
  }

  const jumpToTimeline = () => {
    if (!selected) {
      toast.error("请先选择一条预约记录")
      return
    }
    setDoctorWorkflowContext({ patientId: selected.patient_id, appointmentId: selected.appointment_id })
    navigate("/yisheng/patient-timeline")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.22em] text-[#9a7b65]">DOCTOR TRIAGE</p>
            <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">患者在线申请</h2>
            <p className="mt-1 text-sm text-[#666]">步骤 1/6：先处理预约申请，再进入问诊单与诊疗流程。</p>
          </div>
          <div className="rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] px-4 py-2 text-sm font-semibold text-white">医生工作台</div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx === 0
                  ? "border-[#8b1a1a]/30 bg-[#fff1ec] text-[#8b1a1a]"
                  : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr]">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索预约号 / 患者ID / 主诉"
            className="h-10 rounded-lg border border-[#e8dcc2] bg-white px-3 text-sm outline-none focus:border-[#d4af37]"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/index")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            返回：医生首页
          </button>
          <button type="button" disabled={!selectedAppointmentId} onClick={goToPatientInfo} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white disabled:opacity-60">
            主流程下一步：进入问诊单
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <article className="rounded-xl border border-[#edd9cf] bg-white/95 p-4 shadow-sm"><p className="text-xs text-[#6b7280]">待处理</p><p className="mt-1 text-2xl font-black text-[#8b1a1a]">{stats.pending}</p></article>
        <article className="rounded-xl border border-[#edd9cf] bg-white/95 p-4 shadow-sm"><p className="text-xs text-[#6b7280]">已接诊</p><p className="mt-1 text-2xl font-black text-[#15803d]">{stats.confirmed}</p></article>
        <article className="rounded-xl border border-[#edd9cf] bg-white/95 p-4 shadow-sm"><p className="text-xs text-[#6b7280]">已完成</p><p className="mt-1 text-2xl font-black text-[#1d4ed8]">{stats.completed}</p></article>
        <article className="rounded-xl border border-[#edd9cf] bg-white/95 p-4 shadow-sm"><p className="text-xs text-[#6b7280]">疑似紧急</p><p className="mt-1 text-2xl font-black text-[#dc2626]">{stats.urgent}</p></article>
        <article className="rounded-xl border border-[#edd9cf] bg-white/95 p-4 shadow-sm"><p className="text-xs text-[#6b7280]">全部申请</p><p className="mt-1 text-2xl font-black text-[#2f241d]">{stats.total}</p></article>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">线上问诊申请</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{stats.online}</p>
          <p className="mt-1 text-xs text-[#475569]">优先核对视频设备与网络状态</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">线下面诊申请</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{stats.offline}</p>
          <p className="mt-1 text-xs text-[#7c2d12]">优先确认到诊时间与诊室安排</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">分诊提醒</p>
          <p className="mt-1 text-sm font-semibold text-[#881337]">紧急主诉建议 15 分钟内处理</p>
          <p className="mt-1 text-xs text-[#9f1239]">紧急数：{stats.urgent}，待处理：{stats.pending}</p>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-4 shadow-lg">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-lg px-4 py-2 text-sm transition ${activeFilter === filter ? "bg-gradient-to-r from-[#8b1a1a] to-[#d4af37] text-white" : "border border-[#ddd] bg-white text-[#555]"}`}
            >
              {filter === "all" ? "全部" : statusLabel(filter)}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">申请列表</h3>
          <div className="mt-4 space-y-3">
            {filteredList.map((a) => {
              const urgent = isUrgent(a.reason)
              return (
                <button
                  key={a.appointment_id}
                  type="button"
                  onClick={() => {
                    setSelectedAppointmentId(a.appointment_id)
                    setStatus(a.status === "cancelled" ? "confirmed" : a.status)
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition ${selectedAppointmentId === a.appointment_id ? "border-[#8b1a1a] bg-[#fff5ee] shadow" : "border-[#eaded3] bg-white hover:bg-[#fffaf7]"}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-bold text-[#2f241d]">预约号：{a.appointment_id}</p>
                        <span className={`rounded-full border px-2 py-1 text-xs ${statusClass(a.status)}`}>{statusLabel(a.status)}</span>
                        {urgent ? <span className="rounded-full bg-red-500 px-2 py-1 text-xs text-white">紧急</span> : null}
                      </div>
                      <p className="mt-1 text-xs text-[#6b7280]">患者ID：{a.patient_id} · {modeLabel(a.mode)}问诊 · 来源：{a.source || "-"}</p>
                      <p className="text-xs text-[#6b7280]">时间：{a.appointment_date} {a.appointment_time}</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg border-l-4 border-[#60a5fa] bg-[#eff6ff] p-3 text-sm text-[#1f2937]">
                    <p className="text-xs font-semibold text-[#1d4ed8]">主诉症状</p>
                    <p className="mt-1 line-clamp-3">{a.reason || "暂无主诉描述"}</p>
                  </div>
                </button>
              )
            })}
            {filteredList.length === 0 ? <p className="py-10 text-center text-sm text-[#888]">当前筛选下暂无申请记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">处理面板</h3>
          <div className="mt-3 space-y-2 rounded-xl border border-[#efe3cc] bg-[#fffbf4] p-4 text-sm text-[#5b4b3f]">
            <p>当前预约：{selected?.appointment_id || "未选择"}</p>
            <p>患者ID：{selected?.patient_id || "-"}</p>
            <p>就诊方式：{modeLabel(selected?.mode || "")}</p>
            <p>预约时间：{selected ? `${selected.appointment_date} ${selected.appointment_time}` : "-"}</p>
          </div>

          <div className="mt-4 space-y-3">
            <label className="text-sm font-medium text-[#444]">更新状态</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 w-full rounded-lg border border-[#e7d8c8] bg-white px-3 text-sm">
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>

            <div className="rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
              <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
              <button type="button" disabled={!selectedAppointmentId} onClick={goToPatientInfo} className="h-10 w-full rounded-lg bg-[#8b1a1a] px-3 text-sm font-semibold text-white disabled:opacity-60">
                进入问诊单（步骤 2/6）
              </button>
              <button type="button" disabled={!selectedAppointmentId || updateMutation.isPending} onClick={() => updateMutation.mutate()} className="mt-2 h-10 w-full rounded-lg border border-[#8b1a1a] bg-white px-3 text-sm font-medium text-[#8b1a1a] disabled:opacity-60">
                保存当前状态
              </button>
            </div>

            <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-3">
              <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-[#6b7280]">辅助查看</p>
              <button type="button" disabled={!selectedAppointmentId} onClick={jumpToPatientDetail} className="h-10 w-full rounded-lg bg-[#15803d] px-3 text-sm font-medium text-white disabled:opacity-60">
                查看患者档案
              </button>
              <button type="button" disabled={!selectedAppointmentId} onClick={jumpToTimeline} className="mt-2 h-10 w-full rounded-lg bg-[#475569] px-3 text-sm font-medium text-white disabled:opacity-60">
                查看患者时间轴
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
import { useLocation } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelPatientAppointmentApi,
  createPatientAppointmentApi,
  listDoctorsApi,
  listPatientAppointmentsApi,
  type AppointmentItem,
  type DoctorItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const filterOptions = [
  { key: "all", label: "全部" },
  { key: "pending", label: "待就诊" },
  { key: "confirmed", label: "已确认" },
  { key: "completed", label: "已完成" },
  { key: "cancelled", label: "已取消" },
] as const

type FilterKey = (typeof filterOptions)[number]["key"]

function statusLabel(status: string) {
  switch (status) {
    case "pending":
      return "待确认"
    case "confirmed":
      return "已确认"
    case "completed":
      return "已完成"
    case "cancelled":
      return "已取消"
    default:
      return status
  }
}

function statusClass(status: string) {
  switch (status) {
    case "pending":
      return "bg-[#fff6e7] text-[#b26e0e]"
    case "confirmed":
      return "bg-[#edf4ff] text-[#2c62be]"
    case "completed":
      return "bg-[#ebf8ef] text-[#2a8a4a]"
    case "cancelled":
      return "bg-[#f1f1f1] text-[#6d6d6d]"
    default:
      return "bg-[#f1f1f1] text-[#6d6d6d]"
  }
}

function formatDate(date: string, time: string) {
  return `${date} ${time}`
}

export default function PatientAppointmentsPage() {
  const location = useLocation()
  const isCheckinVariant = location.pathname.includes("my-checkin-status")
  const isMyAppointmentsVariant = location.pathname.includes("my-appointments")

  const [authUserId] = useState(getAuthUserId())
  const [selectedDoctorId, setSelectedDoctorId] = useState("")
  const [mode, setMode] = useState("offline")
  const [appointmentDate, setAppointmentDate] = useState("2026-04-08")
  const [appointmentTime, setAppointmentTime] = useState("09:00")
  const [reason, setReason] = useState("")
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all")

  const qc = useQueryClient()

  const doctorsQuery = useQuery({
    queryKey: ["patient-page", "doctors"],
    queryFn: () => listDoctorsApi(),
  })

  const appointmentsQuery = useQuery({
    queryKey: ["patient-page", "appointments", authUserId],
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedDoctorId.trim()) throw new Error("请先选择医生")
      if (!authUserId.trim()) throw new Error("请先填写 auth_user_id")
      return createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: selectedDoctorId,
        mode,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: reason || undefined,
      })
    },
    onSuccess: () => {
      toast.success("预约已创建")
      qc.invalidateQueries({ queryKey: ["patient-page", "appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const cancelMutation = useMutation({
    mutationFn: (appointmentId: string) =>
      cancelPatientAppointmentApi(appointmentId, { auth_user_id: authUserId }),
    onSuccess: () => {
      toast.success("预约已取消")
      qc.invalidateQueries({ queryKey: ["patient-page", "appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const selectedDoctor = useMemo(
    () => (doctorsQuery.data ?? []).find((d) => d.doctor_id === selectedDoctorId),
    [doctorsQuery.data, selectedDoctorId]
  )

  const stats = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((item) => item.status === "pending" || item.status === "confirmed").length,
      completed: rows.filter((item) => item.status === "completed").length,
      cancelled: rows.filter((item) => item.status === "cancelled").length,
    }
  }, [appointmentsQuery.data])

  const filteredAppointments = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    if (activeFilter === "all") return rows
    if (activeFilter === "pending") {
      return rows.filter((item) => item.status === "pending" || item.status === "confirmed")
    }
    return rows.filter((item) => item.status === activeFilter)
  }, [activeFilter, appointmentsQuery.data])

  const checkinSummary = useMemo(() => {
    const waiting = (appointmentsQuery.data ?? []).filter(
      (item) => item.status === "pending" || item.status === "confirmed"
    )
    const sorted = [...waiting].sort((a, b) => {
      const aKey = `${a.appointment_date} ${a.appointment_time}`
      const bKey = `${b.appointment_date} ${b.appointment_time}`
      return aKey.localeCompare(bKey)
    })
    const current = sorted[0]
    const position = current ? 1 : 0
    return {
      current,
      position,
      waitingBefore: Math.max(position - 1, 0),
      waitingTotal: sorted.length,
    }
  }, [appointmentsQuery.data])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-1">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-5 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-xl font-semibold text-[#6e1717]">{isCheckinVariant ? "签到状态" : isMyAppointmentsVariant ? "预约管理" : "我的预约"}</h2>
        <p className="mt-1 text-sm text-[#6f6654]">
          {isCheckinVariant
            ? "查看当前排队与签到状态，确认下一步就诊安排。"
            : isMyAppointmentsVariant
              ? "患者端预约管理页：统计、筛选、创建与取消预约。"
              : "对照原型支持预约统计、状态筛选、取消预约与新建预约。"}
        </p>
        {isMyAppointmentsVariant ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => window.location.assign('/huanzhe/my-checkin-status')} className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">查看签到状态</button>
            <button type="button" onClick={() => window.location.assign('/huanzhe/my-consultation-status')} className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">查看问诊进度</button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#56482e]">auth_user_id</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
      </section>

      {isCheckinVariant ? (
        <section className="rounded-2xl border border-[#d8e6ff] bg-white px-6 py-6 shadow-[0_12px_28px_rgba(28,73,145,0.12)]">
          <h3 className="text-lg font-semibold text-[#204577]">排队情况</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-[#edf4ff] p-4">
              <p className="text-xs text-[#5e7498]">当前排队位次</p>
              <p className="mt-2 text-3xl font-bold text-[#2a62be]">
                {checkinSummary.position > 0 ? `第 ${checkinSummary.position} 位` : "暂无"}
              </p>
            </div>
            <div className="rounded-xl bg-[#fff7e8] p-4">
              <p className="text-xs text-[#8f6f2f]">前方等待人数</p>
              <p className="mt-2 text-3xl font-bold text-[#d18e1f]">{checkinSummary.waitingBefore}</p>
            </div>
            <div className="rounded-xl bg-[#eef9f1] p-4">
              <p className="text-xs text-[#4e7a59]">今日待就诊总数</p>
              <p className="mt-2 text-3xl font-bold text-[#2d8a4c]">{checkinSummary.waitingTotal}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-[#5f6b7c]">
            {checkinSummary.current
              ? `下一次就诊时间：${formatDate(checkinSummary.current.appointment_date, checkinSummary.current.appointment_time)}`
              : "当前没有待就诊预约。"}
          </p>
        </section>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
              <p className="text-sm text-[#666]">全部预约</p>
              <p className="mt-2 text-3xl font-bold text-[#2f2f2f]">{stats.total}</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
              <p className="text-sm text-[#666]">待就诊</p>
              <p className="mt-2 text-3xl font-bold text-[#d18618]">{stats.pending}</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
              <p className="text-sm text-[#666]">已完成</p>
              <p className="mt-2 text-3xl font-bold text-[#2d8a4c]">{stats.completed}</p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
              <p className="text-sm text-[#666]">已取消</p>
              <p className="mt-2 text-3xl font-bold text-[#6f6f6f]">{stats.cancelled}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-5 py-4 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((item) => {
                const active = activeFilter === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveFilter(item.key)}
                    className={`h-9 rounded-lg px-4 text-sm font-medium transition ${
                      active
                        ? "bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] text-white"
                        : "bg-[#f0f0f0] text-[#555] hover:bg-[#e7e7e7]"
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
            <h3 className="text-lg font-semibold text-[#6e1717]">新建预约</h3>
            <p className="mt-1 text-sm text-[#6f6654]">当前医生：{selectedDoctor?.display_name || "未选择"}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {(doctorsQuery.data ?? []).map((doctor: DoctorItem) => {
                const active = selectedDoctorId === doctor.doctor_id
                return (
                  <button
                    key={doctor.doctor_id}
                    type="button"
                    onClick={() => setSelectedDoctorId(doctor.doctor_id)}
                    className={`rounded-xl border px-4 py-4 text-left transition ${
                      active
                        ? "border-[#d4af37] bg-[#fff8e9]"
                        : "border-[#eee1c6] bg-white hover:border-[#d4af37]"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#3b3121]">{doctor.display_name}</p>
                    <p className="mt-1 text-xs text-[#7a6e57]">{doctor.specialty || "中医全科"}</p>
                  </button>
                )
              })}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <input
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                placeholder="online/offline"
                className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
              />
              <input
                value={appointmentDate}
                onChange={(event) => setAppointmentDate(event.target.value)}
                placeholder="YYYY-MM-DD"
                className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
              />
              <input
                value={appointmentTime}
                onChange={(event) => setAppointmentTime(event.target.value)}
                placeholder="HH:mm"
                className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
              />
              <input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="就诊原因"
                className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
              />
            </div>
            <button
              type="button"
              onClick={() => createMutation.mutate()}
              disabled={!selectedDoctorId.trim() || createMutation.isPending}
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] px-6 text-sm font-semibold text-white hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMutation.isPending ? "提交中..." : "提交预约"}
            </button>
          </section>
        </>
      )}

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">预约记录</h3>
        <div className="mt-4 space-y-3">
          {(isCheckinVariant ? appointmentsQuery.data ?? [] : filteredAppointments).map(
            (appointment: AppointmentItem) => {
              const canCancel = appointment.status === "pending" || appointment.status === "confirmed"
              return (
                <article
                  key={appointment.appointment_id}
                  className="rounded-xl border border-[#eee2cb] bg-white px-5 py-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-1">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(appointment.status)}`}
                      >
                        {statusLabel(appointment.status)}
                      </span>
                      <p className="text-sm font-semibold text-[#2f2f2f]">预约号：{appointment.appointment_id}</p>
                      <p className="text-sm text-[#6a604d]">
                        就诊时间：{formatDate(appointment.appointment_date, appointment.appointment_time)}
                      </p>
                      <p className="text-sm text-[#6a604d]">方式：{appointment.mode === "online" ? "线上问诊" : "线下面诊"}</p>
                      <p className="text-sm text-[#6a604d]">原因：{appointment.reason || "未填写"}</p>
                    </div>

                    {!isCheckinVariant && canCancel ? (
                      <button
                        type="button"
                        onClick={() => cancelMutation.mutate(appointment.appointment_id)}
                        disabled={cancelMutation.isPending}
                        className="inline-flex h-9 items-center rounded-lg bg-[#f25f5f] px-4 text-sm font-medium text-white hover:bg-[#e45555] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        取消预约
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            }
          )}
          {(isCheckinVariant ? (appointmentsQuery.data ?? []).length === 0 : filteredAppointments.length === 0) ? (
            <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
              当前没有可展示的预约记录。
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}


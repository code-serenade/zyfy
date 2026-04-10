import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelPatientAppointmentApi,
  createPatientAppointmentApi,
  listDoctorsApi,
  listPatientAppointmentsApi,
  type AppointmentItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const filters = [
  { key: "all", label: "全部预约" },
  { key: "pending", label: "待就诊" },
  { key: "confirmed", label: "已确认" },
  { key: "completed", label: "已完成" },
  { key: "cancelled", label: "已取消" },
] as const

type FilterKey = (typeof filters)[number]["key"]

function statusLabel(status: string) {
  if (status === "pending") return "待确认"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status
}

export default function HuanzheMyAppointmentsPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [doctorId, setDoctorId] = useState("")
  const [mode, setMode] = useState<"online" | "offline">("offline")
  const [appointmentDate, setAppointmentDate] = useState("2026-04-09")
  const [appointmentTime, setAppointmentTime] = useState("09:30")
  const [reason, setReason] = useState("")
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all")

  const qc = useQueryClient()

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "my-appointments", "doctors"],
    queryFn: () => listDoctorsApi({ status: "active" }),
  })

  const appointmentsQuery = useQuery({
    queryKey: ["huanzhe", "my-appointments", "records", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!doctorId.trim()) throw new Error("请先选择医生")
      return createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: doctorId,
        mode,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: reason || undefined,
      })
    },
    onSuccess: () => {
      toast.success("预约已创建")
      qc.invalidateQueries({ queryKey: ["huanzhe", "my-appointments", "records", authUserId] })
    },
    onError: (error) => showGlobalError(error),
  })

  const cancelMutation = useMutation({
    mutationFn: (appointmentId: string) =>
      cancelPatientAppointmentApi(appointmentId, { auth_user_id: authUserId }),
    onSuccess: () => {
      toast.success("预约已取消")
      qc.invalidateQueries({ queryKey: ["huanzhe", "my-appointments", "records", authUserId] })
    },
    onError: (error) => showGlobalError(error),
  })

  const stats = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((row) => row.status === "pending" || row.status === "confirmed").length,
      completed: rows.filter((row) => row.status === "completed").length,
      cancelled: rows.filter((row) => row.status === "cancelled").length,
    }
  }, [appointmentsQuery.data])

  const filteredAppointments = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    if (activeFilter === "all") return rows
    return rows.filter((row) => row.status === activeFilter)
  }, [activeFilter, appointmentsQuery.data])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">MY APPOINTMENTS</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">我的预约</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">
          对照患者原型入口：支持预约创建、状态筛选、取消和后续流程跳转。
        </p>
        <p className="mt-4 flex h-10 items-center rounded-lg border border-white/20 bg-white/10 px-3 text-xs text-white">
          当前账号：{authUserId}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/huanzhe/registration")}
            className="h-9 rounded-lg border border-white/40 bg-white/10 px-4 text-xs font-medium text-white"
          >
            去挂号登记
          </button>
          <button
            type="button"
            onClick={() => navigate("/huanzhe/my-checkin-status")}
            className="h-9 rounded-lg border border-white/40 bg-white/10 px-4 text-xs font-medium text-white"
          >
            查看签到状态
          </button>
          <button
            type="button"
            onClick={() => navigate("/huanzhe/patient-chat")}
            className="h-9 rounded-lg bg-white px-4 text-xs font-medium text-[#8b1a1a]"
          >
            进入医患沟通
          </button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <p className="text-xs text-[#8a7468]">全部预约</p>
          <p className="mt-2 text-3xl font-semibold text-[#2f241d]">{stats.total}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <p className="text-xs text-[#8a7468]">待就诊</p>
          <p className="mt-2 text-3xl font-semibold text-[#b8741a]">{stats.pending}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <p className="text-xs text-[#8a7468]">已完成</p>
          <p className="mt-2 text-3xl font-semibold text-[#2d8a4c]">{stats.completed}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <p className="text-xs text-[#8a7468]">已取消</p>
          <p className="mt-2 text-3xl font-semibold text-[#7a7a7a]">{stats.cancelled}</p>
        </article>
      </section>

      <section className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-[#2f241d]">快速新建预约</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <select
            value={doctorId}
            onChange={(event) => setDoctorId(event.target.value)}
            className="h-10 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
          >
            <option value="">请选择医生</option>
            {(doctorsQuery.data ?? []).map((doctor) => (
              <option key={doctor.doctor_id} value={doctor.doctor_id}>
                {doctor.display_name}
              </option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(event) => setMode(event.target.value as "online" | "offline")}
            className="h-10 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
          >
            <option value="offline">线下面诊</option>
            <option value="online">线上问诊</option>
          </select>
          <input
            type="date"
            value={appointmentDate}
            onChange={(event) => setAppointmentDate(event.target.value)}
            className="h-10 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
          />
          <input
            type="time"
            value={appointmentTime}
            onChange={(event) => setAppointmentTime(event.target.value)}
            className="h-10 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
          />
          <input
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="主诉（可选）"
            className="h-10 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
          />
        </div>
        <button
          type="button"
          onClick={() => createMutation.mutate()}
          disabled={!doctorId.trim() || createMutation.isPending}
          className="mt-4 h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createMutation.isPending ? "提交中..." : "提交预约"}
        </button>
      </section>

      <section className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = activeFilter === filter.key
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                className={`h-9 rounded-lg px-4 text-sm ${
                  active ? "bg-[#8b1a1a] text-white" : "bg-[#f7f2ed] text-[#6b5a4f] hover:bg-[#f1e6db]"
                }`}
              >
                {filter.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-[#2f241d]">预约记录</h3>
        <div className="mt-4 space-y-3">
          {filteredAppointments.map((appointment: AppointmentItem) => {
            const canCancel = appointment.status === "pending" || appointment.status === "confirmed"
            return (
              <article key={appointment.appointment_id} className="rounded-lg border border-[#eaded3] bg-[#fffdfb] p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1 text-sm text-[#5f5147]">
                    <p className="font-semibold text-[#342a23]">预约号：{appointment.appointment_id}</p>
                    <p>
                      就诊时间：{appointment.appointment_date} {appointment.appointment_time}
                    </p>
                    <p>方式：{appointment.mode === "online" ? "线上问诊" : "线下面诊"}</p>
                    <p>状态：{statusLabel(appointment.status)}</p>
                    <p>主诉：{appointment.reason || "未填写"}</p>
                  </div>

                  {canCancel ? (
                    <button
                      type="button"
                      onClick={() => cancelMutation.mutate(appointment.appointment_id)}
                      disabled={cancelMutation.isPending}
                      className="h-9 rounded-lg bg-[#f25f5f] px-4 text-sm font-medium text-white disabled:opacity-60"
                    >
                      取消预约
                    </button>
                  ) : null}
                </div>
              </article>
            )
          })}
          {filteredAppointments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#eaded3] bg-[#fffaf6] p-8 text-center text-sm text-[#8a7468]">
              当前筛选条件下暂无预约记录。
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}

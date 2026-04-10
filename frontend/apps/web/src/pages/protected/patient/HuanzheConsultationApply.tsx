import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createPatientAppointmentApi, listDoctorsApi, listPatientAppointmentsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getPatientWorkflowContext, setPatientWorkflowContext } from "@/utils/patientWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

type IntakeDraft = {
  name: string
  gender: "" | "male" | "female"
  age: string
  phone: string
  address: string
  mainProblem: string
}

const FLOW_STEPS = ["填写申请", "医患沟通", "处方确认", "配送追踪", "服务反馈"] as const
const DRAFT_KEY = "zyfy:huanzhe:consultation-apply:draft:v1"

function statusLabel(status: string) {
  if (status === "pending") return "待确认"
  if (status === "confirmed") return "已确认"
  if (status === "completed") return "已完成"
  if (status === "cancelled") return "已取消"
  return status
}

function defaultDate() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
}

export default function HuanzheConsultationApplyPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [doctorId, setDoctorId] = useState("")
  const [mode, setMode] = useState<"online" | "offline">("online")
  const [appointmentDate, setAppointmentDate] = useState(defaultDate())
  const [appointmentTime, setAppointmentTime] = useState("10:00")
  const [selectedAppointmentId, setSelectedAppointmentId] = useState("")
  const [draft, setDraft] = useState<IntakeDraft>({
    name: "",
    gender: "",
    age: "",
    phone: "",
    address: "",
    mainProblem: "",
  })

  useEffect(() => {
    const cached = localStorage.getItem(DRAFT_KEY)
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as IntakeDraft
        setDraft((prev) => ({ ...prev, ...parsed }))
      } catch {
        localStorage.removeItem(DRAFT_KEY)
      }
    }
    const ctx = getPatientWorkflowContext()
    if (ctx.doctorId) setDoctorId(ctx.doctorId)
    if (ctx.appointmentId) setSelectedAppointmentId(ctx.appointmentId)
  }, [])

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "doctors"],
    queryFn: () => listDoctorsApi(),
  })

  const appointmentsQuery = useQuery({
    queryKey: ["huanzhe", "appointments", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedAppointmentId) return
    const rows = appointmentsQuery.data ?? []
    if (rows.length === 0) return
    const first = rows[0]
    setSelectedAppointmentId(first.appointment_id)
    if (!doctorId) setDoctorId(first.doctor_id)
  }, [appointmentsQuery.data, selectedAppointmentId, doctorId])

  const selectedDoctor = useMemo(
    () => (doctorsQuery.data ?? []).find((row) => row.doctor_id === doctorId),
    [doctorsQuery.data, doctorId]
  )

  const stats = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    const required = [draft.name, draft.gender, draft.age, draft.phone, draft.mainProblem]
    const ready = required.filter((item) => String(item).trim().length > 0).length
    return {
      total: rows.length,
      pending: rows.filter((r) => r.status === "pending").length,
      confirmed: rows.filter((r) => r.status === "confirmed").length,
      completion: Math.round((ready / required.length) * 100),
    }
  }, [appointmentsQuery.data, draft])

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!doctorId.trim()) throw new Error("请先选择医生")
      if (!draft.name.trim() || !draft.phone.trim() || !draft.mainProblem.trim()) {
        throw new Error("请先完善姓名、联系电话和主要问题")
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      return createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: doctorId,
        mode,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: `${draft.mainProblem}\n患者:${draft.name} ${draft.gender || ""} ${draft.age ? `${draft.age}岁` : ""}`.trim(),
      })
    },
    onSuccess: (data) => {
      setSelectedAppointmentId(data.appointment_id)
      setPatientWorkflowContext({
        doctorId: data.doctor_id,
        appointmentId: data.appointment_id,
      })
      toast.success("问诊申请已提交")
      qc.invalidateQueries({ queryKey: ["huanzhe", "appointments", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_45%,#f9efe3_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#e7d8c8] bg-white/95 p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/huanzhe/doctors-list")}
              className="h-9 rounded-lg border border-[#e4d5c8] bg-white px-3 text-sm text-[#4b5563]"
            >
              返回医生列表
            </button>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">线上问诊申请</h2>
          </div>
          <p className="rounded-full bg-[#fff7ed] px-3 py-1 text-xs text-[#9a3412]">步骤 1/5：填写申请信息</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx === 0 ? "border-[#d4af37] bg-[#fff5da] text-[#8b1a1a]" : "border-[#e8ded5] bg-white text-[#8b7a6b]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#eadfd4] bg-white p-5 shadow-sm">
        <p className="text-sm text-[#6b5b4f]">您选择的医生</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4af37,#b45309)] text-xl font-bold text-white">
            {(selectedDoctor?.display_name || "医").slice(0, 1)}
          </div>
          <div>
            <p className="text-lg font-semibold text-[#1f2937]">{selectedDoctor?.display_name || "请先选择医生"}</p>
            <p className="text-sm text-[#6b7280]">
              {selectedDoctor?.specialty ? `擅长：${selectedDoctor.specialty}` : "可先选择医生后提交申请"}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">历史问诊单</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{stats.total}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">待确认</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{stats.pending}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">已确认</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{stats.confirmed}</p>
        </article>
        <article className="rounded-xl border border-[#fef3c7] bg-[#fffbeb] p-4">
          <p className="text-xs text-[#92400e]">表单完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#b45309]">{stats.completion}%</p>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-[#e8dacd] bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-[#1f2937]">填写基本信息</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="space-y-1 text-sm text-[#4b5563]">
              <span>接诊医生</span>
              <select
                value={doctorId}
                onChange={(e) => {
                  setDoctorId(e.target.value)
                  setPatientWorkflowContext({ doctorId: e.target.value })
                }}
                className="h-10 w-full rounded-lg border border-[#d6d3d1] px-3"
              >
                <option value="">请选择医生</option>
                {(doctorsQuery.data ?? []).map((row) => (
                  <option key={row.doctor_id} value={row.doctor_id}>
                    {row.display_name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm text-[#4b5563]">
              <span>问诊方式</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as "online" | "offline")}
                className="h-10 w-full rounded-lg border border-[#d6d3d1] px-3"
              >
                <option value="online">线上问诊</option>
                <option value="offline">线下面诊</option>
              </select>
            </label>
            <input
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="姓名 *"
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            />
            <select
              value={draft.gender}
              onChange={(e) => setDraft((prev) => ({ ...prev, gender: e.target.value as IntakeDraft["gender"] }))}
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            >
              <option value="">性别</option>
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
            <input
              value={draft.age}
              onChange={(e) => setDraft((prev) => ({ ...prev, age: e.target.value }))}
              placeholder="年龄"
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            />
            <input
              value={draft.phone}
              onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="联系电话 *"
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            />
            <input
              value={draft.address}
              onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="地址（省/市/县/村委）"
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm md:col-span-2"
            />
            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            />
            <input
              type="time"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="h-10 rounded-lg border border-[#d6d3d1] px-3 text-sm"
            />
          </div>

          <div className="mt-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4">
            <p className="mb-2 text-sm font-semibold text-[#991b1b]">主要想解决的问题 *</p>
            <textarea
              value={draft.mainProblem}
              onChange={(e) => setDraft((prev) => ({ ...prev, mainProblem: e.target.value }))}
              rows={3}
              placeholder="请详细描述您最希望解决的主要健康问题"
              className="w-full rounded-lg border border-[#fca5a5] bg-white p-3 text-sm"
            />
          </div>

          <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
            <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先提交问诊申请，再进入医患沟通。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
                  toast.success("草稿已保存")
                }}
                className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]"
              >
                保存草稿
              </button>
              <button
                type="button"
                onClick={() => createMutation.mutate()}
                disabled={!doctorId.trim() || createMutation.isPending}
                className="h-10 rounded-lg bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                提交问诊申请
              </button>
              <button
                type="button"
                onClick={() => navigate("/huanzhe/patient-chat")}
                disabled={!selectedAppointmentId}
                className="ml-auto h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                主流程下一步：医患沟通
              </button>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#e8dacd] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">我的问诊记录</h3>
          <p className="mt-1 text-xs text-[#8b7a6b]">提交后医生通常 10 分钟内响应，请保持手机畅通。</p>
          <div className="mt-4 space-y-2">
            {(appointmentsQuery.data ?? []).map((row) => (
              <button
                key={row.appointment_id}
                type="button"
                onClick={() => {
                  setSelectedAppointmentId(row.appointment_id)
                  setDoctorId(row.doctor_id)
                  setPatientWorkflowContext({ appointmentId: row.appointment_id, doctorId: row.doctor_id })
                }}
                className={`w-full rounded-lg border px-3 py-3 text-left text-sm ${
                  selectedAppointmentId === row.appointment_id
                    ? "border-[#8b1a1a] bg-[#fff5ee]"
                    : "border-[#e5e7eb] bg-white hover:bg-[#f9fafb]"
                }`}
              >
                <p className="font-medium text-[#1f2937]">{row.appointment_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">
                  {row.appointment_date} {row.appointment_time} · {statusLabel(row.status)}
                </p>
              </button>
            ))}
            {appointmentsQuery.data?.length === 0 ? <p className="text-sm text-[#8b7a6b]">暂无问诊记录</p> : null}
          </div>
        </article>
      </section>
    </div>
  )
}

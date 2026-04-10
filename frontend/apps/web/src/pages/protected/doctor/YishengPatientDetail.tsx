import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listChatMessagesApi,
  listCourseConsultationsApi,
  listDoctorAppointmentsApi,
  listDoctorCoursesApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

function toTimeNumber(input?: string | null) {
  if (!input) return 0
  const parsed = Date.parse(input)
  return Number.isNaN(parsed) ? 0 : parsed
}

function statusBadge(status: string) {
  switch (status) {
    case "ongoing":
      return "bg-[#fff5e6] text-[#b77617]"
    case "healed":
      return "bg-[#ebf8ef] text-[#2e8a4c]"
    case "paused":
      return "bg-[#f1f1f1] text-[#666]"
    default:
      return "bg-[#f1f1f1] text-[#666]"
  }
}

export default function YishengPatientDetailPage() {
  const [authUserId] = useState(getAuthUserId())
  const [patientId, setPatientId] = useState("")
  const [selectedCourseId, setSelectedCourseId] = useState("")

  const appointmentsQuery = useQuery({
    queryKey: ["yisheng", "patient-detail-v3", "appointments", authUserId],
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "patient-detail-v3", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "patient-detail-v3", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId.trim()),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const conversationsQuery = useQuery({
    queryKey: ["yisheng", "patient-detail-v3", "conversations", authUserId],
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  const selectedConversationId = useMemo(() => {
    const rows = conversationsQuery.data ?? []
    return rows.find((row) => row.course_id === selectedCourseId)?.conversation_id ?? ""
  }, [conversationsQuery.data, selectedCourseId])

  const messagesQuery = useQuery({
    queryKey: ["yisheng", "patient-detail-v3", "messages", authUserId, selectedConversationId],
    enabled: Boolean(selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const patientAppointments = useMemo(
    () => (appointmentsQuery.data ?? []).filter((item) => item.patient_id === patientId),
    [appointmentsQuery.data, patientId]
  )

  const patientCourses = useMemo(
    () => (coursesQuery.data ?? []).filter((item) => item.patient_id === patientId),
    [coursesQuery.data, patientId]
  )

  const currentCourse = useMemo(
    () => patientCourses.find((row) => row.course_id === selectedCourseId),
    [patientCourses, selectedCourseId]
  )

  const timeline = useMemo(() => {
    const consultationItems = (consultationsQuery.data ?? []).map((item) => ({
      id: item.consultation_id,
      type: "诊疗",
      time: item.consultation_time || item.created_at,
      text: item.tcm_diagnosis || item.chief_complaint || "无详细描述",
      extra: item.method || item.treatment_principle || "",
    }))

    const chatItems = (messagesQuery.data ?? []).map((item) => ({
      id: item.message_id,
      type: item.sender_role === "doctor" ? "医生沟通" : "患者沟通",
      time: item.sent_at,
      text: item.content || "",
      extra: "",
    }))

    return [...consultationItems, ...chatItems].sort((a, b) => toTimeNumber(b.time) - toTimeNumber(a.time))
  }, [consultationsQuery.data, messagesQuery.data])

  const summary = useMemo(() => {
    const rows = consultationsQuery.data ?? []
    const first = rows[0]
    const latest = rows[rows.length - 1]
    return {
      count: rows.length,
      firstDiagnosis: first?.tcm_diagnosis || "-",
      latestDiagnosis: latest?.tcm_diagnosis || "-",
      latestMethod: latest?.method || "-",
    }
  }, [consultationsQuery.data])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_55%,#f7efe0_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">患者档案</h2>
        <p className="mt-1 text-sm text-[#6c6455]">完整查看患者病史摘要、诊断演变、疗效评估与沟通轨迹。</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <input
            value={patientId}
            onChange={(e) => {
              setPatientId(e.target.value)
              setSelectedCourseId("")
            }}
            placeholder="患者编号"
            className="h-10 rounded-lg border border-[#e2d3b4] px-3 text-sm"
          />
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="h-10 rounded-lg border border-[#e2d3b4] px-3 text-sm"
            disabled={!patientId.trim()}
          >
            <option value="">请选择病程</option>
            {patientCourses.map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.disease_name}`}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
          <p className="text-xs text-[#787878]">患者 ID</p>
          <p className="mt-2 text-2xl font-bold text-[#2f2f2f]">{patientId || "-"}</p>
        </article>
        <article className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
          <p className="text-xs text-[#787878]">预约次数</p>
          <p className="mt-2 text-2xl font-bold text-[#2f2f2f]">{patientAppointments.length}</p>
        </article>
        <article className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
          <p className="text-xs text-[#787878]">病程数</p>
          <p className="mt-2 text-2xl font-bold text-[#2f2f2f]">{patientCourses.length}</p>
        </article>
        <article className="rounded-xl bg-white p-5 shadow-[0_8px_18px_rgba(0,0,0,0.08)]">
          <p className="text-xs text-[#787878]">诊疗次数</p>
          <p className="mt-2 text-2xl font-bold text-[#2f2f2f]">{summary.count}</p>
        </article>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#8b1a1a]">病史摘要</h3>
          {currentCourse ? (
            <div className="mt-3 space-y-2 text-sm text-[#605a4d]">
              <p>病程号：{currentCourse.course_id}</p>
              <p>病种：{currentCourse.disease_name}</p>
              <p>模式：{currentCourse.mode}</p>
              <p>
                状态：
                <span className={`ml-2 rounded-full px-2 py-1 text-xs ${statusBadge(currentCourse.status)}`}>
                  {currentCourse.status}
                </span>
              </p>
              <p>首诊日期：{currentCourse.start_date}</p>
              <p>结束日期：{currentCourse.end_date || "进行中"}</p>
              <div className="rounded-lg bg-[#fff8eb] p-3 text-xs leading-6 text-[#6f634d]">
                初始症状：{currentCourse.initial_symptoms || "未记录"}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#8a7c63]">请选择病程查看病史摘要。</p>
          )}
        </article>

        <article className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#8b1a1a]">诊断与治疗总结</h3>
          <div className="mt-3 space-y-3 text-sm text-[#605a4d]">
            <div className="rounded-lg border border-[#eee2cb] bg-[#fdfbf7] p-3">
              <p className="text-xs text-[#7c7466]">初次诊断</p>
              <p className="mt-1">{summary.firstDiagnosis}</p>
            </div>
            <div className="rounded-lg border border-[#eee2cb] bg-[#fdfbf7] p-3">
              <p className="text-xs text-[#7c7466]">最新诊断</p>
              <p className="mt-1">{summary.latestDiagnosis}</p>
            </div>
            <div className="rounded-lg border border-[#eee2cb] bg-[#fdfbf7] p-3">
              <p className="text-xs text-[#7c7466]">当前治法</p>
              <p className="mt-1">{summary.latestMethod}</p>
            </div>
            <div className="flex gap-2">
              <Link to="/yisheng/diagnosis" className="inline-flex h-9 items-center rounded-lg bg-[#8b1a1a] px-4 text-sm text-white">
                前往综合诊断
              </Link>
              <Link to="/yisheng/prescription" className="inline-flex h-9 items-center rounded-lg bg-[#2563eb] px-4 text-sm text-white">
                前往处方页
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#8b1a1a]">疗效评估与完整就诊历史</h3>
        <div className="mt-4 space-y-3 text-sm text-[#4b5563]">
          {timeline.map((item) => (
            <article key={item.id} className="rounded-lg border-l-4 border-[#d4af37] bg-[#fffaf0] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-[#1f2937]">{item.type}</p>
                <span className="text-xs text-[#6b7280]">{item.time}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words">{item.text || "-"}</p>
              {item.extra ? <p className="mt-1 text-xs text-[#8b7352]">治法/备注：{item.extra}</p> : null}
            </article>
          ))}
          {!selectedCourseId ? <p className="text-[#8a7c63]">请选择病程查看历史。</p> : null}
          {selectedCourseId && timeline.length === 0 ? <p className="text-[#8a7c63]">该病程暂无历史记录。</p> : null}
        </div>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listChatMessagesApi,
  listCourseConsultationsApi,
  listCourseReportsApi,
  listDoctorCoursesApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

type RecordEventType = "consultation" | "communication" | "report"

type RecordEvent = {
  id: string
  type: RecordEventType
  time: string
  title: string
  summary: string
  detail: string
}

function toTimeNumber(input: string) {
  const parsed = Date.parse(input)
  return Number.isNaN(parsed) ? 0 : parsed
}

function formatCourseStatus(status?: string) {
  if (!status) return "进行中"
  if (status === "active") return "进行中"
  if (status === "completed" || status === "closed") return "病程已完结"
  return status
}

export default function YishengMedicalRecordPage() {
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "medical-record-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "medical-record-v2", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["yisheng", "medical-record-v2", "reports", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseReportsApi(courseId, { auth_user_id: authUserId }),
  })

  const conversationsQuery = useQuery({
    queryKey: ["yisheng", "medical-record-v2", "conversations", authUserId],
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  const selectedConversationId = useMemo(() => {
    const rows = conversationsQuery.data ?? []
    return rows.find((row) => row.course_id === courseId)?.conversation_id ?? ""
  }, [conversationsQuery.data, courseId])

  const messagesQuery = useQuery({
    queryKey: ["yisheng", "medical-record-v2", "messages", authUserId, selectedConversationId],
    enabled: Boolean(selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((item) => item.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const events = useMemo<RecordEvent[]>(() => {
    const consultationEvents: RecordEvent[] = (consultationsQuery.data ?? []).map((item, idx) => ({
      id: item.consultation_id,
      type: "consultation",
      time: item.consultation_time || item.created_at,
      title: item.consultation_type === "initial" ? "首诊记录" : `第 ${idx} 次复诊`,
      summary: item.tcm_diagnosis || item.syndrome || "辨证信息",
      detail: [
        item.chief_complaint ? `主诉：${item.chief_complaint}` : "",
        item.present_illness ? `现病史：${item.present_illness}` : "",
        item.method ? `治法：${item.method}` : "",
        item.treatment_principle ? `治疗原则：${item.treatment_principle}` : "",
        item.doctor_notes ? `医师备注：${item.doctor_notes}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    }))

    const messageEvents: RecordEvent[] = (messagesQuery.data ?? []).map((item) => ({
      id: item.message_id,
      type: "communication",
      time: item.sent_at,
      title: item.sender_role === "doctor" ? "医生沟通" : "患者反馈",
      summary: item.sender_role === "doctor" ? "医师沟通消息" : "患者沟通消息",
      detail: item.content || "(无文本内容)",
    }))

    const reportEvents: RecordEvent[] = (reportsQuery.data ?? []).map((item) => ({
      id: item.report_id,
      type: "report",
      time: item.report_time || item.created_at,
      title: item.title || item.report_type,
      summary: `报告类型：${item.report_type}`,
      detail: item.attachment_url ? `附件：${item.attachment_url}` : "无附件地址",
    }))

    return [...consultationEvents, ...messageEvents, ...reportEvents].sort(
      (a, b) => toTimeNumber(a.time) - toTimeNumber(b.time)
    )
  }, [consultationsQuery.data, messagesQuery.data, reportsQuery.data])

  const stats = useMemo(() => {
    return {
      consultations: (consultationsQuery.data ?? []).length,
      reports: (reportsQuery.data ?? []).length,
      messages: (messagesQuery.data ?? []).length,
    }
  }, [consultationsQuery.data, reportsQuery.data, messagesQuery.data])

  const exportRecord = () => {
    if (!selectedCourse) return

    const payload = {
      course: selectedCourse,
      consultations: consultationsQuery.data ?? [],
      reports: reportsQuery.data ?? [],
      messages: messagesQuery.data ?? [],
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `medical-record-${selectedCourse.course_id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const typeStyle: Record<RecordEventType, { border: string; badge: string; dot: string }> = {
    consultation: {
      border: "border-[#8b1a1a]",
      badge: "bg-[#fee2e2] text-[#991b1b]",
      dot: "bg-[#8b1a1a]",
    },
    communication: {
      border: "border-[#2563eb]",
      badge: "bg-[#dbeafe] text-[#1e40af]",
      dot: "bg-[#2563eb]",
    },
    report: {
      border: "border-[#0f766e]",
      badge: "bg-[#ccfbf1] text-[#115e59]",
      dot: "bg-[#0f766e]",
    },
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">完整诊疗记录</h2>
            <p className="mt-1 text-sm text-[#6b7280]">聚合问诊、沟通、报告形成完整病历时间线。</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 rounded-lg bg-[#f3f4f6] px-4 text-sm text-[#374151]"
            >
              打印
            </button>
            <button
              type="button"
              onClick={exportRecord}
              disabled={!selectedCourse}
              className="h-9 rounded-lg bg-[#d4af37] px-4 text-sm text-white disabled:opacity-50"
            >
              导出
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((item) => (
              <option key={item.course_id} value={item.course_id}>{`${item.course_id} / ${item.disease_name}`}</option>
            ))}
          </select>
        </div>
      </section>

      {selectedCourse ? (
        <section className="rounded-2xl border-2 border-[#d4af37]/40 bg-white/95 p-6 shadow-xl">
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h3 className="text-xl font-bold text-[#1f2937]">{selectedCourse.disease_name}</h3>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-[#fff4dd] px-3 py-1 text-[#9a3412]">病程ID：{selectedCourse.course_id}</span>
                <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-[#4b5563]">患者ID：{selectedCourse.patient_id}</span>
                <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-[#075985]">{formatCourseStatus(selectedCourse.status)}</span>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#4b5563]">
                {selectedCourse.initial_symptoms || "未记录主诉"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <article className="rounded-xl bg-[#fff7ed] p-3 text-center">
                <p className="text-xs text-[#9a3412]">诊疗</p>
                <p className="mt-1 text-2xl font-bold text-[#7c2d12]">{stats.consultations}</p>
              </article>
              <article className="rounded-xl bg-[#dbeafe] p-3 text-center">
                <p className="text-xs text-[#1e40af]">沟通</p>
                <p className="mt-1 text-2xl font-bold text-[#1d4ed8]">{stats.messages}</p>
              </article>
              <article className="rounded-xl bg-[#ccfbf1] p-3 text-center">
                <p className="text-xs text-[#0f766e]">报告</p>
                <p className="mt-1 text-2xl font-bold text-[#115e59]">{stats.reports}</p>
              </article>
            </div>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-[#1f2937]">病历时间线</h3>

        {!courseId ? <p className="mt-3 text-sm text-[#888]">请选择病程后查看完整记录</p> : null}
        {courseId && events.length === 0 ? <p className="mt-3 text-sm text-[#888]">该病程暂无记录</p> : null}

        {events.length > 0 ? (
          <div className="relative mt-5 space-y-5 pl-12">
            <div className="absolute left-[15px] top-1 bottom-1 w-[2px] bg-gradient-to-b from-[#d4af37] to-transparent" />

            {events.map((event, index) => {
              const style = typeStyle[event.type]
              return (
                <article key={event.id} className="relative">
                  <div className={`absolute -left-[36px] top-5 h-8 w-8 rounded-full border-2 border-white shadow ${style.dot}`} />
                  <div className={`rounded-xl border-l-4 border p-4 shadow-sm ${style.border}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-base font-semibold text-[#1f2937]">{event.title}</h4>
                        <p className="mt-1 text-xs text-[#6b7280]">{event.summary}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block rounded-full px-2 py-1 text-xs ${style.badge}`}>{event.type}</span>
                        <p className="mt-1 text-xs text-[#6b7280]">{event.time}</p>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap rounded-lg bg-[#fafafa] p-3 text-sm leading-6 text-[#374151]">
                      {event.detail || "-"}
                    </p>
                    <p className="mt-2 text-right text-xs text-[#9ca3af]">节点 {index + 1}</p>
                  </div>
                </article>
              )
            })}
          </div>
        ) : null}
      </section>
    </div>
  )
}

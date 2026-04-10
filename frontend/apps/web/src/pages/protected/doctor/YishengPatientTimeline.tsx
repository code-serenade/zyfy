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

type TimelineType = "consultation" | "communication" | "report"

type TimelineItem = {
  id: string
  type: TimelineType
  time: string
  title: string
  subtitle: string
  content: string
  badge: string
}

function toTimeNumber(input: string) {
  const parsed = Date.parse(input)
  return Number.isNaN(parsed) ? 0 : parsed
}

function statusLabel(status: string | undefined) {
  if (!status) return "进行中"
  if (status === "completed") return "已完成"
  if (status === "active") return "进行中"
  if (status === "closed") return "已关闭"
  return status
}

function modeLabel(mode: string | undefined) {
  if (mode === "online") return "线上诊疗"
  if (mode === "offline") return "线下诊疗"
  return mode || "-"
}

export default function YishengPatientTimelinePage() {
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [activeTypes, setActiveTypes] = useState<TimelineType[]>([
    "consultation",
    "communication",
    "report",
  ])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "timeline-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "timeline-v2", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["yisheng", "timeline-v2", "reports", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseReportsApi(courseId, { auth_user_id: authUserId }),
  })

  const conversationsQuery = useQuery({
    queryKey: ["yisheng", "timeline-v2", "conversations", authUserId],
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  const selectedConversationId = useMemo(() => {
    const rows = conversationsQuery.data ?? []
    return rows.find((row) => row.course_id === courseId)?.conversation_id ?? ""
  }, [conversationsQuery.data, courseId])

  const messagesQuery = useQuery({
    queryKey: ["yisheng", "timeline-v2", "messages", authUserId, selectedConversationId],
    enabled: Boolean(selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((course) => course.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const timeline = useMemo<TimelineItem[]>(() => {
    const consultationItems: TimelineItem[] = (consultationsQuery.data ?? []).map((item, idx) => ({
      id: item.consultation_id,
      type: "consultation",
      time: item.consultation_time || item.created_at,
      title: item.consultation_type === "initial" ? "初诊记录" : `复诊记录 ${idx + 1}`,
      subtitle: item.tcm_diagnosis || item.syndrome || "辨证信息",
      content: [
        item.chief_complaint ? `主诉：${item.chief_complaint}` : "",
        item.present_illness ? `现病史：${item.present_illness}` : "",
        item.method ? `治法：${item.method}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      badge: "诊疗记录",
    }))

    const reportItems: TimelineItem[] = (reportsQuery.data ?? []).map((item) => ({
      id: item.report_id,
      type: "report",
      time: item.report_time || item.created_at,
      title: item.title || item.report_type,
      subtitle: `类型：${item.report_type}`,
      content: item.attachment_url ? `附件：${item.attachment_url}` : "无附件，查看报告详情获取完整内容。",
      badge: "检查报告",
    }))

    const messageItems: TimelineItem[] = (messagesQuery.data ?? []).map((item) => ({
      id: item.message_id,
      type: "communication",
      time: item.sent_at,
      title: item.sender_role === "doctor" ? "医生沟通" : "患者沟通",
      subtitle: item.sender_role === "doctor" ? "医生" : "患者",
      content: item.content || "(无文本内容)",
      badge: "医患沟通",
    }))

    return [...consultationItems, ...reportItems, ...messageItems]
      .filter((item) => activeTypes.includes(item.type))
      .sort((a, b) => toTimeNumber(a.time) - toTimeNumber(b.time))
  }, [consultationsQuery.data, reportsQuery.data, messagesQuery.data, activeTypes])

  const counters = useMemo(() => {
    const consultations = (consultationsQuery.data ?? []).length
    const communications = (messagesQuery.data ?? []).length
    const reports = (reportsQuery.data ?? []).length
    return {
      consultations,
      communications,
      reports,
      events: consultations + communications + reports,
    }
  }, [consultationsQuery.data, messagesQuery.data, reportsQuery.data])

  const typeConfig: Record<TimelineType, { dot: string; icon: string; card: string; badge: string }> = {
    consultation: {
      dot: "bg-[#8b1a1a]",
      icon: "听",
      card: "border-[#ead3b0] bg-gradient-to-r from-[#fff8ee] to-white",
      badge: "bg-[#8b1a1a] text-white",
    },
    communication: {
      dot: "bg-[#7c3aed]",
      icon: "聊",
      card: "border-[#e2d6ff] bg-gradient-to-r from-[#f5f3ff] to-white",
      badge: "bg-[#ede9fe] text-[#6d28d9]",
    },
    report: {
      dot: "bg-[#0f766e]",
      icon: "报",
      card: "border-[#b9ece2] bg-gradient-to-r from-[#ecfeff] to-white",
      badge: "bg-[#ccfbf1] text-[#0f766e]",
    },
  }

  const toggleType = (type: TimelineType) => {
    setActiveTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev
        return prev.filter((item) => item !== type)
      }
      return [...prev, type]
    })
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">患者时间轴</h2>
            <p className="mt-1 text-sm text-[#6b7280]">按病程聚合诊疗、沟通、报告，回看完整治疗轨迹。</p>
          </div>
          <div className="rounded-full border border-[#ead4b0] bg-[#fff8ec] px-3 py-1 text-xs text-[#9a3412]">
            时间节点：{timeline.length}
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
            {(coursesQuery.data ?? []).map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.disease_name}`}</option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {([
            ["consultation", "诊疗记录"],
            ["communication", "医患沟通"],
            ["report", "检查报告"],
          ] as Array<[TimelineType, string]>).map(([type, label]) => {
            const active = activeTypes.includes(type)
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={`rounded-full border px-3 py-1 ${active ? "border-[#d4af37] bg-[#fff4dd] text-[#7c2d12]" : "border-[#e5e7eb] bg-white text-[#6b7280]"}`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </section>

      {selectedCourse ? (
        <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <div>
              <h3 className="text-xl font-semibold text-[#1f2937]">
                {selectedCourse.disease_name}
                <span className="ml-2 text-sm font-normal text-[#6b7280]">· 病程 {selectedCourse.course_id}</span>
              </h3>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-[#fff4dd] px-3 py-1 text-[#9a3412]">{modeLabel(selectedCourse.mode)}</span>
                <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-[#075985]">{statusLabel(selectedCourse.status)}</span>
                <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-[#374151]">患者：{selectedCourse.patient_id}</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#4b5563]">
                {selectedCourse.initial_symptoms || "未记录初诊主诉"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <article className="rounded-xl bg-[#fff7ed] p-3 text-center">
                <p className="text-xs text-[#9a3412]">诊疗次数</p>
                <p className="mt-1 text-2xl font-bold text-[#7c2d12]">{counters.consultations}</p>
              </article>
              <article className="rounded-xl bg-[#f5f3ff] p-3 text-center">
                <p className="text-xs text-[#6d28d9]">沟通次数</p>
                <p className="mt-1 text-2xl font-bold text-[#5b21b6]">{counters.communications}</p>
              </article>
              <article className="rounded-xl bg-[#ecfeff] p-3 text-center">
                <p className="text-xs text-[#0f766e]">报告数量</p>
                <p className="mt-1 text-2xl font-bold text-[#115e59]">{counters.reports}</p>
              </article>
              <article className="rounded-xl bg-[#fef3c7] p-3 text-center">
                <p className="text-xs text-[#92400e]">事件总数</p>
                <p className="mt-1 text-2xl font-bold text-[#78350f]">{counters.events}</p>
              </article>
            </div>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-[#1f2937]">时间轴事件</h3>

        {!courseId ? <p className="mt-3 text-sm text-[#888]">请选择病程后查看时间轴</p> : null}
        {courseId && timeline.length === 0 ? <p className="mt-3 text-sm text-[#888]">该病程暂无可展示事件</p> : null}

        {timeline.length > 0 ? (
          <div className="relative mt-5 space-y-5 pl-12">
            <div className="absolute left-[15px] top-1 bottom-1 w-[2px] bg-gradient-to-b from-[#d4af37] to-[#8b1a1a]" />
            {timeline.map((event) => {
              const style = typeConfig[event.type]
              return (
                <article key={event.id} className="relative">
                  <div className={`absolute -left-[36px] top-5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow ${style.dot}`}>
                    {style.icon}
                  </div>
                  <div className={`rounded-xl border p-4 shadow-sm transition hover:translate-x-1 hover:shadow-lg ${style.card}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1f2937]">{event.title}</h4>
                        <p className="mt-1 text-xs text-[#6b7280]">{event.subtitle}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block rounded-full px-2 py-1 text-xs font-semibold ${style.badge}`}>{event.badge}</span>
                        <p className="mt-1 text-xs text-[#6b7280]">{event.time}</p>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-white/80 p-3 text-sm leading-6 text-[#374151]">
                      {event.content}
                    </p>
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

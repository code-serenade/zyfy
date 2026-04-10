import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  listCourseReportsApi,
  listPatientCoursesApi,
  listTongueImagesApi,
  listWellPointsApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

export default function HuanzhePersonalTimelinePage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [activeTypes, setActiveTypes] = useState<string[]>(["consultation", "report"])

  const coursesQuery = useQuery({
    queryKey: ["huanzhe", "timeline", "courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const reportsQuery = useQuery({
    queryKey: ["huanzhe", "timeline", "reports", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseReportsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const selectedConsultationId = useMemo(() => {
    const withConsultation = (reportsQuery.data ?? []).find((r) => Boolean(r.consultation_id))
    return withConsultation?.consultation_id ?? ""
  }, [reportsQuery.data])

  const tongueQuery = useQuery({
    queryKey: ["huanzhe", "timeline", "tongue", authUserId, selectedConsultationId],
    enabled: Boolean(selectedConsultationId),
    queryFn: () => listTongueImagesApi(selectedConsultationId, { auth_user_id: authUserId }),
  })

  const wellPointsQuery = useQuery({
    queryKey: ["huanzhe", "timeline", "well-points", authUserId, selectedConsultationId],
    enabled: Boolean(selectedConsultationId),
    queryFn: () => listWellPointsApi(selectedConsultationId, { auth_user_id: authUserId }),
  })

  const events = useMemo(() => {
    return (reportsQuery.data ?? [])
      .map((r) => ({
        id: r.report_id,
        title: r.title || r.report_type,
        date: r.report_time,
        type: r.report_type?.includes("consult") ? "consultation" : "report",
        rawType: r.report_type,
      }))
      .filter((e) => activeTypes.includes(e.type))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
  }, [reportsQuery.data, activeTypes])

  const toggleType = (type: string) => {
    setActiveTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">健康数据流</h2>
        <p className="mt-1 text-sm text-[#666]">展示病程时间轴、舌诊图片和井穴测量记录</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#2a2a2a]">舌苔图片对比（最近）</h3>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {(tongueQuery.data ?? []).slice(0, 5).map((img) => (
              <div key={img.image_id} className="min-w-[140px] rounded-lg border border-[#e7d8b9] bg-[#fff] p-2">
                <img src={img.image_url} alt="舌诊" className="h-24 w-full rounded-md object-cover" />
                <p className="mt-1 text-xs text-[#666]">{img.created_at}</p>
              </div>
            ))}
            {tongueQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无舌诊图片</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#2a2a2a]">12井穴记录（最近）</h3>
          <div className="mt-3 space-y-2 text-sm text-[#666]">
            {(wellPointsQuery.data ?? []).slice(0, 5).map((w) => (
              <div key={w.measurement_id} className="rounded-lg border border-[#eee] bg-[#fafafa] p-3">
                <p>测量ID：{w.measurement_id}</p>
                <p>问诊ID：{w.consultation_id}</p>
                <p>时间：{w.created_at}</p>
              </div>
            ))}
            {wellPointsQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无井穴记录</p> : null}
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-[#2a2a2a]">事件筛选</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {(coursesQuery.data ?? []).map((c) => (
            <button
              key={c.course_id}
              type="button"
              onClick={() => setSelectedCourseId(c.course_id)}
              className={`rounded-full border px-3 py-1 text-xs ${selectedCourseId === c.course_id ? "border-[#d4af37] bg-[#fff3d5] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#666]"}`}
            >
              {c.disease_name || c.course_id.slice(0, 8)}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {["consultation", "report"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => toggleType(type)}
              className={`rounded-full border px-3 py-1 ${activeTypes.includes(type) ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#777]"}`}
            >
              {type === "consultation" ? "诊疗记录" : "报告记录"}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-xl font-bold text-[#2a2a2a]">时间轴</h3>
        <div className="mt-5 border-l-4 border-[#d4af37] pl-5">
          {events.map((e) => (
            <article key={e.id} className="relative mb-4 rounded-xl border border-[#eadfc4] bg-white p-4 transition hover:translate-x-1">
              <span className="absolute -left-7 top-5 h-3 w-3 rounded-full bg-[#8b1a1a]" />
              <p className="text-sm font-semibold text-[#333]">{e.title}</p>
              <p className="mt-1 text-xs text-[#777]">{e.rawType} · {e.date}</p>
            </article>
          ))}
          {events.length === 0 ? <p className="text-sm text-[#888]">选择病程后显示时间轴</p> : null}
        </div>
      </section>
    </div>
  )
}

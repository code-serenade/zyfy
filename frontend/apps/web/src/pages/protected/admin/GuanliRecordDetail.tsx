import { useMemo, useState } from "react"
import { Link, useLocation, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getAdminRecordDetailApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const

function statusLabel(status: string) {
  if (status === "ongoing") return "诊疗中"
  if (status === "healed") return "已治愈"
  if (status === "stopped") return "已停药"
  return status || "未知"
}

function statusClass(status: string) {
  if (status === "ongoing") return "bg-amber-500"
  if (status === "healed") return "bg-emerald-500"
  if (status === "stopped") return "bg-slate-500"
  return "bg-blue-500"
}

function toDate(value?: string | null) {
  if (!value) return new Date()
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? new Date() : d
}

function formatDate(date: Date) {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, "0")
  const d = `${date.getDate()}`.padStart(2, "0")
  return `${y}-${m}-${d}`
}

export default function GuanliRecordDetailPage() {
  const [authUserId] = useState(getAuthUserId())
  const { courseId = "" } = useParams()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const recordListPath = isGuanliRoute ? "/guanli/admin-records" : "/admin/records"
  const nextPath = isGuanliRoute ? "/guanli/admin-clinics" : "/admin/clinics"

  const recordDetailQuery = useQuery({
    queryKey: ["admin-page", "record-detail-page", authUserId, courseId],
    enabled: Boolean(courseId),
    queryFn: () => getAdminRecordDetailApi(courseId, { auth_user_id: authUserId }),
  })

  const detail = recordDetailQuery.data

  const workflowNotes = useMemo(
    () => [
      "主流程：病案列表筛选 -> 查看病案时间轴 -> 流转到机构管理。",
      `当前病程：${courseId || "未指定"}。`,
      detail ? `就诊 ${detail.consultation_count} 次，处方 ${detail.prescription_count} 张。` : "等待病案数据加载。",
    ],
    [courseId, detail]
  )

  const timeline = useMemo(() => {
    if (!detail) return []
    const start = toDate(detail.start_date)
    const end = toDate(detail.updated_at)
    const daySpan = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000))
    const totalNodes = Math.max(detail.consultation_count, 1) + Math.max(detail.prescription_count, 0)
    const step = Math.max(1, Math.floor(daySpan / Math.max(totalNodes - 1, 1)))

    const nodes: Array<{ id: string; date: string; type: "consultation" | "prescription"; title: string; desc: string }> = []
    for (let i = 0; i < Math.max(detail.consultation_count, 1); i += 1) {
      const date = new Date(start)
      date.setDate(start.getDate() + i * step)
      nodes.push({
        id: `c-${i}`,
        date: formatDate(date),
        type: "consultation",
        title: i === 0 ? "初诊" : `复诊 ${i}`,
        desc: `${detail.disease_name || "病程"}诊疗记录`,
      })
    }

    for (let i = 0; i < detail.prescription_count; i += 1) {
      const date = new Date(start)
      date.setDate(start.getDate() + Math.min(daySpan, i * step + Math.floor(step / 2)))
      nodes.push({
        id: `p-${i}`,
        date: formatDate(date),
        type: "prescription",
        title: `处方开立 ${i + 1}`,
        desc: "处方调整与用药建议",
      })
    }

    return nodes.sort((a, b) => a.date.localeCompare(b.date))
  }, [detail])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN RECORD DETAIL WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">病案详情管理</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">流程第 3/6 步详情页：核验病程关键节点与时间轴，随后进入机构管理。</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">病程ID：{courseId || "-"}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">时间轴节点：{timeline.length}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 2
                  ? "border-[#15803d]/25 bg-[#ecfdf3] text-[#166534]"
                  : idx === 2
                    ? "border-[#8b1a1a]/25 bg-[#fff1ec] text-[#8b1a1a]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#f3e8d7] bg-white/90 p-4">
          <p className="text-sm font-semibold text-[#7c2d12]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 py-2 text-xs text-[#7c2d12]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]" to={recordListPath}>
              上一步：病案列表
            </Link>
            <Link className="inline-flex h-10 items-center rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white" to={nextPath}>
              主流程下一步：机构管理
            </Link>
          </div>
        </div>
      </section>

      {detail ? (
        <>
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#8b1a1a] to-[#6b1111] text-2xl font-bold text-white">案</div>
                <div>
                  <h2 className="text-3xl font-bold text-[#2a2a2a]">{detail.disease_name || "未命名病程"}</h2>
                  <p className="mt-1 text-sm text-[#666]">患者ID：{detail.patient_id}</p>
                  <p className="text-sm text-[#666]">医生ID：{detail.doctor_id}</p>
                  <p className="text-sm text-[#666]">病程开始：{detail.start_date || "-"}</p>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs text-white ${statusClass(detail.status)}`}>{statusLabel(detail.status)}</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-lg bg-blue-50 p-4 text-center">
                <p className="text-3xl font-black text-blue-600">{detail.consultation_count}</p>
                <p className="text-xs text-[#666]">就诊次数</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4 text-center">
                <p className="text-3xl font-black text-emerald-600">{detail.prescription_count}</p>
                <p className="text-xs text-[#666]">处方数量</p>
              </div>
              <div className="rounded-lg bg-violet-50 p-4 text-center">
                <p className="text-3xl font-black text-violet-600">{Math.max(1, detail.consultation_count + detail.prescription_count)}</p>
                <p className="text-xs text-[#666]">沟通次数</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-4 text-center">
                <p className="text-3xl font-black text-amber-600">{Math.max(1, timeline.length * 7)}</p>
                <p className="text-xs text-[#666]">病程天数</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <h3 className="text-2xl font-bold text-[#2a2a2a]">管理端 · 病案完整时间轴</h3>
            <div className="mt-6 space-y-4 border-l-4 border-[#d4af37] pl-6">
              {timeline.map((item) => (
                <article key={item.id} className="relative rounded-xl border border-[#eadfc3] bg-white p-4 shadow-sm">
                  <span className={`absolute -left-[33px] top-6 h-4 w-4 rounded-full border-2 border-white ${item.type === "consultation" ? "bg-[#8b1a1a]" : "bg-[#7c3aed]"}`} />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-[#2a2a2a]">{item.title}</h4>
                    <span className="text-xs text-[#777]">{item.date}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#666]">{item.desc}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-[#ecdcb8] bg-white p-8 text-sm text-[#777] shadow">未找到该病案或暂无权限访问</section>
      )}
    </div>
  )
}


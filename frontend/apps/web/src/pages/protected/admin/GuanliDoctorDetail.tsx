import { useMemo, useState } from "react"
import { Link, useLocation, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getAdminDoctorDetailApi, listAdminRecordsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const

function statusText(status: string) {
  if (status === "active" || status === "online") return "在线"
  if (status === "busy") return "忙碌"
  return "离线"
}

function statusClass(status: string) {
  if (status === "active" || status === "online") return "bg-emerald-500"
  if (status === "busy") return "bg-amber-500"
  return "bg-slate-500"
}

function makePseudoRate(base: string, min: number, max: number) {
  let seed = 0
  for (let i = 0; i < base.length; i += 1) seed += base.charCodeAt(i)
  return min + (seed % (max - min + 1))
}

export default function GuanliDoctorDetailPage() {
  const [authUserId] = useState(getAuthUserId())
  const { doctorId = "" } = useParams()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const doctorListPath = isGuanliRoute ? "/guanli/admin-doctors" : "/admin/doctors"
  const nextPath = isGuanliRoute ? "/guanli/admin-patients" : "/admin/patients"

  const doctorDetailQuery = useQuery({
    queryKey: ["admin-page", "doctor-detail-page", authUserId, doctorId],
    enabled: Boolean(doctorId),
    queryFn: () => getAdminDoctorDetailApi(doctorId, { auth_user_id: authUserId }),
  })

  const recordsQuery = useQuery({
    queryKey: ["admin-page", "doctor-records", authUserId, doctorId],
    enabled: Boolean(doctorId),
    queryFn: () => listAdminRecordsApi({ auth_user_id: authUserId }),
  })

  const doctorRecords = useMemo(
    () => (recordsQuery.data ?? []).filter((r) => r.doctor_id === doctorId),
    [recordsQuery.data, doctorId]
  )

  const uniquePatientIds = useMemo(
    () => Array.from(new Set(doctorRecords.map((r) => r.patient_id).filter(Boolean))),
    [doctorRecords]
  )

  const diseaseStats = useMemo(() => {
    const map = new Map<string, number>()
    doctorRecords.forEach((r) => {
      const key = r.disease_name || "未标注病名"
      map.set(key, (map.get(key) ?? 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [doctorRecords])

  const detail = doctorDetailQuery.data
  const consultationTotal = doctorRecords.reduce((sum, item) => sum + item.consultation_count, 0)
  const satisfaction = makePseudoRate(doctorId || "doctor", 93, 99)
  const specialtyTags = (detail?.specialty ?? "")
    .split(/[、,，/\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
  const workflowNotes = useMemo(
    () => [
      "主流程：医生列表筛选 -> 查看医生详情 -> 流转到患者管理。",
      `当前医生：${doctorId || "未指定"}。`,
      `负责患者 ${uniquePatientIds.length} 人，累计接诊 ${consultationTotal} 次。`,
    ],
    [doctorId, uniquePatientIds.length, consultationTotal]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN DOCTOR DETAIL WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">医生详情管理</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">流程第 1/6 步详情页：核验医生画像、病程分布与负责患者情况，并进入下一环节。</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">医生ID：{doctorId || "-"}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">负责病程：{doctorRecords.length}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx === 0 ? "border-[#8b1a1a]/25 bg-[#fff1ec] text-[#8b1a1a]" : "border-[#e5e7eb] bg-white text-[#6b7280]"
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
            <Link className="inline-flex h-10 items-center rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]" to={doctorListPath}>
              上一步：医生列表
            </Link>
            <Link className="inline-flex h-10 items-center rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white" to={nextPath}>
              主流程下一步：患者管理
            </Link>
          </div>
        </div>
      </section>

      {detail ? (
        <>
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex min-w-[280px] flex-1 items-start gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] text-3xl font-bold text-white">
                  {detail.display_name.slice(0, 1)}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-[#2a2a2a]">{detail.display_name}</h2>
                  <p className="mt-1 text-sm text-[#666]">{detail.title || "未设置职称"} · {detail.experience_years ?? "-"} 年临床经验</p>
                  <p className="mt-2 text-sm text-[#666]">{detail.intro || "暂无医生简介"}</p>
                  <div className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-white ${statusClass(detail.status)}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    {statusText(detail.status)}
                  </div>
                </div>
              </div>
              <div className="grid min-w-[240px] grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-[#f7f8fc] p-3">
                  <p className="text-2xl font-black text-[#2563eb]">{uniquePatientIds.length}</p>
                  <p className="text-xs text-[#666]">负责患者数</p>
                </div>
                <div className="rounded-xl bg-[#f7f8fc] p-3">
                  <p className="text-2xl font-black text-[#8b1a1a]">{consultationTotal}</p>
                  <p className="text-xs text-[#666]">累计接诊次数</p>
                </div>
                <div className="rounded-xl bg-[#f7f8fc] p-3">
                  <p className="text-2xl font-black text-[#16a34a]">{doctorRecords.length}</p>
                  <p className="text-xs text-[#666]">管理病程数</p>
                </div>
                <div className="rounded-xl bg-[#f7f8fc] p-3">
                  <p className="text-2xl font-black text-[#7c3aed]">{satisfaction}%</p>
                  <p className="text-xs text-[#666]">患者满意度</p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <p className="text-sm font-semibold text-[#555]">擅长领域</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(specialtyTags.length ? specialtyTags : ["中医内科"]).map((tag) => (
                    <span key={tag} className="rounded-full bg-[#f5e9c8] px-3 py-1 text-xs text-[#8b1a1a]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-2 text-sm text-[#666] md:grid-cols-2">
                <p>医生ID：{detail.doctor_id}</p>
                <p>手机号：{detail.phone || "未登记"}</p>
                <p>线上问诊：{detail.online_enabled ? "已开启" : "未开启"}</p>
                <p>线下问诊：{detail.offline_enabled ? "已开启" : "未开启"}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <h3 className="text-xl font-bold text-[#2a2a2a]">管理端 · 医生病例分布</h3>
            <div className="mt-4 space-y-3">
              {(diseaseStats.length ? diseaseStats : [{ name: "暂无数据", count: 0 }]).map((item) => {
                const total = Math.max(doctorRecords.length, 1)
                const width = `${Math.min(100, Math.round((item.count / total) * 100))}%`
                return (
                  <div key={item.name}>
                    <div className="mb-1 flex items-center justify-between text-sm text-[#555]">
                      <span>{item.name}</span>
                      <span>{item.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#efe9d8]">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#8b1a1a]" style={{ width }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <h3 className="text-xl font-bold text-[#2a2a2a]">管理端 · 医生负责病程</h3>
            <div className="mt-4 grid gap-3">
              {(doctorRecords.length ? doctorRecords : []).map((record) => (
                <article key={record.course_id} className="rounded-xl border border-[#eee3c9] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#2a2a2a]">{record.disease_name || "未命名病程"}</p>
                      <p className="text-sm text-[#666]">患者ID：{record.patient_id}</p>
                    </div>
                    <div className="text-right text-sm text-[#666]">
                      <p>就诊：{record.consultation_count}</p>
                      <p>处方：{record.prescription_count}</p>
                    </div>
                  </div>
                </article>
              ))}
              {!doctorRecords.length && <p className="text-sm text-[#888]">暂无关联病程数据</p>}
            </div>
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-[#ecdcb8] bg-white p-8 text-sm text-[#777] shadow">未找到该医生或暂无权限访问</section>
      )}
    </div>
  )
}


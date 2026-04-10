import { useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listAdminPatientsApi, type AdminPatientItem } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const PAGE_SIZE = 9
const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const

function patientStatus(p: AdminPatientItem): string {
  return ((p as { status?: string }).status ?? "unknown").toString()
}

function patientCreatedAt(p: AdminPatientItem): string {
  return ((p as { created_at?: string }).created_at ?? "").toString()
}

export default function AdminPatientsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [keyword, setKeyword] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [page, setPage] = useState(1)
  const location = useLocation()
  const navigate = useNavigate()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const patientDetailBasePath = isGuanliRoute ? "/guanli/admin-patient-detail" : "/admin/patients"
  const doctorsPath = isGuanliRoute ? "/guanli/admin-doctors" : "/admin/doctors"
  const recordsPath = isGuanliRoute ? "/guanli/admin-records" : "/admin/records"

  const patientsQuery = useQuery({
    queryKey: ["admin-page", "patients", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listAdminPatientsApi({ auth_user_id: authUserId }),
  })

  const statusOptions = useMemo(() => {
    const statuses = Array.from(new Set((patientsQuery.data ?? []).map((p) => patientStatus(p)).filter(Boolean)))
    return ["all", ...statuses]
  }, [patientsQuery.data])

  const filtered = useMemo(() => {
    const rows = patientsQuery.data ?? []
    const k = keyword.trim().toLowerCase()
    return rows.filter((p: AdminPatientItem) => {
      const matchedKeyword = !k || `${p.display_name} ${p.phone || ""} ${p.patient_id}`.toLowerCase().includes(k)
      const matchedStatus = statusFilter === "all" || patientStatus(p) === statusFilter
      return matchedKeyword && matchedStatus
    })
  }, [patientsQuery.data, keyword, statusFilter])

  const sorted = useMemo(() => {
    const rows = [...filtered]
    rows.sort((a, b) => {
      if (sortBy === "created") return patientCreatedAt(b).localeCompare(patientCreatedAt(a))
      if (sortBy === "status") return patientStatus(a).localeCompare(patientStatus(b))
      return (a.display_name || "").localeCompare(b.display_name || "")
    })
    return rows
  }, [filtered, sortBy])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const counters = useMemo(() => {
    const rows = patientsQuery.data ?? []
    return {
      total: rows.length,
      active: rows.filter((p) => patientStatus(p) === "active").length,
      inactive: rows.filter((p) => patientStatus(p) === "inactive").length,
      unknown: rows.filter((p) => patientStatus(p) === "unknown").length,
      filtered: sorted.length,
    }
  }, [patientsQuery.data, sorted.length])

  const operationTips = useMemo(
    () => [
      `当前筛选结果 ${counters.filtered} 人，建议优先核验联系方式缺失档案。`,
      `在诊患者 ${counters.active} 人，停用/异常状态 ${counters.inactive + counters.unknown} 人。`,
      `本页 ${currentPage}/${totalPages}，可分批完成档案质检。`,
    ],
    [counters.filtered, counters.active, counters.inactive, counters.unknown, currentPage, totalPages]
  )
  const workflowNotes = useMemo(
    () => [
      `主流程：筛选患者 -> 进入详情核验 -> 流转到病案管理。`,
      `当前筛选 ${counters.filtered} 人，建议优先处理状态异常患者。`,
      `当前页 ${currentPage}/${totalPages}。`,
    ],
    [counters.filtered, currentPage, totalPages]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN PATIENT WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">管理后台 · 患者管理</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">
          流程第 2/6 步：检索患者与状态分层，进入详情核验档案，继续流转到病案管理。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">患者总数：{counters.total}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">筛选结果：{counters.filtered}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 1
                  ? "border-[#15803d]/25 bg-[#ecfdf3] text-[#166534]"
                  : idx === 1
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
            <button type="button" onClick={() => navigate(doctorsPath)} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
              上一步：医生管理
            </button>
            <button type="button" onClick={() => navigate(recordsPath)} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white">
              主流程下一步：病案管理
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="搜索姓名/手机/ID" className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]" />
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]">
            {statusOptions.map((s) => <option key={s} value={s}>{s === "all" ? "全部状态" : s}</option>)}
          </select>
          <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1) }} className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]">
            <option value="name">按姓名</option>
            <option value="status">按状态</option>
            <option value="created">按创建时间</option>
          </select>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-4 text-white shadow"><p className="text-xs text-blue-100">患者总数</p><p className="mt-1 text-2xl font-bold">{counters.total}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow"><p className="text-xs text-emerald-100">诊疗中</p><p className="mt-1 text-2xl font-bold">{counters.active}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-white shadow"><p className="text-xs text-amber-100">筛选结果</p><p className="mt-1 text-2xl font-bold">{counters.filtered}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 p-4 text-white shadow"><p className="text-xs text-purple-100">当前页</p><p className="mt-1 text-2xl font-bold">{currentPage}/{totalPages}</p></article>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {operationTips.map((tip) => (
          <article key={tip} className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-sm text-[#374151]">{tip}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pageRows.map((p) => (
          <article key={p.patient_id} className="rounded-xl border border-[#ece6da] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <h3 className="text-lg font-semibold text-[#333]">{p.display_name}</h3>
            <p className="mt-2 text-sm text-[#666]">患者ID：{p.patient_id}</p>
            <p className="mt-1 text-sm text-[#666]">手机号：{p.phone || "未登记"}</p>
            <p className="mt-1 text-xs text-[#999]">状态：{patientStatus(p)}</p>
            <Link to={`${patientDetailBasePath}/${p.patient_id}`} className="mt-4 inline-flex h-9 items-center rounded-md bg-[#8b1a1a] px-3 text-sm text-white">查看详情</Link>
          </article>
        ))}
      </section>

      {pageRows.length === 0 ? <p className="text-center text-sm text-[#888]">暂无患者数据</p> : null}

      <section className="flex items-center justify-center gap-3">
        <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1} className="h-9 rounded-md border border-[#ddd] px-3 text-sm disabled:opacity-50">上一页</button>
        <span className="text-sm text-[#666]">{currentPage} / {totalPages}</span>
        <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="h-9 rounded-md border border-[#ddd] px-3 text-sm disabled:opacity-50">下一页</button>
      </section>
    </div>
  )
}





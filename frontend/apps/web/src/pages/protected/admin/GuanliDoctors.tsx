import { useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listAdminDoctorsApi, updateAdminDoctorApi, type AdminDoctorItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const PAGE_SIZE = 9
const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const
const UPDATE_STATUS_OPTIONS = ["active", "online", "busy", "inactive"] as const

export default function AdminDoctorsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [keyword, setKeyword] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [page, setPage] = useState(1)
  const [selectedDoctorId, setSelectedDoctorId] = useState("")
  const [updateStatus, setUpdateStatus] = useState("active")
  const location = useLocation()
  const navigate = useNavigate()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const doctorDetailBasePath = isGuanliRoute ? "/guanli/admin-doctor-detail" : "/admin/doctors"
  const patientsPath = isGuanliRoute ? "/guanli/admin-patients" : "/admin/patients"
  const homePath = isGuanliRoute ? "/guanli/home" : "/admin/dashboard"

  const qc = useQueryClient()

  const doctorsQuery = useQuery({
    queryKey: ["admin-page", "doctors", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listAdminDoctorsApi({ auth_user_id: authUserId }),
  })

  const statusOptions = useMemo(() => {
    const statuses = Array.from(new Set((doctorsQuery.data ?? []).map((d) => d.status).filter(Boolean)))
    return ["all", ...statuses]
  }, [doctorsQuery.data])

  const filtered = useMemo(() => {
    const rows = doctorsQuery.data ?? []
    const k = keyword.trim().toLowerCase()
    return rows.filter((d: AdminDoctorItem) => {
      const matchedKeyword = !k || `${d.display_name} ${d.specialty || ""} ${d.doctor_id}`.toLowerCase().includes(k)
      const matchedStatus = statusFilter === "all" || d.status === statusFilter
      return matchedKeyword && matchedStatus
    })
  }, [doctorsQuery.data, keyword, statusFilter])

  const sorted = useMemo(() => {
    const rows = [...filtered]
    rows.sort((a, b) => {
      if (sortBy === "status") return (a.status || "").localeCompare(b.status || "")
      if (sortBy === "specialty") return (a.specialty || "").localeCompare(b.specialty || "")
      return (a.display_name || "").localeCompare(b.display_name || "")
    })
    return rows
  }, [filtered, sortBy])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const counters = useMemo(() => {
    const rows = doctorsQuery.data ?? []
    return {
      total: rows.length,
      active: rows.filter((d) => d.status === "active").length,
      online: rows.filter((d) => d.status === "online").length,
      inactive: rows.filter((d) => d.status === "inactive").length,
      busy: rows.filter((d) => d.status === "busy").length,
    }
  }, [doctorsQuery.data])

  const operationTips = useMemo(
    () => [
      `当前筛选结果 ${sorted.length} 人，建议先处理状态异常医生。`,
      `在线医生 ${counters.online} 人，忙碌医生 ${counters.busy} 人。`,
      `已停诊医生 ${counters.inactive} 人，建议核验是否需恢复。`,
    ],
    [sorted.length, counters.online, counters.busy, counters.inactive]
  )
  const workflowNotes = useMemo(
    () => [
      `主流程：先筛医生并选中目标，再更新状态，最后流转到患者管理。`,
      `当前结果 ${sorted.length} 人，建议先处理 busy/inactive 状态。`,
      `已选医生：${selectedDoctorId || "未选择"}。`,
    ],
    [sorted.length, selectedDoctorId]
  )

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!selectedDoctorId.trim()) throw new Error("请先选择医生")
      if (!updateStatus.trim()) throw new Error("请先输入目标状态")
      return updateAdminDoctorApi(selectedDoctorId, {
        auth_user_id: authUserId,
        status: updateStatus,
      })
    },
    onSuccess: () => {
      toast.success("医生状态更新成功")
      qc.invalidateQueries({ queryKey: ["admin-page", "doctors", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN DOCTOR WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">管理后台 · 医生管理</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">
          流程第 1/6 步：按姓名/专长检索医生，进入详情核验后执行状态维护，继续流转到患者管理。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">医生总数：{counters.total}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">筛选结果：{sorted.length}</span>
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
            <button type="button" onClick={() => navigate(homePath)} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
              上一步：管理首页
            </button>
            <button type="button" onClick={() => navigate(patientsPath)} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white">
              主流程下一步：患者管理
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <input
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value)
              setPage(1)
            }}
            placeholder="搜索姓名/专长/ID"
            className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s === "all" ? "全部状态" : s}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setPage(1)
            }}
            className="h-10 rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]"
          >
            <option value="name">按姓名</option>
            <option value="status">按状态</option>
            <option value="specialty">按专长</option>
          </select>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-4 text-white shadow"><p className="text-xs text-blue-100">医生总数</p><p className="mt-1 text-2xl font-bold">{counters.total}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow"><p className="text-xs text-emerald-100">Active</p><p className="mt-1 text-2xl font-bold">{counters.active}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-white shadow"><p className="text-xs text-amber-100">Online</p><p className="mt-1 text-2xl font-bold">{counters.online}</p></article>
        <article className="rounded-xl bg-gradient-to-br from-slate-500 to-slate-600 p-4 text-white shadow"><p className="text-xs text-slate-100">Inactive</p><p className="mt-1 text-2xl font-bold">{counters.inactive}</p></article>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {operationTips.map((tip) => (
          <article key={tip} className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-sm text-[#374151]">{tip}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <article className="rounded-2xl border border-[#eadfcd] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">医生列表</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {pageRows.map((d) => (
              <article key={d.doctor_id} className={`rounded-xl border p-4 shadow-sm ${selectedDoctorId === d.doctor_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                <h4 className="text-base font-semibold text-[#333]">{d.display_name}</h4>
                <p className="mt-1 text-sm text-[#666]">{d.specialty || "未填写擅长"}</p>
                <p className="mt-1 text-xs text-[#999]">医生ID：{d.doctor_id}</p>
                <p className="text-xs text-[#999]">状态：{d.status || "-"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to={`${doctorDetailBasePath}/${d.doctor_id}`} className="inline-flex h-8 items-center rounded-md bg-[#8b1a1a] px-3 text-xs text-white">查看详情</Link>
                  <button type="button" onClick={() => setSelectedDoctorId(d.doctor_id)} className={`inline-flex h-8 items-center rounded-md px-3 text-xs ${selectedDoctorId === d.doctor_id ? "bg-[#2563eb] text-white" : "border border-[#ddd] bg-white text-[#555]"}`}>
                    {selectedDoctorId === d.doctor_id ? "已选择" : "选择"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          {pageRows.length === 0 ? <p className="mt-6 text-center text-sm text-[#888]">暂无医生数据</p> : null}

          <div className="mt-5 flex items-center justify-center gap-3">
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1} className="h-9 rounded-md border border-[#ddd] px-3 text-sm disabled:opacity-50">上一页</button>
            <span className="text-sm text-[#666]">{currentPage} / {totalPages}</span>
            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="h-9 rounded-md border border-[#ddd] px-3 text-sm disabled:opacity-50">下一页</button>
          </div>
        </article>

        <article className="rounded-2xl border border-[#eadfcd] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">状态维护</h3>
          <p className="mt-2 text-sm text-[#666]">当前选择：{selectedDoctorId || "未选择医生"}</p>
          <select
            value={updateStatus}
            onChange={(e) => setUpdateStatus(e.target.value)}
            className="mt-3 h-10 w-full rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#8b1a1a]"
          >
            {UPDATE_STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => updateMutation.mutate()}
            disabled={!selectedDoctorId.trim() || !updateStatus.trim() || updateMutation.isPending}
            className="mt-3 h-10 w-full rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60"
          >
            提交状态更新
          </button>
          <div className="mt-4 rounded-lg bg-[#f8fafc] p-3 text-xs leading-6 text-[#666]">
            <p>建议状态口径：</p>
            <p>• `active`：可接诊</p>
            <p>• `online`：当前在线</p>
            <p>• `busy`：忙碌中</p>
            <p>• `inactive`：停诊</p>
          </div>
        </article>
      </section>
    </div>
  )
}




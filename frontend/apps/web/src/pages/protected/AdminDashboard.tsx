import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getAdminDashboardStatisticsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const ADMIN_LINKS = [
  { to: "/admin/doctors", label: "医生管理", desc: "医生列表与状态调整" },
  { to: "/admin/patients", label: "患者管理", desc: "患者列表与详情" },
  { to: "/admin/records", label: "病案管理", desc: "病案列表与病案详情" },
  { to: "/admin/clinics", label: "诊所管理", desc: "诊所新增与状态维护" },
  { to: "/admin/subscriptions", label: "订阅管理", desc: "订阅状态维护" },
  { to: "/admin/pharmacy-orders", label: "药房订单", desc: "药房配送订单查询" },
  { to: "/admin/drugstore-orders", label: "药店订单", desc: "药店配送订单查询" },
  { to: "/admin/import-jobs", label: "批量导入", desc: "导入任务创建与跟踪" },
]

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "processing") return "处理中"
  if (status === "completed") return "已完成"
  if (status === "shipped") return "配送中"
  if (status === "received") return "已签收"
  return status || "-"
}

export default function AdminDashboardPage() {
  const [authUserId] = useState(getAuthUserId())

  const dashboardQuery = useQuery({
    queryKey: ["admin-page", "dashboard", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => getAdminDashboardStatisticsApi({ auth_user_id: authUserId }),
  })

  const distribution = useMemo(
    () => dashboardQuery.data?.delivery_status_distribution ?? [],
    [dashboardQuery.data?.delivery_status_distribution]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">ADMIN DASHBOARD</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">管理后台首页看板</h2>
        <p className="mt-2 text-sm text-[#666]">聚合全局业务指标、配送状态分布与核心后台入口。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">总患者</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{dashboardQuery.data?.total_patients ?? "-"}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">总医生</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{dashboardQuery.data?.total_doctors ?? "-"}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">进行中病程</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{dashboardQuery.data?.active_courses ?? "-"}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">待处理预约</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{dashboardQuery.data?.pending_appointments ?? "-"}</p></article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">配送状态分布</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {distribution.map((d) => (
            <span key={d.status} className="rounded-full border border-[#eadfcd] bg-[#fffbf3] px-3 py-1 text-xs text-[#6b5e47]">
              {statusLabel(d.status)}：{d.count}
            </span>
          ))}
          {distribution.length === 0 ? <p className="text-sm text-[#888]">暂无配送状态数据</p> : null}
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">后台模块入口</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="rounded-xl border border-[#eadfcd] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-sm font-semibold text-[#2f241d]">{item.label}</p>
              <p className="mt-1 text-xs text-[#666]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

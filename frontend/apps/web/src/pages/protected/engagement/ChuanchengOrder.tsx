import { Link } from "react-router"
import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { listMyMallOrdersApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function ChuanchengOrderPage() {
  const [authUserId] = useState(getAuthUserId())

  const workflowNotes = [
    "主流程：商城下单后在订单页跟踪处理状态与履约进度。",
    "建议优先处理待处理订单，完成后回用户中心复盘权益使用。",
    "订单列表数据来自真实后端接口。",
  ]

  const ordersQuery = useQuery({
    queryKey: ["chuancheng-order", "orders", authUserId],
    queryFn: () => listMyMallOrdersApi({ auth_user_id: authUserId }),
  })

  const summary = useMemo(() => {
    const orders = ordersQuery.data ?? []
    return {
      orderCount: orders.length,
      spent: orders.reduce((sum, o) => sum + (o.total_points || 0), 0),
      pending: orders.filter((o) => o.status === "pending").length,
      shipped: orders.filter((o) => o.status === "shipped").length,
    }
  }, [ordersQuery.data])

  return (
    <div className="space-y-6 bg-[#f8fafc] p-4 md:p-6">
      <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#1f2937]">订单管理</h2>
        <p className="mt-1 text-sm text-[#6b7280]">传承权益订单追踪、状态管理与物流信息。</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span key={step} className={`rounded-full border px-3 py-1 ${idx < 4 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"}`}>
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#ffd9c8] bg-[#fff5f0] p-3">
          <p className="text-sm font-semibold text-[#cf5a2b]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#ffd9c8] bg-white px-3 py-2 text-xs text-[#9a5d45]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/pages/mall/index" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：积分商城</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：用户中心</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4"><p className="text-xs text-[#1d4ed8]">订单总数</p><p className="mt-1 text-2xl font-bold text-[#2563eb]">{summary.orderCount}</p></article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4"><p className="text-xs text-[#c2410c]">待处理</p><p className="mt-1 text-2xl font-bold text-[#c2410c]">{summary.pending}</p></article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4"><p className="text-xs text-[#166534]">已发货</p><p className="mt-1 text-2xl font-bold text-[#15803d]">{summary.shipped}</p></article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4"><p className="text-xs text-[#be123c]">累计消耗积分</p><p className="mt-1 text-2xl font-bold text-[#be123c]">{summary.spent}</p></article>
      </section>

      <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-[#111827]">订单列表</h3>
        <div className="mt-4 space-y-3">
          {(ordersQuery.data ?? []).map((o) => (
            <article key={o.order_id} className="rounded-xl border border-[#ece6da] bg-white p-4 text-sm">
              <p className="font-semibold text-[#2f241d]">{o.order_no} · {o.status}</p>
              <p className="mt-1 text-[#666]">总积分：{o.total_points}</p>
              <p className="text-[#666]">明细：{o.items.map((i) => `${i.product_name}x${i.quantity}`).join(", ") || "-"}</p>
            </article>
          ))}
          {ordersQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无积分订单</p> : null}
        </div>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listAdminDeliveryOrdersApi, updateDeliveryStatusApi, type DeliveryOrderItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const FILTERS = ["all", "pending", "processing", "completed", "shipped", "received"] as const

function statusMeta(status: string) {
  if (status === "pending") return { text: "待处理", badge: "bg-orange-100 text-orange-700" }
  if (status === "processing") return { text: "配药中", badge: "bg-purple-100 text-purple-700" }
  if (status === "completed") return { text: "已完成", badge: "bg-blue-100 text-blue-700" }
  if (status === "shipped") return { text: "配送中", badge: "bg-green-100 text-green-700" }
  if (status === "received") return { text: "已签收", badge: "bg-red-100 text-red-700" }
  return { text: status || "待处理", badge: "bg-slate-100 text-slate-700" }
}

export default function YishengDrugstoreManagementPage() {
  const [authUserId] = useState(getAuthUserId())
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("all")
  const [detailOrder, setDetailOrder] = useState<DeliveryOrderItem | null>(null)
  const qc = useQueryClient()

  const queryKey = ["doctor-v2", "delivery-orders", "drugstore", authUserId]
  const ordersQuery = useQuery({
    queryKey,
    queryFn: () => listAdminDeliveryOrdersApi({ auth_user_id: authUserId, order_type: "drugstore" }),
  })

  const filteredOrders = useMemo(() => {
    const source = ordersQuery.data ?? []
    if (activeFilter === "all") return source
    return source.filter((item) => item.status === activeFilter)
  }, [ordersQuery.data, activeFilter])

  const summary = useMemo(() => {
    const source = ordersQuery.data ?? []
    return {
      total: source.length,
      pending: source.filter((i) => i.status === "pending").length,
      processing: source.filter((i) => i.status === "processing").length,
      completed: source.filter((i) => i.status === "completed").length,
      shipped: source.filter((i) => i.status === "shipped").length,
    }
  }, [ordersQuery.data])

  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, nextStatus }: { orderId: string; nextStatus: string }) =>
      updateDeliveryStatusApi(orderId, { auth_user_id: authUserId, status: nextStatus }),
    onSuccess: (_, vars) => {
      toast.success(`订单状态已更新为 ${statusMeta(vars.nextStatus).text}`)
      qc.invalidateQueries({ queryKey })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h2 className="text-2xl font-bold text-[#2a2a2a]">医生端 · 药店发药管理</h2>
        <p className="mt-1 text-sm text-[#666]">对齐医生端原型药店页：配药流转、发货追踪、签收回执。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow"><p className="text-3xl font-black text-[#1d4ed8]">{summary.total}</p><p className="text-sm text-[#666]">总订单</p></article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow"><p className="text-3xl font-black text-[#ea580c]">{summary.pending}</p><p className="text-sm text-[#666]">待处理</p></article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow"><p className="text-3xl font-black text-[#7e22ce]">{summary.processing}</p><p className="text-sm text-[#666]">配药中</p></article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow"><p className="text-3xl font-black text-[#2563eb]">{summary.completed}</p><p className="text-sm text-[#666]">已完成</p></article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow"><p className="text-3xl font-black text-[#16a34a]">{summary.shipped}</p><p className="text-sm text-[#666]">配送中</p></article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">订单筛选</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const label = filter === "all" ? "全部订单" : statusMeta(filter).text
            return (
              <button key={filter} type="button" onClick={() => setActiveFilter(filter)} className={`rounded-lg border px-4 py-2 text-sm ${activeFilter === filter ? "border-transparent bg-gradient-to-r from-[#8b1a1a] to-[#d4af37] text-white" : "border-[#d8cfb9] bg-white text-[#444]"}`}>
                {label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">订单列表</h3>
        <div className="mt-4 space-y-3">
          {filteredOrders.map((order) => {
            const meta = statusMeta(order.status)
            return (
              <article key={order.order_id} className="rounded-xl border border-[#e8ddc5] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2"><h4 className="text-base font-bold text-[#2a2a2a]">{order.order_no}</h4><span className={`rounded-full px-2 py-1 text-xs ${meta.badge}`}>{meta.text}</span></div>
                    <p className="mt-1 text-sm text-[#666]">患者ID：{order.patient_id} · 收货：{order.receiver_name || "-"}</p>
                    <p className="text-sm text-[#666]">地址：{order.shipping_address || "-"}</p>
                  </div>
                  <button type="button" onClick={() => setDetailOrder(order)} className="rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm">详情</button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {order.status === "pending" ? <button type="button" onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "processing" })} className="h-9 rounded-lg bg-[#7e22ce] px-3 text-xs text-white">开始配药</button> : null}
                  {order.status === "processing" ? <button type="button" onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "completed" })} className="h-9 rounded-lg bg-[#2563eb] px-3 text-xs text-white">完成配药</button> : null}
                  {(order.status === "completed" || order.status === "processing") ? <button type="button" onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "shipped" })} className="h-9 rounded-lg bg-[#16a34a] px-3 text-xs text-white">标记发货</button> : null}
                  {(order.status === "shipped" || order.status === "completed") ? <button type="button" onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "received" })} className="h-9 rounded-lg bg-[#8b1a1a] px-3 text-xs text-white">标记签收</button> : null}
                </div>
              </article>
            )
          })}
          {filteredOrders.length === 0 ? <p className="py-8 text-center text-sm text-[#888]">当前筛选下暂无订单</p> : null}
        </div>
      </section>

      {detailOrder ? (
        <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold text-[#2a2a2a]">订单详情</h3><button type="button" onClick={() => setDetailOrder(null)} className="rounded border px-2 py-1 text-xs">关闭</button></div>
          <div className="grid gap-2 text-sm text-[#555]">
            <p>订单编号：{detailOrder.order_no}</p>
            <p>订单ID：{detailOrder.order_id}</p>
            <p>状态：{statusMeta(detailOrder.status).text}</p>
            <p>患者ID：{detailOrder.patient_id}</p>
            <p>处方ID：{detailOrder.prescription_id || "-"}</p>
            <p>收货人：{detailOrder.receiver_name || "-"}</p>
            <p>收货电话：{detailOrder.receiver_phone || "-"}</p>
            <p>收货地址：{detailOrder.shipping_address || "-"}</p>
            <p>物流：{detailOrder.courier || "-"} / {detailOrder.tracking_no || "-"}</p>
          </div>
        </section>
      ) : null}
    </div>
  )
}

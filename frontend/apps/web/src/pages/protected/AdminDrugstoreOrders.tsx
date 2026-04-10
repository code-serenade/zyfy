import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listAdminDeliveryOrdersApi, updateDeliveryStatusApi, type DeliveryOrderItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { Button } from "@workspace/ui-components/stable/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui-components/stable/dialog"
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

export default function AdminDrugstoreOrdersPage() {
  const [authUserId] = useState(getAuthUserId())
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>("all")
  const [detailOrder, setDetailOrder] = useState<DeliveryOrderItem | null>(null)
  const qc = useQueryClient()

  const queryKey = ["admin-page", "delivery-orders", "drugstore", authUserId]
  const ordersQuery = useQuery({
    queryKey,
    queryFn: () =>
      listAdminDeliveryOrdersApi({
        auth_user_id: authUserId,
        order_type: "drugstore",
      }),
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
      shipped: source.filter((i) => i.status === "shipped").length,
      received: source.filter((i) => i.status === "received").length,
    }
  }, [ordersQuery.data])

  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, nextStatus }: { orderId: string; nextStatus: string }) =>
      updateDeliveryStatusApi(orderId, {
        auth_user_id: authUserId,
        status: nextStatus,
      }),
    onSuccess: (_, vars) => {
      toast.success(`订单状态已更新为 ${statusMeta(vars.nextStatus).text}`)
      qc.invalidateQueries({ queryKey })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg backdrop-blur md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#2a2a2a]">药店配药订单监控</h2>
            <p className="mt-1 text-sm text-[#666]">实时监控药店订单状态及配送情况</p>
          </div>
          <div className="rounded-lg border border-[#e8dcbf] bg-white px-4 py-2 text-sm text-[#666]">
            实时更新 <span className="ml-2 inline-block h-2 w-2 animate-pulse rounded-full bg-green-500" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow">
          <p className="text-3xl font-black text-[#1d4ed8]">{summary.total}</p>
          <p className="text-sm text-[#666]">总订单数</p>
        </article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow">
          <p className="text-3xl font-black text-[#ea580c]">{summary.pending}</p>
          <p className="text-sm text-[#666]">待处理</p>
        </article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow">
          <p className="text-3xl font-black text-[#7e22ce]">{summary.processing}</p>
          <p className="text-sm text-[#666]">配药中</p>
        </article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow">
          <p className="text-3xl font-black text-[#16a34a]">{summary.shipped}</p>
          <p className="text-sm text-[#666]">配送中</p>
        </article>
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 text-center shadow">
          <p className="text-3xl font-black text-[#8b1a1a]">{summary.received}</p>
          <p className="text-sm text-[#666]">已签收</p>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">订单筛选</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const label = filter === "all" ? "全部订单" : statusMeta(filter).text
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg border px-4 py-2 text-sm transition ${
                  activeFilter === filter
                    ? "border-transparent bg-gradient-to-r from-[#8b1a1a] to-[#d4af37] text-white"
                    : "border-[#d8cfb9] bg-white text-[#444] hover:border-[#d4af37]"
                }`}
              >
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
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-[#2a2a2a]">{order.order_no}</h4>
                      <span className={`rounded-full px-2 py-1 text-xs ${meta.badge}`}>{meta.text}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#666]">下单时间：{order.created_at}</p>
                    <p className="text-sm text-[#666]">患者ID：{order.patient_id}</p>
                    <p className="text-sm text-[#666]">收货信息：{order.receiver_name || "-"} / {order.receiver_phone || "-"}</p>
                  </div>
                  <Button type="button" variant="outline" onClick={() => setDetailOrder(order)}>查看详情</Button>
                </div>
                <div className="mt-3 grid gap-3 rounded-lg bg-[#fbfaf7] p-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#777]">配送信息</p>
                    <p className="text-sm text-[#555]">{order.shipping_address || "未填写地址"}</p>
                    <p className="text-xs text-[#777]">{order.courier || "-"} / {order.tracking_no || "-"}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    {order.status === "pending" ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "processing" })}
                      >
                        标记处理中
                      </Button>
                    ) : null}
                    {order.status === "processing" ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "completed" })}
                      >
                        标记已完成
                      </Button>
                    ) : null}
                    {(order.status === "completed" || order.status === "processing") ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "shipped" })}
                      >
                        标记配送中
                      </Button>
                    ) : null}
                    {(order.status === "shipped" || order.status === "completed") ? (
                      <Button
                        type="button"
                        disabled={updateStatusMutation.isPending}
                        onClick={() => updateStatusMutation.mutate({ orderId: order.order_id, nextStatus: "received" })}
                      >
                        标记已签收
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
          {filteredOrders.length === 0 ? <p className="py-8 text-center text-sm text-[#888]">当前筛选下暂无订单</p> : null}
        </div>
      </section>

      <Dialog open={detailOrder !== null} onOpenChange={(open) => !open && setDetailOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>订单详情</DialogTitle>
            <DialogDescription>药店配药订单完整信息</DialogDescription>
          </DialogHeader>
          {detailOrder ? (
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
              <p>预计送达：{detailOrder.estimated_delivery_date || "-"}</p>
              <p>实际送达：{detailOrder.actual_delivery_at || "-"}</p>
              <p>创建时间：{detailOrder.created_at}</p>
              <p>更新时间：{detailOrder.updated_at}</p>
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDetailOrder(null)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

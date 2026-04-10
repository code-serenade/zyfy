import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listPatientDeliveryOrdersApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import {
  getPatientWorkflowContext,
  setPatientWorkflowContext,
  type PatientWorkflowContext,
} from "@/utils/patientWorkflow"

const WORKFLOW_STEPS = ["医生列表", "问诊申请", "诊疗处方", "配送追踪", "服务反馈"] as const

const FILTERS = [
  "all",
  "pending",
  "processing",
  "shipped",
  "received",
  "pharmacy",
  "drugstore",
] as const

function filterLabel(f: (typeof FILTERS)[number]) {
  if (f === "all") return "全部"
  if (f === "pending") return "待处理"
  if (f === "processing") return "处理中"
  if (f === "shipped") return "运输中"
  if (f === "received") return "已签收"
  if (f === "pharmacy") return "院内药房"
  if (f === "drugstore") return "合作药店"
  return f
}

function statusLabel(status: string) {
  if (status === "pending") return "待处理"
  if (status === "processing") return "煎制/配药中"
  if (status === "shipped") return "运输中"
  if (status === "received") return "已签收"
  return status
}

function DeliveryStatsSkeleton() {
  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-[#eee] bg-white p-4 shadow">
          <div className="mx-auto h-8 w-10 animate-pulse rounded bg-[#f1f1f1]" />
          <div className="mx-auto mt-2 h-3 w-16 animate-pulse rounded bg-[#f4f4f4]" />
        </div>
      ))}
    </section>
  )
}

function DeliveryListSkeleton() {
  return (
    <section className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <article key={i} className="rounded-2xl border border-[#eee] bg-white p-5 shadow-lg">
          <div className="h-5 w-40 animate-pulse rounded bg-[#f1f1f1]" />
          <div className="mt-2 h-4 w-56 animate-pulse rounded bg-[#f4f4f4]" />
          <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-[#f4f4f4]" />
          <div className="mt-4 h-2 w-full animate-pulse rounded bg-[#f1f1f1]" />
        </article>
      ))}
    </section>
  )
}

export default function HuanzheMedicationDeliveryPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all")
  const [detailId, setDetailId] = useState("")
  const [workflowCtx, setWorkflowCtx] = useState<PatientWorkflowContext>(() =>
    getPatientWorkflowContext()
  )

  const ordersQuery = useQuery({
    queryKey: ["huanzhe", "medication-delivery", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientDeliveryOrdersApi({ auth_user_id: authUserId }),
  })

  const orders = ordersQuery.data ?? []
  const filtered = useMemo(() => {
    if (filter === "all") return orders
    if (filter === "pharmacy" || filter === "drugstore") {
      return orders.filter((o) => o.order_type === filter)
    }
    return orders.filter((o) => o.status === filter)
  }, [orders, filter])

  useEffect(() => {
    if (detailId) return
    if (orders.length === 0) return

    const byOrder = workflowCtx.deliveryOrderId
      ? orders.find((o) => o.order_id === workflowCtx.deliveryOrderId)
      : undefined
    const byPrescription = workflowCtx.prescriptionId
      ? orders.find((o) => o.prescription_id === workflowCtx.prescriptionId)
      : undefined

    const selected = byOrder ?? byPrescription ?? orders[0]
    setDetailId(selected.order_id)

    const nextCtx = {
      deliveryOrderId: selected.order_id,
      prescriptionId: selected.prescription_id ?? workflowCtx.prescriptionId,
    }
    setPatientWorkflowContext(nextCtx)
    setWorkflowCtx((prev) => ({ ...prev, ...nextCtx }))
  }, [orders, detailId, workflowCtx.deliveryOrderId, workflowCtx.prescriptionId])

  const stats = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      processing: orders.filter((o) => o.status === "processing").length,
      shipped: orders.filter((o) => o.status === "shipped").length,
      received: orders.filter((o) => o.status === "received").length,
      filtered: filtered.length,
    }),
    [orders, filtered.length]
  )

  const detail =
    filtered.find((o) => o.order_id === detailId) ||
    orders.find((o) => o.order_id === detailId) ||
    null

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">DELIVERY TRACKING</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">药品配送追踪</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">步骤 4/5：跟踪药包配送状态和物流进度。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 3
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 3
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-white/35 bg-transparent text-white/85"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/huanzhe/view-prescription")} className="h-10 rounded-lg border border-white/35 bg-transparent px-4 text-sm text-white">上一步：诊疗处方</button>
          <button type="button" onClick={() => navigate("/huanzhe/feedback")} className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-[#8b1a1a]">下一步：服务反馈</button>
        </div>
      </section>

      {ordersQuery.isLoading ? <DeliveryStatsSkeleton /> : null}
      {!ordersQuery.isLoading ? (
        <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-blue-600">{stats.total}</p><p className="text-xs text-[#666]">全部订单</p></div>
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-orange-600">{stats.pending}</p><p className="text-xs text-[#666]">待处理</p></div>
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-purple-600">{stats.processing}</p><p className="text-xs text-[#666]">煎制/配药中</p></div>
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-blue-500">{stats.shipped}</p><p className="text-xs text-[#666]">运输中</p></div>
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-[#8b1a1a]">{stats.received}</p><p className="text-xs text-[#666]">已签收</p></div>
          <div className="rounded-xl border border-[#f0e3d5] bg-white p-4 text-center shadow-sm"><p className="text-2xl font-black text-[#1f2937]">{stats.filtered}</p><p className="text-xs text-[#666]">当前筛选</p></div>
        </section>
      ) : null}

      <section className="rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-2 text-sm transition ${filter === f ? "bg-[#8b1a1a] text-white" : "bg-[#f6f0ea] text-[#6a5a50] hover:bg-[#efe4d8]"}`}
            >
              {filterLabel(f)}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <div>
          {ordersQuery.isLoading ? <DeliveryListSkeleton /> : null}
          {!ordersQuery.isLoading ? (
            <section className="space-y-4">
              {filtered.map((o) => {
                const isFlowOrder =
                  (workflowCtx.deliveryOrderId &&
                    o.order_id === workflowCtx.deliveryOrderId) ||
                  (workflowCtx.prescriptionId &&
                    o.prescription_id === workflowCtx.prescriptionId)

                const progressWidth =
                  o.status === "received"
                    ? "100%"
                    : o.status === "shipped"
                    ? "75%"
                    : o.status === "processing"
                    ? "50%"
                    : "25%"

                return (
                  <article
                    key={o.order_id}
                    className={`rounded-xl border bg-white p-5 shadow-sm ${isFlowOrder ? "border-[#8b1a1a]" : "border-[#f0e3d5]"}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-[#2f241d]">订单号：{o.order_no}</p>
                        <p className="mt-1 text-sm text-[#6b5a4f]">类型：{o.order_type === "pharmacy" ? "院内药房" : "合作药店"} · 状态：{statusLabel(o.status)}</p>
                        <p className="mt-1 text-sm text-[#6b5a4f]">地址：{o.shipping_address || "-"}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailId(o.order_id)
                          const nextCtx = {
                            deliveryOrderId: o.order_id,
                            prescriptionId: o.prescription_id ?? workflowCtx.prescriptionId,
                          }
                          setPatientWorkflowContext(nextCtx)
                          setWorkflowCtx((prev) => ({ ...prev, ...nextCtx }))
                        }}
                        className="h-9 rounded-lg bg-[#8b1a1a] px-3 text-sm text-white"
                      >
                        查看详情
                      </button>
                    </div>

                    <div className="mt-3 h-2 rounded bg-[#eee3d9]">
                      <div
                        className="h-full rounded bg-gradient-to-r from-[#d4af37] to-[#f59e0b]"
                        style={{ width: progressWidth }}
                      />
                    </div>
                  </article>
                )
              })}
              {filtered.length === 0 ? (
                <p className="rounded-xl border border-[#f0e3d5] bg-white p-6 text-center text-sm text-[#888]">
                  暂无符合条件的订单
                </p>
              ) : null}
            </section>
          ) : null}
        </div>

        <aside className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">订单详情</h3>
          {detail ? (
            <div className="mt-3 space-y-1 text-sm text-[#6b5a4f]">
              <p>订单编号：{detail.order_no}</p>
              <p>订单状态：{statusLabel(detail.status)}</p>
              <p>订单类型：{detail.order_type === "pharmacy" ? "院内药房" : "合作药店"}</p>
              <p>患者ID：{detail.patient_id}</p>
              <p>处方ID：{detail.prescription_id || "-"}</p>
              <p>收货人：{detail.receiver_name || "-"}</p>
              <p>联系电话：{detail.receiver_phone || "-"}</p>
              <p>收货地址：{detail.shipping_address || "-"}</p>
              <p>物流：{detail.courier || "-"} / {detail.tracking_no || "-"}</p>
              <p>预计送达：{detail.estimated_delivery_date || "-"}</p>
              <p>实际送达：{detail.actual_delivery_at || "-"}</p>
              <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
                <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
                <p className="mt-1 text-xs text-[#7c4a2f]">配送完成后请提交反馈，便于医生评估后续方案。</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate("/huanzhe/view-prescription")}
                    className="h-9 rounded-lg border border-[#d1d5db] bg-white px-3 text-xs text-[#374151]"
                  >
                    辅助：返回处方
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/huanzhe/feedback")}
                    className="h-10 w-full rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white"
                  >
                    主流程下一步：提交反馈
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#8d7c70]">请选择订单查看详情。</p>
          )}
        </aside>
      </section>
    </div>
  )
}

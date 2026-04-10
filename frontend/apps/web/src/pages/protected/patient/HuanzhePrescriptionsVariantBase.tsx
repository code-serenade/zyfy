import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  acceptPatientPrescriptionApi,
  listMedicationPlansApi,
  listPatientDeliveryOrdersApi,
  listPatientPrescriptionsApi,
  type PrescriptionDetail,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const filterOptions = [
  { key: "all", label: "全部处方" },
  { key: "draft", label: "待确认" },
  { key: "issued", label: "已开具" },
  { key: "accepted", label: "已确认" },
] as const

type FilterKey = (typeof filterOptions)[number]["key"]

type PrescriptionVariantConfig = {
  title: string
  initialFilter: FilterKey
}

function mapPrescriptionStatus(status: string) {
  switch (status) {
    case "draft":
      return { label: "待确认", className: "bg-[#fff6e7] text-[#af6d10]" }
    case "issued":
      return { label: "已开具", className: "bg-[#edf4ff] text-[#2d62bf]" }
    case "accepted":
      return { label: "已确认", className: "bg-[#ebf8ef] text-[#2e8a4c]" }
    case "completed":
      return { label: "已完成", className: "bg-[#f2f7f4] text-[#48785a]" }
    default:
      return { label: status, className: "bg-[#f1f1f1] text-[#666]" }
  }
}

function mapDeliveryStatus(status: string) {
  switch (status) {
    case "created":
      return "待发货"
    case "delivering":
      return "配送中"
    case "delivered":
      return "已送达"
    case "cancelled":
      return "已取消"
    default:
      return status
  }
}

export default function HuanzhePrescriptionsVariantBase({ config }: { config: PrescriptionVariantConfig }) {
  const [authUserId] = useState(getAuthUserId())
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState("")
  const [deliveryType, setDeliveryType] = useState("pharmacy")
  const [shippingAddress, setShippingAddress] = useState("成都市高新区")
  const [receiverName, setReceiverName] = useState("张三")
  const [receiverPhone, setReceiverPhone] = useState("13800000000")
  const [activeFilter, setActiveFilter] = useState<FilterKey>(config.initialFilter)

  const qc = useQueryClient()

  const prescriptionsQuery = useQuery({
    queryKey: ["huanzhe", "prescriptions", authUserId],
    queryFn: () => listPatientPrescriptionsApi({ auth_user_id: authUserId }),
  })
  const plansQuery = useQuery({
    queryKey: ["huanzhe", "plans", authUserId],
    queryFn: () => listMedicationPlansApi({ auth_user_id: authUserId }),
  })
  const deliveryQuery = useQuery({
    queryKey: ["huanzhe", "delivery", authUserId],
    queryFn: () => listPatientDeliveryOrdersApi({ auth_user_id: authUserId }),
  })

  const acceptMutation = useMutation({
    mutationFn: () => {
      if (!selectedPrescriptionId.trim()) throw new Error("请先选择处方")
      if (!authUserId.trim()) throw new Error("请先填写 auth_user_id")
      return acceptPatientPrescriptionApi(selectedPrescriptionId, {
        auth_user_id: authUserId,
        delivery_type: deliveryType,
        shipping_address: shippingAddress || undefined,
        receiver_name: receiverName || undefined,
        receiver_phone: receiverPhone || undefined,
      })
    },
    onSuccess: () => {
      toast.success("处方确认成功")
      qc.invalidateQueries({ queryKey: ["huanzhe", "prescriptions", authUserId] })
      qc.invalidateQueries({ queryKey: ["huanzhe", "delivery", authUserId] })
      qc.invalidateQueries({ queryKey: ["huanzhe", "plans", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const stats = useMemo(() => {
    const rows = prescriptionsQuery.data ?? []
    return {
      total: rows.length,
      draft: rows.filter((item) => item.status === "draft").length,
      issued: rows.filter((item) => item.status === "issued").length,
      accepted: rows.filter((item) => item.status === "accepted" || item.status === "completed").length,
    }
  }, [prescriptionsQuery.data])

  const filteredPrescriptions = useMemo(() => {
    const rows = prescriptionsQuery.data ?? []
    if (activeFilter === "all") return rows
    return rows.filter((item) => item.status === activeFilter)
  }, [activeFilter, prescriptionsQuery.data])

  const selectedPrescription = useMemo(
    () => (prescriptionsQuery.data ?? []).find((item) => item.prescription_id === selectedPrescriptionId),
    [prescriptionsQuery.data, selectedPrescriptionId]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-1">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-5 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-xl font-semibold text-[#6e1717]">{config.title}</h2>
        <p className="mt-1 text-sm text-[#6f6654]">对照原型提供处方归档、状态筛选、处方确认与配送跟踪。</p>
        <div className="mt-4 flex flex-wrap items-center gap-3"><label className="text-sm font-medium text-[#56482e]">auth_user_id</label><p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p></div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]"><p className="text-sm text-[#666]">全部处方</p><p className="mt-2 text-4xl font-bold text-[#2f2f2f]">{stats.total}</p></article>
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]"><p className="text-sm text-[#666]">待确认/已开具</p><p className="mt-2 text-4xl font-bold text-[#d1841b]">{stats.draft + stats.issued}</p></article>
        <article className="rounded-2xl bg-white p-6 shadow-[0_10px_22px_rgba(0,0,0,0.08)]"><p className="text-sm text-[#666]">已确认</p><p className="mt-2 text-4xl font-bold text-[#2e8a4c]">{stats.accepted}</p></article>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-5 py-4 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((item) => {
            const active = activeFilter === item.key
            return (
              <button key={item.key} type="button" onClick={() => setActiveFilter(item.key)} className={`h-9 rounded-lg px-4 text-sm font-medium transition ${active ? "bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] text-white" : "bg-[#f0f0f0] text-[#555] hover:bg-[#e7e7e7]"}`}>
                {item.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <article className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#6e1717]">处方时间线</h3>
          <div className="mt-4 space-y-3">
            {filteredPrescriptions.map((prescription: PrescriptionDetail, index) => {
              const active = selectedPrescriptionId === prescription.prescription_id
              const status = mapPrescriptionStatus(prescription.status)
              return (
                <button key={prescription.prescription_id} type="button" onClick={() => setSelectedPrescriptionId(prescription.prescription_id)} className={`w-full rounded-xl border px-5 py-4 text-left transition ${active ? "border-[#d4af37] bg-[#fff9ec]" : "border-[#eee2cb] bg-white"}`}>
                  <div className="flex items-start justify-between gap-3"><div className="space-y-1"><p className="text-sm font-semibold text-[#2f2f2f]">第 {index + 1} 诊 · 处方 {prescription.prescription_id}</p><p className="text-xs text-[#6d6454]">诊断：{prescription.diagnosis || "未填写"}</p><p className="text-xs text-[#6d6454]">治法：{prescription.method || "未填写"}</p><p className="text-xs text-[#6d6454]">剂数：{prescription.doses || "-"}</p><p className="text-xs text-[#6d6454]">时间：{prescription.created_at}</p></div><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span></div>
                </button>
              )
            })}
            {filteredPrescriptions.length === 0 ? <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">当前筛选下暂无处方。</div> : null}
          </div>
        </article>

        <article className="space-y-6">
          <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
            <h3 className="text-lg font-semibold text-[#6e1717]">处方详情与确认</h3>
            {selectedPrescription ? (
              <div className="mt-4 space-y-3 text-sm text-[#5f584b]">
                <p>处方号：{selectedPrescription.prescription_id}</p>
                <p>中医诊断：{selectedPrescription.diagnosis || "未填写"}</p>
                <p>治法：{selectedPrescription.method || "未填写"}</p>
                <p>注意事项：{selectedPrescription.precautions || "未填写"}</p>
                <div className="rounded-lg bg-[#fff8e9] p-3"><p className="mb-2 text-xs font-semibold text-[#8f6f2f]">处方药味</p><div className="space-y-1">{selectedPrescription.items.map((item) => <p key={item.item_id} className="text-xs text-[#6a604d]">{item.medicine_name} {item.dosage_text || ""} {item.usage_text || ""}</p>)}</div></div>
              </div>
            ) : <p className="mt-4 text-sm text-[#7a6e57]">请先在左侧选择处方。</p>}

            <div className="mt-4 grid gap-3">
              <input value={deliveryType} onChange={(event) => setDeliveryType(event.target.value)} placeholder="配送方式：pharmacy 或 home_delivery" className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]" />
              <input value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} placeholder="收货地址" className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]" />
              <div className="grid grid-cols-2 gap-3"><input value={receiverName} onChange={(event) => setReceiverName(event.target.value)} placeholder="收件人" className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]" /><input value={receiverPhone} onChange={(event) => setReceiverPhone(event.target.value)} placeholder="联系电话" className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]" /></div>
              <button type="button" onClick={() => acceptMutation.mutate()} disabled={!selectedPrescriptionId.trim() || acceptMutation.isPending} className="inline-flex h-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{acceptMutation.isPending ? "提交中..." : "确认处方"}</button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
            <h3 className="text-lg font-semibold text-[#6e1717]">配送与用药计划</h3>
            <div className="mt-4 space-y-3">
              <div><p className="mb-2 text-sm font-semibold text-[#3a3225]">配送订单</p><div className="space-y-2">{(deliveryQuery.data ?? []).map((order) => <article key={order.order_id} className="rounded-lg border border-[#eee2cb] bg-[#fffdfa] px-3 py-2 text-xs text-[#665e50]"><p>订单号：{order.order_no}</p><p>状态：{mapDeliveryStatus(order.status)}</p><p>类型：{order.order_type}</p></article>)}{(deliveryQuery.data ?? []).length === 0 ? <p className="text-xs text-[#8a7f6c]">暂无配送记录。</p> : null}</div></div>
              <div><p className="mb-2 text-sm font-semibold text-[#3a3225]">用药计划</p><div className="space-y-2">{(plansQuery.data ?? []).map((plan) => <article key={plan.plan_id} className="rounded-lg border border-[#eee2cb] bg-[#fffdfa] px-3 py-2 text-xs text-[#665e50]"><p>计划号：{plan.plan_id}</p><p>状态：{plan.status}</p><p>周期：{plan.start_date || "-"} ~ {plan.end_date || "-"}</p></article>)}{(plansQuery.data ?? []).length === 0 ? <p className="text-xs text-[#8a7f6c]">暂无用药计划。</p> : null}</div></div>
            </div>
          </section>
        </article>
      </section>
    </div>
  )
}

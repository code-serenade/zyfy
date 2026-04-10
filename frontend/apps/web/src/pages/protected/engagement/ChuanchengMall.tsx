import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createMallOrderApi,
  getMyPointsApi,
  listMallProductsApi,
  listMyMallOrdersApi,
  listPointsLedgerApi,
  type MallProductItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

export default function ChuanchengMallPage() {
  const [authUserId] = useState(getAuthUserId())
  const [category, setCategory] = useState("")
  const [productId, setProductId] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [shippingAddress, setShippingAddress] = useState("")
  const qc = useQueryClient()

  const workflowNotes = [
    "主流程：用户中心进入商城兑换权益 -> 订单管理追踪履约。",
    "建议先核对积分余额和商品库存，再提交订单。",
    "下单与积分流水均走真实后端接口。",
  ]

  const pointsQuery = useQuery({
    queryKey: ["chuancheng-mall", "points", authUserId],
    queryFn: () => getMyPointsApi({ auth_user_id: authUserId }),
  })

  const ledgerQuery = useQuery({
    queryKey: ["chuancheng-mall", "ledger", authUserId],
    queryFn: () => listPointsLedgerApi({ auth_user_id: authUserId }),
  })

  const productsQuery = useQuery({
    queryKey: ["chuancheng-mall", "products", category],
    queryFn: () => listMallProductsApi({ category: category || undefined }),
  })

  const ordersQuery = useQuery({
    queryKey: ["chuancheng-mall", "orders", authUserId],
    queryFn: () => listMyMallOrdersApi({ auth_user_id: authUserId }),
  })

  const summary = useMemo(() => {
    const products = productsQuery.data ?? []
    const orders = ordersQuery.data ?? []
    return {
      productCount: products.length,
      orderCount: orders.length,
      spent: orders.reduce((sum, o) => sum + (o.total_points || 0), 0),
      pending: orders.filter((o) => o.status === "pending").length,
    }
  }, [productsQuery.data, ordersQuery.data])

  const createOrderMutation = useMutation({
    mutationFn: () =>
      createMallOrderApi({
        auth_user_id: authUserId,
        shipping_address: shippingAddress || undefined,
        items: [{ product_id: productId, quantity: Number(quantity) }],
      }),
    onSuccess: () => {
      toast.success("积分订单已创建")
      qc.invalidateQueries({ queryKey: ["chuancheng-mall", "points", authUserId] })
      qc.invalidateQueries({ queryKey: ["chuancheng-mall", "orders", authUserId] })
      qc.invalidateQueries({ queryKey: ["chuancheng-mall", "ledger", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[#f8fafc] p-4 md:p-6">
      <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#1f2937]">积分商城</h2>
        <p className="mt-1 text-sm text-[#6b7280]">课程学习积分兑换权益商品，支持实时下单。</p>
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
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：用户中心</Link>
            <Link to="/chuancheng/pages/order/index" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：订单管理</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4"><p className="text-xs text-[#1d4ed8]">当前积分</p><p className="mt-1 text-2xl font-bold text-[#2563eb]">{pointsQuery.data?.balance ?? "-"}</p></article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4"><p className="text-xs text-[#166534]">可兑换商品</p><p className="mt-1 text-2xl font-bold text-[#15803d]">{summary.productCount}</p></article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4"><p className="text-xs text-[#c2410c]">订单数量</p><p className="mt-1 text-2xl font-bold text-[#c2410c]">{summary.orderCount}</p></article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4"><p className="text-xs text-[#be123c]">待处理</p><p className="mt-1 text-2xl font-bold text-[#be123c]">{summary.pending}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#2a2a2a]">商品列表</h3>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="category 过滤" className="h-9 rounded-md border border-[#ddd] px-3 text-sm" />
          </div>
          <div className="mt-4 space-y-3">
            {(productsQuery.data ?? []).map((p: MallProductItem) => (
              <article key={p.product_id} className="rounded-xl border border-[#ece6da] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#2f241d]">{p.name}</p>
                    <p className="text-xs text-[#6b7280]">{p.product_id}</p>
                  </div>
                  <button type="button" onClick={() => setProductId(p.product_id)} className="rounded-md border border-[#d4af37] px-3 py-1 text-xs text-[#a87410]">选择</button>
                </div>
                <p className="mt-2 text-sm text-[#666]">{p.points_cost} 积分 / 库存 {p.stock}</p>
              </article>
            ))}
            {productsQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无商品数据</p> : null}
          </div>
        </article>

        <article className="space-y-6">
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">创建订单</h3>
            <div className="mt-3 grid gap-3">
              <input value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="商品编号" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="购买数量" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="配送地址" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <button type="button" onClick={() => createOrderMutation.mutate()} disabled={!productId.trim()} className="h-10 rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">提交积分订单</button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">最近积分流水</h3>
            <div className="mt-3 space-y-2 text-sm text-[#666]">
              {(ledgerQuery.data ?? []).slice(0, 6).map((l) => (
                <p key={l.ledger_id}>{l.change_amount > 0 ? "+" : ""}{l.change_amount} · {l.biz_type} · {l.created_at}</p>
              ))}
              {ledgerQuery.data?.length === 0 ? <p>暂无积分流水</p> : null}
            </div>
          </section>
        </article>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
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

export default function EngagementMallPage() {
  const [authUserId] = useState(getAuthUserId())
  const [category, setCategory] = useState("")
  const [productId, setProductId] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [shippingAddress, setShippingAddress] = useState("")
  const qc = useQueryClient()

  const pointsQuery = useQuery({
    queryKey: ["engagement-page", "points", authUserId],
    queryFn: () => getMyPointsApi({ auth_user_id: authUserId }),
  })

  const ledgerQuery = useQuery({
    queryKey: ["engagement-page", "ledger", authUserId],
    queryFn: () => listPointsLedgerApi({ auth_user_id: authUserId }),
  })

  const productsQuery = useQuery({
    queryKey: ["engagement-page", "products", category],
    queryFn: () => listMallProductsApi({ category: category || undefined }),
  })

  const ordersQuery = useQuery({
    queryKey: ["engagement-page", "orders", authUserId],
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
      shipped: orders.filter((o) => o.status === "shipped").length,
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
      qc.invalidateQueries({ queryKey: ["engagement-page", "points", authUserId] })
      qc.invalidateQueries({ queryKey: ["engagement-page", "orders", authUserId] })
      qc.invalidateQueries({ queryKey: ["engagement-page", "ledger", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">积分中心 - 商城与订单</h2>
        <p className="mt-1 text-sm text-[#666]">统一管理积分余额、商品兑换、订单状态与积分流水。</p>
        <p className="mt-3 flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前积分: {pointsQuery.data?.balance ?? "-"}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">当前积分</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{pointsQuery.data?.balance ?? "-"}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">商品数量</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.productCount}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">订单数量</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.orderCount}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">累计消耗</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.spent}</p></article>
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
            <h3 className="text-lg font-bold text-[#2a2a2a]">我的订单</h3>
            <div className="mt-3 space-y-2 text-sm text-[#666]">
              {(ordersQuery.data ?? []).slice(0, 6).map((o) => (
                <p key={o.order_id}>{o.order_no} · {o.status} · {o.total_points} 积分</p>
              ))}
              {ordersQuery.data?.length === 0 ? <p>暂无积分订单</p> : null}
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

import { useMemo, useState } from "react"
import { useLocation } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listAdminSubscriptionsApi, updateAdminSubscriptionApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const PLANS = [
  { id: "basic", name: "基础会员", price: "¥99/月", features: ["基础课程访问", "学习进度同步", "收藏管理"] },
  { id: "premium", name: "高级会员", price: "¥299/月", features: ["全部课程", "专属答疑", "学习报告导出"], recommended: true },
]

function statusLabel(status: string) {
  if (status === "active") return "已激活"
  if (status === "cancelled") return "已取消"
  if (status === "expired") return "已过期"
  return status || "-"
}

export default function UserSubscriptionPage() {
  const location = useLocation()
  const [authUserId] = useState(getAuthUserId())
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState("")
  const [nextStatus, setNextStatus] = useState("active")
  const qc = useQueryClient()

  const listQuery = useQuery({
    queryKey: ["engagement", "user-subscriptions", authUserId],
    queryFn: () => listAdminSubscriptionsApi({ auth_user_id: authUserId }),
  })

  const current = useMemo(() => (listQuery.data ?? [])[0], [listQuery.data])

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAdminSubscriptionApi(selectedSubscriptionId, {
        auth_user_id: authUserId,
        status: nextStatus,
      }),
    onSuccess: () => {
      toast.success("订阅状态已更新")
      qc.invalidateQueries({ queryKey: ["engagement", "user-subscriptions", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <ChuanchengUserShell title="会员订阅" subtitle="用户中心 · 订阅套餐与权益管理" pathname={location.pathname}>
      <main className="space-y-5">
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-[#333]">学员订阅</h2>
          <p className="mt-1 text-sm text-[#666]">查看套餐权益、当前状态与有效期。</p>
        </section>

        <section className="rounded-xl bg-[linear-gradient(135deg,#52c41a_0%,#73d13d_100%)] p-5 text-white shadow">
          <p className="text-lg font-semibold">当前订阅状态</p>
          {current ? (
            <p className="mt-2 text-sm opacity-95">{current.plan_name} · {statusLabel(current.status)} · 到期 {current.end_date || "-"}</p>
          ) : (
            <p className="mt-2 text-sm opacity-95">暂无订阅记录</p>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {PLANS.map((plan) => (
            <article key={plan.id} className={`rounded-xl bg-white p-5 shadow-sm ${plan.recommended ? "ring-2 ring-[#ff6633]" : ""}`}>
              {plan.recommended ? <span className="rounded bg-[#ff6633] px-2 py-1 text-xs text-white">推荐</span> : null}
              <h3 className="mt-2 text-xl font-bold text-[#333]">{plan.name}</h3>
              <p className="mt-1 text-3xl font-black text-[#ff6633]">{plan.price}</p>
              <ul className="mt-3 space-y-2 text-sm text-[#666]">
                {plan.features.map((f) => (<li key={f}>✓ {f}</li>))}
              </ul>
              <button type="button" className={`mt-4 h-10 w-full rounded-md ${plan.recommended ? "bg-[#ff6633] text-white" : "bg-[#f5f5f5] text-[#666]"}`}>{plan.recommended ? "升级" : "当前方案"}</button>
            </article>
          ))}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-[#333]">订阅记录与状态维护</h3>
          <div className="mt-3 space-y-2">
            {(listQuery.data ?? []).map((row) => (
              <button key={row.subscription_id} type="button" onClick={() => { setSelectedSubscriptionId(row.subscription_id); setNextStatus(row.status) }} className={`w-full rounded-lg border px-4 py-3 text-left text-sm ${selectedSubscriptionId === row.subscription_id ? "border-[#ff6633] bg-[#fff5ee]" : "border-[#ddd] bg-white"}`}>
                <p className="font-semibold text-[#333]">{row.plan_name}</p>
                <p className="text-[#666]">{row.subscription_id} · {statusLabel(row.status)}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <input value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} placeholder="active/cancelled/expired" className="h-10 w-64 rounded-md border border-[#ddd] px-3 text-sm" />
            <button type="button" onClick={() => updateMutation.mutate()} disabled={!selectedSubscriptionId || updateMutation.isPending} className="h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white disabled:opacity-60">更新订阅状态</button>
          </div>
        </section>
      </main>
    </ChuanchengUserShell>
  )
}

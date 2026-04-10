import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listAdminSubscriptionsApi, updateAdminSubscriptionApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const PLAN_OPTIONS = [
  {
    id: "patient",
    name: "患者套餐",
    price: "免费",
    desc: "适用于患者用户，提供预约、处方与健康管理能力。",
    features: ["在线预约挂号", "处方和配送追踪", "健康数据流", "在线客服咨询"],
    accent: "from-slate-100 to-slate-200",
  },
  {
    id: "doctor-teaching",
    name: "医生+教学平台",
    price: "¥199/年",
    desc: "医生工作流 + 教学平台访问权限，处方累计满额支持退费。",
    features: ["完整医生端流程", "患者管理与病历", "处方与配送协同", "教学课程与统计分析"],
    accent: "from-red-100 to-rose-100",
  },
  {
    id: "teaching-only",
    name: "仅教学平台",
    price: "¥99/年",
    desc: "适合学习者访问课程、讲座与资料库。",
    features: ["教学平台访问", "课程学习与回放", "资料下载", "不含医生诊疗功能"],
    accent: "from-blue-100 to-cyan-100",
  },
]

function statusLabel(status: string) {
  if (status === "active") return "已激活"
  if (status === "cancelled") return "已取消"
  if (status === "expired") return "已过期"
  if (status === "trial") return "试用中"
  return status || "-"
}

export default function YishengSubscriptionManagementPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState("")
  const [status, setStatus] = useState("active")
  const qc = useQueryClient()

  const listQuery = useQuery({
    queryKey: ["yisheng", "subscriptions", authUserId],
    queryFn: () => listAdminSubscriptionsApi({ auth_user_id: authUserId }),
  })

  const currentSubscription = useMemo(() => {
    const rows = listQuery.data ?? []
    return rows[0]
  }, [listQuery.data])

  const counters = useMemo(() => {
    const rows = listQuery.data ?? []
    return {
      total: rows.length,
      active: rows.filter((row) => row.status === "active").length,
      expired: rows.filter((row) => row.status === "expired").length,
      cancelled: rows.filter((row) => row.status === "cancelled").length,
    }
  }, [listQuery.data])

  const refundProgress = useMemo(() => {
    if (!currentSubscription?.start_date) return 0
    const start = new Date(currentSubscription.start_date).getTime()
    const end = currentSubscription.end_date ? new Date(currentSubscription.end_date).getTime() : Date.now() + 365 * 24 * 60 * 60 * 1000
    const now = Date.now()
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0
    return Math.max(0, Math.min(100, Math.round(((now - start) / (end - start)) * 100)))
  }, [currentSubscription])

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAdminSubscriptionApi(selectedSubscriptionId, {
        auth_user_id: authUserId,
        status,
      }),
    onSuccess: () => {
      toast.success("订阅状态更新成功")
      qc.invalidateQueries({ queryKey: ["yisheng", "subscriptions", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[#f3f4f6] p-4 md:p-6">
      <section className="rounded-2xl bg-[#7f1d1d] p-6 text-white shadow-lg">
        <h2 className="text-2xl font-bold">平台收费与订阅管理</h2>
        <p className="mt-1 text-sm text-white/85">管理套餐状态、查看订阅记录与收费路径说明。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-xl bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">订阅总数</p><p className="mt-1 text-2xl font-black text-[#111827]">{counters.total}</p></article>
        <article className="rounded-xl bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">已激活</p><p className="mt-1 text-2xl font-black text-[#15803d]">{counters.active}</p></article>
        <article className="rounded-xl bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">已过期</p><p className="mt-1 text-2xl font-black text-[#1d4ed8]">{counters.expired}</p></article>
        <article className="rounded-xl bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">已取消</p><p className="mt-1 text-2xl font-black text-[#dc2626]">{counters.cancelled}</p></article>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <h3 className="text-xl font-bold text-[#111827]">我的订阅状态</h3>
        {currentSubscription ? (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border-l-4 border-[#7f1d1d] bg-[#fff7ed] p-4">
              <p className="text-sm text-[#6b7280]">当前套餐</p>
              <p className="mt-1 text-lg font-semibold text-[#111827]">{currentSubscription.plan_name}</p>
              <p className="mt-1 text-sm text-[#6b7280]">订阅ID：{currentSubscription.subscription_id}</p>
            </article>
            <article className="rounded-xl border-l-4 border-[#2563eb] bg-[#eff6ff] p-4">
              <p className="text-sm text-[#6b7280]">到期时间</p>
              <p className="mt-1 text-lg font-semibold text-[#111827]">{currentSubscription.end_date || "-"}</p>
              <p className="mt-1 text-sm text-[#16a34a]">状态：{statusLabel(currentSubscription.status)}</p>
            </article>
            <article className="rounded-xl border-l-4 border-[#16a34a] bg-[#f0fdf4] p-4">
              <p className="text-sm text-[#6b7280]">退费进度（周期完成度）</p>
              <p className="mt-1 text-lg font-semibold text-[#111827]">{refundProgress}%</p>
              <div className="mt-2 h-2 rounded-full bg-[#dcfce7]"><div className="h-2 rounded-full bg-[#16a34a]" style={{ width: `${refundProgress}%` }} /></div>
              <p className="mt-1 text-xs text-[#6b7280]">按订阅起止时间估算，仅作运营参考。</p>
            </article>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#6b7280]">暂无订阅记录</p>
        )}
      </section>

      <section>
        <h3 className="text-xl font-bold text-[#111827]">订阅套餐</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PLAN_OPTIONS.map((plan) => {
            const selected = currentSubscription?.plan_name === plan.name
            return (
              <article key={plan.id} className={`overflow-hidden rounded-2xl border bg-white shadow ${selected ? "border-[#7f1d1d]" : "border-[#e5e7eb]"}`}>
                <div className={`bg-gradient-to-r ${plan.accent} p-5`}>
                  <p className="text-lg font-bold text-[#111827]">{plan.name}</p>
                  <p className="mt-2 text-3xl font-black text-[#111827]">{plan.price}</p>
                  <p className="mt-1 text-sm text-[#4b5563]">{plan.desc}</p>
                </div>
                <div className="space-y-2 p-5 text-sm text-[#374151]">
                  {plan.features.map((feature) => (
                    <p key={feature}>• {feature}</p>
                  ))}
                  <button type="button" className={`mt-3 h-10 w-full rounded-lg text-sm font-semibold ${selected ? "bg-[#7f1d1d] text-white" : "bg-[#e5e7eb] text-[#555]"}`}>
                    {selected ? "当前套餐" : "可订阅"}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-6 shadow">
        <h3 className="text-lg font-bold text-[#1e3a8a]">收费路径说明</h3>
        <div className="mt-3 space-y-3 rounded-xl bg-white p-4 text-sm text-[#334155]">
          <p>1. 平台年费、AI问答费、线上培训课程费：支付给成都中天奕嘉信息技术有限公司。</p>
          <p>2. 挂号费、医药费：支付给成都佟小济互联网医院。</p>
          <p>3. 医生+教学平台套餐（¥199/年）支持处方累计达标退费规则，按运营策略执行。</p>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <h3 className="text-xl font-bold text-[#111827]">订阅记录</h3>
        <div className="mt-4 space-y-2">
          {(listQuery.data ?? []).map((row) => (
            <button
              key={row.subscription_id}
              type="button"
              onClick={() => {
                setSelectedSubscriptionId(row.subscription_id)
                setStatus(row.status)
              }}
              className={`w-full rounded-lg border px-4 py-3 text-left text-sm ${selectedSubscriptionId === row.subscription_id ? "border-[#7f1d1d] bg-[#fff1f2]" : "border-[#e5e7eb] bg-white"}`}
            >
              <p className="font-semibold text-[#111827]">{row.plan_name}</p>
              <p className="text-[#6b7280]">{row.subscription_id}</p>
              <p className="text-[#6b7280]">状态：{statusLabel(row.status)} · 起止：{row.start_date} ~ {row.end_date || "-"}</p>
            </button>
          ))}
          {listQuery.data?.length === 0 ? <p className="text-sm text-[#6b7280]">暂无订阅记录</p> : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="active/cancelled/expired/trial"
            className="h-10 w-64 rounded-lg border border-[#d1d5db] px-3 text-sm"
          />
          <button
            type="button"
            disabled={!selectedSubscriptionId || updateMutation.isPending}
            onClick={() => updateMutation.mutate()}
            className="h-10 rounded-lg bg-[#7f1d1d] px-4 text-sm text-white disabled:opacity-60"
          >
            更新订阅状态
          </button>
        </div>
      </section>
    </div>
  )
}

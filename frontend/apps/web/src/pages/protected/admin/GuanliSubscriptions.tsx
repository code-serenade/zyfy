import { useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  listAdminSubscriptionsApi,
  updateAdminSubscriptionApi,
  type SubscriptionItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { Button } from "@workspace/ui-components/stable/button"
import { Input } from "@workspace/ui-components/stable/input"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const
const SUB_STATUS_OPTIONS = ["all", "active", "expired"] as const

function subQueryKey(authUserId: string, status: string) {
  return ["admin", "subscriptions", authUserId, status] as const
}

function isExpiringSoon(endDate: string | null | undefined, days = 30) {
  if (!endDate) {
    return false
  }
  const parsed = Date.parse(endDate)
  if (Number.isNaN(parsed)) {
    return false
  }
  const diff = parsed - Date.now()
  return diff >= 0 && diff <= days * 24 * 60 * 60 * 1000
}

export default function AdminSubscriptionsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [status, setStatus] = useState("")
  const [endDateById, setEndDateById] = useState<Record<string, string>>({})
  const navigate = useNavigate()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const prevPath = isGuanliRoute ? "/guanli/admin-clinics" : "/admin/clinics"
  const nextPath = isGuanliRoute ? "/guanli/admin-batch-import" : "/admin/batch-import"

  const queryClient = useQueryClient()

  const listQuery = useQuery({
    queryKey: subQueryKey(authUserId, status),
    queryFn: () =>
      listAdminSubscriptionsApi({
        auth_user_id: authUserId,
        status: status || undefined,
      }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ row }: { row: SubscriptionItem }) =>
      updateAdminSubscriptionApi(row.subscription_id, {
        auth_user_id: authUserId,
        status: row.status === "active" ? "expired" : "active",
        end_date: endDateById[row.subscription_id] || undefined,
      }),
    onSuccess: () => {
      toast.success("订阅已更新")
      queryClient.invalidateQueries({ queryKey: subQueryKey(authUserId, status) })
    },
    onError: (e) => showGlobalError(e),
  })

  const subscriptions = listQuery.data ?? []
  const activeCount = useMemo(
    () => subscriptions.filter((row) => row.status === "active").length,
    [subscriptions]
  )
  const expiredCount = useMemo(
    () => subscriptions.filter((row) => row.status === "expired").length,
    [subscriptions]
  )
  const expiringSoonCount = useMemo(
    () => subscriptions.filter((row) => isExpiringSoon(row.end_date)).length,
    [subscriptions]
  )

  const operationTips = useMemo(
    () => [
      `生效订阅 ${activeCount} 个，建议每周核验到期计划。`,
      `30天内到期 ${expiringSoonCount} 个，建议优先安排续费提醒。`,
      `失效订阅 ${expiredCount} 个，建议确认是否需恢复。`,
    ],
    [activeCount, expiringSoonCount, expiredCount]
  )
  const workflowNotes = useMemo(
    () => [
      "主流程：先筛选订阅状态并处理临期风险，再更新订阅后流转到批量导入。",
      `生效 ${activeCount} 个，失效 ${expiredCount} 个。`,
      `30 天内到期 ${expiringSoonCount} 个。`,
    ],
    [activeCount, expiredCount, expiringSoonCount]
  )

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-[#dbeafe] bg-gradient-to-r from-[#eff6ff] via-[#f8fbff] to-[#eef2ff] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#1d4ed8]">ADMIN SUBSCRIPTION CENTER</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#1e3a8a]">订阅治理中心</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#334155]">
          对齐原型的订阅管理路径：统一查看套餐状态、临期风险与医生订阅明细，支持直接更新状态与到期日。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#dbeafe] bg-white px-3 py-1 text-[#1e3a8a]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#dbeafe] bg-white px-3 py-1 text-[#1e3a8a]">订阅总数：{subscriptions.length}</span>
        </div>
        <p className="mt-3 text-sm text-[#1e3a8a]">流程第 5/6 步：订阅套餐</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 4
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 4
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#dbeafe] bg-white/90 p-4">
          <p className="text-sm font-semibold text-[#1e3a8a]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] px-3 py-2 text-xs text-[#1e3a8a]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate(prevPath)} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：机构管理</button>
            <button type="button" onClick={() => navigate(nextPath)} className="h-10 rounded-lg bg-[#1d4ed8] px-4 text-sm font-semibold text-white">主流程下一步：批量导入</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">生效订阅</p>
          <p className="mt-2 text-2xl font-semibold text-[#166534]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#9f1239]">已失效</p>
          <p className="mt-2 text-2xl font-semibold text-[#9f1239]">{expiredCount}</p>
        </div>
        <div className="rounded-2xl border border-[#fef3c7] bg-[#fffbeb] p-4">
          <p className="text-xs text-[#92400e]">30天内到期</p>
          <p className="mt-2 text-2xl font-semibold text-[#92400e]">{expiringSoonCount}</p>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {operationTips.map((tip) => (
          <article key={tip} className="rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <p className="text-sm text-[#374151]">{tip}</p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">筛选与刷新</h3>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <div>
            <p className="mb-1 text-sm text-(--app-muted-text)">状态筛选</p>
            <select
              value={status || "all"}
              onChange={(e) => setStatus(e.target.value === "all" ? "" : e.target.value)}
              className="h-10 w-full rounded-md border border-[#e5e7eb] bg-white px-3 text-sm"
            >
              {SUB_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <Button type="button" onClick={() => listQuery.refetch()} disabled={listQuery.isFetching}>
            {listQuery.isFetching ? "刷新中..." : "刷新列表"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setStatus("")}>清空筛选</Button>
        </div>
      </section>

      <section className="rounded-2xl border border-(--app-border) bg-white p-5">
        <h3 className="mb-3 text-lg font-semibold text-[#111827]">订阅列表与状态维护</h3>
        {listQuery.isLoading ? <p>加载中...</p> : null}
        {listQuery.error ? <p className="text-red-600">加载失败</p> : null}
        <div className="space-y-3">
          {subscriptions.map((row) => (
            <div key={row.subscription_id} className="rounded-2xl border border-[#e5e7eb] bg-[#fcfcfd] p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                <div className="space-y-1">
                  <p className="font-semibold text-[#111827]">{row.plan_name}</p>
                  <p className="text-sm text-(--app-muted-text)">
                    医生：{row.doctor_id} | 订阅ID：{row.subscription_id}
                  </p>
                  <p className="text-sm text-(--app-muted-text)">
                    周期：{row.start_date} ~ {row.end_date || "-"}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-1 ${
                        row.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {row.status === "active" ? "生效中" : "已失效"}
                    </span>
                    {isExpiringSoon(row.end_date) ? (
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">临近到期</span>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-2 md:min-w-[300px]">
                  <Input
                    value={endDateById[row.subscription_id] ?? ""}
                    onValueChange={(v) =>
                      setEndDateById((prev) => ({
                        ...prev,
                        [row.subscription_id]: v,
                      }))
                    }
                    placeholder="结束日期（YYYY-MM-DD）"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => updateMutation.mutate({ row })}
                    disabled={updateMutation.isPending}
                  >
                    切换状态并更新
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {subscriptions.length === 0 ? <p className="text-sm text-(--app-muted-text)">暂无订阅数据</p> : null}
        </div>
      </section>
    </div>
  )
}


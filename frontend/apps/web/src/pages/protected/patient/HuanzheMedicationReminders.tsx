import { useMemo, useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { createMedicationLogApi, listMedicationPlansApi, type MedicationPlanItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

function planProgress(plan: MedicationPlanItem) {
  const total = plan.total_doses && plan.total_doses > 0 ? plan.total_doses : 10
  const completed = plan.status === "completed" ? total : Math.max(Math.floor(total * 0.4), 1)
  return { total, completed, percent: Math.min(Math.round((completed / total) * 100), 100) }
}

export default function HuanzheMedicationRemindersPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedPlanId, setSelectedPlanId] = useState("")
  const [status, setStatus] = useState("taken")
  const [feedback, setFeedback] = useState("")
  const [history, setHistory] = useState<Array<{ planId: string; status: string; feedback: string; createdAt: string }>>([])

  const plansQuery = useQuery({
    queryKey: ["patient-page", "med-reminders", authUserId],
    queryFn: () => listMedicationPlansApi({ auth_user_id: authUserId }),
  })

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!selectedPlanId.trim()) {
        throw new Error("请先选择用药计划")
      }
      if (!authUserId.trim()) {
        throw new Error("请先填写 auth_user_id")
      }
      return createMedicationLogApi({
        auth_user_id: authUserId,
        plan_id: selectedPlanId,
        status,
        feedback: feedback || undefined,
      })
    },
    onSuccess: () => {
      setHistory((prev) => [
        {
          planId: selectedPlanId,
          status,
          feedback,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ])
      toast.success("用药打卡成功")
    },
    onError: (e) => showGlobalError(e),
  })

  const todayStats = useMemo(() => {
    const total = (plansQuery.data ?? []).length
    return {
      morning: Math.ceil(total * 0.4),
      noon: Math.floor(total * 0.2),
      evening: Math.max(total - Math.ceil(total * 0.4) - Math.floor(total * 0.2), 0),
    }
  }, [plansQuery.data])

  const ongoingPlans = useMemo(
    () => (plansQuery.data ?? []).filter((item) => item.status !== "completed"),
    [plansQuery.data]
  )

  const completedPlans = useMemo(
    () => (plansQuery.data ?? []).filter((item) => item.status === "completed"),
    [plansQuery.data]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-1">
      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 px-6 py-5 shadow-[0_12px_28px_rgba(68,51,15,0.1)]">
        <h2 className="text-xl font-semibold text-[#6e1717]">用药提醒（患者）</h2>
        <p className="mt-1 text-sm text-[#6f6654]">对照原型展示今日用药计划、当前用药列表与历史打卡记录。</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#56482e]">auth_user_id</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">今日用药计划</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <article className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-5">
            <p className="text-sm text-[#4f6281]">早上服药</p>
            <p className="mt-2 text-3xl font-bold text-[#2d67bd]">{todayStats.morning}</p>
            <p className="mt-1 text-xs text-[#627a9a]">07:00 - 09:00</p>
          </article>
          <article className="rounded-xl bg-gradient-to-br from-green-50 to-green-100 p-5">
            <p className="text-sm text-[#4f7559]">中午服药</p>
            <p className="mt-2 text-3xl font-bold text-[#2f8f4f]">{todayStats.noon}</p>
            <p className="mt-1 text-xs text-[#61856b]">12:00 - 13:00</p>
          </article>
          <article className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 p-5">
            <p className="text-sm text-[#665885]">晚上服药</p>
            <p className="mt-2 text-3xl font-bold text-[#674ab0]">{todayStats.evening}</p>
            <p className="mt-1 text-xs text-[#7a67a5]">18:00 - 20:00</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="px-1 text-lg font-semibold text-[#6e1717]">当前用药</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {ongoingPlans.map((plan) => {
            const active = selectedPlanId === plan.plan_id
            const progress = planProgress(plan)
            return (
              <article
                key={plan.plan_id}
                className={`rounded-2xl border bg-white p-5 shadow-[0_10px_22px_rgba(68,51,15,0.08)] transition ${
                  active ? "border-[#d4af37]" : "border-[#ece2ca]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#2f2f2f]">用药计划 #{plan.plan_id}</p>
                    <p className="mt-1 text-xs text-[#6e6555]">处方号：{plan.prescription_id}</p>
                  </div>
                  <span className="rounded-full bg-[#edf3ff] px-3 py-1 text-xs text-[#2b63bb]">进行中</span>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#6e6555]">
                    <span>用药进度</span>
                    <span>{progress.completed}/{progress.total} 剂</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f0e8d6]">
                    <div className="h-full rounded-full bg-[linear-gradient(90deg,#d4af37_0%,#f59e0b_100%)]" style={{ width: `${progress.percent}%` }} />
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-[#fff7e8] p-3 text-xs text-[#7d6636]">
                  服药时间建议：早 07:00 / 晚 19:00，温服，饭后半小时。
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPlanId(plan.plan_id)}
                    className="flex-1 rounded-lg border border-[#d4af37] px-3 py-2 text-sm font-medium text-[#b37f10] hover:bg-[#fff4dd]"
                  >
                    {active ? "已选择" : "选择计划"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(plan.plan_id)
                      submitMutation.mutate()
                    }}
                    disabled={submitMutation.isPending}
                    className="flex-1 rounded-lg bg-[linear-gradient(135deg,#2f9a4f_0%,#3cb166_100%)] px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    快速打卡
                  </button>
                </div>
              </article>
            )
          })}
          {ongoingPlans.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
              当前无进行中的用药计划。
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">手动打卡</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            value={selectedPlanId}
            onChange={(event) => setSelectedPlanId(event.target.value)}
            placeholder="用药计划ID"
            className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
          />
          <input
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            placeholder="taken/skipped"
            className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
          />
          <input
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder="反馈内容"
            className="h-10 rounded-lg border border-[#e6d8b8] px-3 text-sm outline-none focus:border-[#d4af37]"
          />
        </div>
        <button
          type="button"
          onClick={() => submitMutation.mutate()}
          disabled={!selectedPlanId.trim() || submitMutation.isPending}
          className="mt-4 inline-flex h-10 items-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] px-6 text-sm font-semibold text-white hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitMutation.isPending ? "提交中..." : "提交打卡"}
        </button>
      </section>

      <section className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#6e1717]">历史记录</h3>
        <div className="mt-4 space-y-3">
          {history.map((item) => (
            <article key={`${item.planId}-${item.createdAt}`} className="rounded-xl border border-[#eee2cb] bg-white px-4 py-3">
              <p className="text-sm font-semibold text-[#2f2f2f]">计划 {item.planId} · 状态 {item.status}</p>
              <p className="mt-1 text-xs text-[#6e6555]">时间：{item.createdAt}</p>
              <p className="text-xs text-[#6e6555]">反馈：{item.feedback || "无"}</p>
            </article>
          ))}
          {history.length === 0 && completedPlans.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#ead9b5] bg-[#fffbf3] px-5 py-8 text-center text-sm text-[#846a35]">
              暂无历史记录。
            </div>
          ) : null}
          {completedPlans.map((plan) => (
            <article key={plan.plan_id} className="rounded-xl border border-[#e0f0e5] bg-[#f4fbf6] px-4 py-3">
              <p className="text-sm font-semibold text-[#2f7d46]">计划 {plan.plan_id}（已完成）</p>
              <p className="mt-1 text-xs text-[#4f7b5b]">处方：{plan.prescription_id}</p>
              <p className="text-xs text-[#4f7b5b]">时间：{plan.start_date || "-"} ~ {plan.end_date || "-"}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

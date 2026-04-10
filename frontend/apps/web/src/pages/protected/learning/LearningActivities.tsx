import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { listActivitiesApi, registerActivityApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const moduleCards = [
  {
    title: "学术动态",
    desc: "查看全年活动排期、学术通知和课程更新，支持分类筛选与快速报名。",
    to: "/chuancheng/pages/activity/list",
    action: "进入动态页",
    gradient: "from-[#4a5dc9] to-[#6b7fd9]",
  },
  {
    title: "技能认证",
    desc: "四大认证赛道统一管理，包含报名状态、认证人数与赛道说明。",
    to: "/chuancheng/pages/activity/skills",
    action: "进入认证页",
    gradient: "from-[#ff8c00] to-[#ff6633]",
  },
  {
    title: "AIGC 学习助手",
    desc: "暗色主视觉研修页，支持真实活动报名与知识问答入口。",
    to: "/chuancheng/pages/activity/aigc",
    action: "进入 AIGC 页",
    gradient: "from-[#1f5ab5] to-[#3b82f6]",
  },
]

export default function LearningActivitiesPage() {
  const [authUserId] = useState(getAuthUserId())

  const workflowNotes = [
    "主流程：活动中心浏览与报名 -> 用户中心沉淀学习资产。",
    "建议先完成学术动态报名，再进入技能认证与 AIGC 研修。",
    "当前页所有报名操作均走真实后端接口。",
  ]

  const activitiesQuery = useQuery({
    queryKey: ["learning-page", "activities"],
    queryFn: () => listActivitiesApi(),
  })

  const latestActivity = useMemo(() => {
    const activities = activitiesQuery.data ?? []
    return activities[0]
  }, [activitiesQuery.data])

  const quickRegisterMutation = useMutation({
    mutationFn: () => {
      if (!latestActivity?.activity_id) {
        throw new Error("当前暂无可报名活动")
      }
      if (!authUserId.trim()) {
        throw new Error("请先填写 auth_user_id")
      }
      return registerActivityApi(latestActivity.activity_id, { auth_user_id: authUserId })
    },
    onSuccess: () => toast.success("已完成快速报名"),
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[linear-gradient(120deg,#fff8f4_0%,#fff_48%,#fff3ed_100%)] px-6 py-7 shadow-[0_10px_24px_rgba(255,102,51,0.12)]">
        <h2 className="text-2xl font-semibold text-[#2a2a2a]">学习中心 - 活动管理</h2>
        <p className="mt-2 text-sm leading-6 text-[#666]">
          流程第 4/5 步：学术动态、技能认证、AIGC 研修班。以下操作全部对接真实活动报名 API。
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 3
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 3
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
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
            <Link to="/chuancheng/pages/course/list" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：课程中心</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：用户中心</Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#3a3a3a]">报名身份(auth_user_id)</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <button
            type="button"
            disabled={quickRegisterMutation.isPending || !latestActivity}
            onClick={() => quickRegisterMutation.mutate()}
            className="inline-flex h-10 items-center rounded-full bg-[#ff6633] px-5 text-sm font-medium text-white hover:bg-[#f25e2a] disabled:cursor-not-allowed disabled:bg-[#ffc1aa]"
          >
            {quickRegisterMutation.isPending ? "提交中..." : "快速报名最新活动"}
          </button>
        </div>

        <p className="mt-2 text-xs text-[#8a8a8a]">
          当前最新活动：{latestActivity ? `${latestActivity.title} (${latestActivity.activity_id})` : "暂无活动数据"}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {moduleCards.map((card) => (
          <article key={card.title} className="overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_10px_24px_rgba(18,31,54,0.08)]">
            <div className={`bg-gradient-to-br ${card.gradient} px-5 py-6 text-white`}>
              <h3 className="text-xl font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/90">{card.desc}</p>
            </div>
            <div className="px-5 py-5">
              <Link
                to={card.to}
                className="inline-flex h-10 items-center rounded-full border border-[#ff6633] px-5 text-sm font-medium text-[#ff6633] hover:bg-[#fff2eb]"
              >
                {card.action}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(18,31,54,0.08)]">
        <h3 className="text-lg font-semibold text-[#2d2d2d]">活动数据快照</h3>
        <p className="mt-1 text-sm text-[#777]">用于确认真实后端数据是否正常连通。</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(activitiesQuery.data ?? []).slice(0, 6).map((activity) => (
            <div key={activity.activity_id} className="rounded-xl border border-[#ededed] bg-[#fafafa] px-4 py-3">
              <p className="text-sm font-medium text-[#2f2f2f]">{activity.title}</p>
              <p className="mt-1 text-xs text-[#7e7e7e]">ID: {activity.activity_id}</p>
              <p className="text-xs text-[#7e7e7e]">状态: {activity.status}</p>
              <p className="text-xs text-[#7e7e7e]">已报名: {activity.registered_count}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { listActivitiesApi, registerActivityApi, type ActivityItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

type CategoryKey = "all" | "academic" | "training" | "lecture" | "clinical" | "course" | "industry"

const categoryOptions: { key: CategoryKey; label: string; tags: string[] }[] = [
  { key: "all", label: "全部动态", tags: [] },
  { key: "academic", label: "学术会议", tags: ["学术", "会议"] },
  { key: "training", label: "培训通知", tags: ["培训", "通知"] },
  { key: "lecture", label: "名医讲座", tags: ["讲座", "名医"] },
  { key: "clinical", label: "临床交流", tags: ["临床", "病例", "医案"] },
  { key: "course", label: "新课发布", tags: ["课程", "新课", "MOOC"] },
  { key: "industry", label: "行业资讯", tags: ["资讯", "行业", "政策"] },
]

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const timelineItems = [
  { period: "1月-3月", title: "中原火神扶阳理论研讨会" },
  { period: "4月-6月", title: "脉诊技能培训班" },
  { period: "7月-8月", title: "临床案例分享会" },
  { period: "9月-10月", title: "方剂学高级研修" },
  { period: "11月-12月", title: "年度学术总结" },
]

function formatDate(iso?: string | null) {
  if (!iso) return "待发布"
  const value = new Date(iso)
  if (Number.isNaN(value.getTime())) return "待发布"
  const yyyy = value.getFullYear()
  const mm = `${value.getMonth() + 1}`.padStart(2, "0")
  const dd = `${value.getDate()}`.padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

function resolveTag(activity: ActivityItem) {
  if (activity.category?.trim()) return activity.category
  const lower = activity.title.toLowerCase()
  if (lower.includes("讲座")) return "名医讲座"
  if (lower.includes("培训")) return "培训通知"
  if (lower.includes("临床") || lower.includes("医案")) return "临床交流"
  if (lower.includes("课程") || lower.includes("研修")) return "新课发布"
  if (lower.includes("学术")) return "学术会议"
  return "行业资讯"
}

export default function LearningActivityListPage() {
  const [authUserId] = useState(getAuthUserId())

  const workflowNotes = [
    "主流程：按分类筛选活动 -> 选择并报名 -> 进入用户中心复盘。",
    "建议优先报名开放名额活动，再完成技能与 AIGC 活动。",
    "当前页报名动作与活动列表均走真实后端接口。",
  ]
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all")
  const [selectedActivityId, setSelectedActivityId] = useState("")

  const activitiesQuery = useQuery({
    queryKey: ["learning-page", "activities"],
    queryFn: () => listActivitiesApi(),
  })

  const registerMutation = useMutation({
    mutationFn: () => {
      if (!selectedActivityId.trim()) {
        throw new Error("请先选择活动")
      }
      if (!authUserId.trim()) {
        throw new Error("请先填写 auth_user_id")
      }
      return registerActivityApi(selectedActivityId, { auth_user_id: authUserId })
    },
    onSuccess: () => toast.success("活动报名成功"),
    onError: (e) => showGlobalError(e),
  })

  const filteredActivities = useMemo(() => {
    const all = activitiesQuery.data ?? []
    if (activeCategory === "all") return all
    const rule = categoryOptions.find((item) => item.key === activeCategory)
    if (!rule || rule.tags.length === 0) return all
    return all.filter((activity) => {
      const source = `${activity.title} ${activity.category ?? ""}`.toLowerCase()
      return rule.tags.some((tag) => source.includes(tag.toLowerCase()))
    })
  }, [activeCategory, activitiesQuery.data])

  const activityStats = useMemo(() => {
    const rows = activitiesQuery.data ?? []
    const open = rows.filter((a) => a.status === "open" || a.status === "published").length
    const full = rows.filter((a) => a.capacity && a.registered_count >= a.capacity).length
    const selected = rows.find((a) => a.activity_id === selectedActivityId)
    return {
      total: rows.length,
      filtered: filteredActivities.length,
      open,
      full,
      selectedLabel: selected ? selected.title : "未选择",
    }
  }, [activitiesQuery.data, filteredActivities.length, selectedActivityId])

  return (
    <div className="min-h-full bg-[#f5f5f5] pb-10">
      <section className="rounded-2xl bg-[linear-gradient(135deg,#4a5dc9_0%,#6b7fd9_100%)] px-5 py-7 text-white shadow-[0_18px_34px_rgba(74,93,201,0.35)] md:px-10">
        <h2 className="text-center text-2xl font-semibold tracking-wide md:text-3xl">中原火神扶阳传承学术活动</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
          {timelineItems.map((item) => (
            <div key={item.period} className="rounded-xl border border-white/30 bg-white/10 px-4 py-4 text-center backdrop-blur-sm">
              <p className="text-xs text-white/80">{item.period}</p>
              <div className="mx-auto my-2 h-3 w-3 rounded-full bg-white" />
              <p className="text-xs leading-5 md:text-sm">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#ececec] bg-white px-5 py-4 shadow-[0_8px_20px_rgba(25,33,61,0.08)] md:px-6">
        <p className="text-sm text-[#666]">流程第 4/5 步：活动中心</p>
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
            <Link to="/chuancheng/pages/course/detail" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：课程详情</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：用户中心</Link>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#ececec] bg-white px-5 py-4 shadow-[0_8px_20px_rgba(25,33,61,0.08)] md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-[#343434]">报名身份(auth_user_id)</label>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <Link
            to="/chuancheng/pages/activity/skills"
            className="inline-flex h-10 items-center rounded-full border border-[#ff6633] px-5 text-sm font-medium text-[#ff6633] hover:bg-[#fff3ed]"
          >
            技能认证
          </Link>
          <Link
            to="/chuancheng/pages/activity/aigc"
            className="inline-flex h-10 items-center rounded-full bg-[#ff6633] px-5 text-sm font-medium text-white hover:bg-[#f25f2a]"
          >
            AIGC 学习助手
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-5">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">活动总数</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{activityStats.total}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">当前筛选</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{activityStats.filtered}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">开放报名</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{activityStats.open}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">名额已满</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{activityStats.full}</p>
        </article>
        <article className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
          <p className="text-xs text-[#6b7280]">当前选择</p>
          <p className="mt-1 line-clamp-2 text-sm font-semibold text-[#1f2937]">{activityStats.selectedLabel}</p>
        </article>
      </section>

      <section className="mt-6 flex flex-col gap-5 lg:flex-row">
        <aside className="w-full rounded-2xl border border-[#ececec] bg-white p-4 shadow-[0_8px_20px_rgba(25,33,61,0.08)] lg:w-[220px] lg:self-start">
          <div className="space-y-2">
            {categoryOptions.map((category) => {
              const active = category.key === activeCategory
              return (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => setActiveCategory(category.key)}
                  className={`flex h-10 w-full items-center rounded-full px-4 text-left text-sm transition ${
                    active
                      ? "bg-[#ff6633] font-medium text-white"
                      : "bg-[#f7f7f7] text-[#3a3a3a] hover:bg-[#fff2eb] hover:text-[#ff6633]"
                  }`}
                >
                  {category.label}
                </button>
              )
            })}
          </div>
        </aside>

        <div className="flex-1 space-y-4">
          {filteredActivities.map((activity) => {
            const selected = selectedActivityId === activity.activity_id
            return (
              <article
                key={activity.activity_id}
                className="rounded-2xl border border-[#ececec] bg-white px-6 py-5 shadow-[0_8px_22px_rgba(26,35,66,0.08)] transition hover:shadow-[0_12px_28px_rgba(26,35,66,0.16)]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold leading-7 text-[#232323]">{activity.title}</h3>
                    <p className="text-sm leading-6 text-[#666]">
                      {activity.location?.trim()
                        ? `活动地点：${activity.location}`
                        : "聚焦中原火神扶阳理论与临床实践，提供直播回看、讲师答疑和学习资料。"}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#8b8b8b]">
                      <span>分类：{resolveTag(activity)}</span>
                      <span>日期：{formatDate(activity.start_at)}</span>
                      <span>
                        人数：{activity.registered_count}
                        {activity.capacity ? ` / ${activity.capacity}` : ""}
                      </span>
                      <span>状态：{activity.status}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedActivityId(activity.activity_id)}
                      className={`h-10 rounded-full px-5 text-sm font-medium transition ${
                        selected
                          ? "border border-[#ff6633] bg-[#fff0e9] text-[#ff6633]"
                          : "border border-[#dedede] bg-white text-[#555] hover:border-[#ff6633] hover:text-[#ff6633]"
                      }`}
                    >
                      {selected ? "已选择" : "选择活动"}
                    </button>
                    <button
                      type="button"
                      disabled={!selected || registerMutation.isPending}
                      onClick={() => registerMutation.mutate()}
                      className="h-10 rounded-full bg-[#ff6633] px-5 text-sm font-medium text-white transition hover:bg-[#f05d28] disabled:cursor-not-allowed disabled:bg-[#ffc1aa]"
                    >
                      {registerMutation.isPending ? "报名中..." : "立即报名"}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}

          {filteredActivities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#f0d6ca] bg-[#fff9f6] px-6 py-10 text-center text-sm text-[#ad6c54]">
              当前分类暂无活动，建议切换到“全部动态”查看。
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}

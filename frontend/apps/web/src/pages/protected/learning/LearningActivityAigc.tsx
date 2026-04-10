import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { listActivitiesApi, registerActivityApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const highlights = [
  "中原火神扶阳传承认证证书 / 脉诊技能认证",
  "中原火神扶阳学派系统培训学时证明",
  "赠送《中原火神扶阳传承理论与临床》教材及临床案例集",
]

export default function LearningActivityAigcPage() {
  const [authUserId] = useState(getAuthUserId())

  const activitiesQuery = useQuery({
    queryKey: ["learning-page", "activities"],
    queryFn: () => listActivitiesApi(),
  })

  const featuredActivity = useMemo(() => {
    const activities = activitiesQuery.data ?? []
    return (
      activities.find((item) => {
        const text = `${item.title} ${item.category ?? ""}`
        return text.includes("研修") || text.includes("传承")
      }) ?? activities[0]
    )
  }, [activitiesQuery.data])

  const registerMutation = useMutation({
    mutationFn: () => {
      if (!featuredActivity?.activity_id) {
        throw new Error("当前没有可报名活动")
      }
      if (!authUserId.trim()) {
        throw new Error("请先填写 auth_user_id")
      }
      return registerActivityApi(featuredActivity.activity_id, { auth_user_id: authUserId })
    },
    onSuccess: () => toast.success("研修班报名成功"),
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0a1929_0%,#1a2942_55%,#0f2744_100%)] text-white shadow-[0_16px_36px_rgba(8,20,39,0.45)]">
      <section className="relative px-6 py-10 md:px-12 md:py-12">
        <div className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(96,213,255,0.16)_0%,transparent_72%)]" />
        <div className="pointer-events-none absolute -right-20 -top-14 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.26)_0%,transparent_72%)]" />

        <div className="relative z-10 max-w-5xl space-y-6">
          <h2 className="text-2xl font-semibold leading-10 md:text-4xl">
            <span className="bg-[linear-gradient(135deg,#60d5ff_0%,#3b82f6_100%)] bg-clip-text text-transparent">传承经典</span>
            <span className="mx-3 text-[#73c7ff]">|</span>
            <span>中原火神扶阳传承临床应用高级研修班（第三期）</span>
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => registerMutation.mutate()}
              disabled={registerMutation.isPending || !featuredActivity}
              className="inline-flex h-11 items-center rounded-full bg-[linear-gradient(135deg,#3b82f6_0%,#2563eb_100%)] px-8 text-sm font-medium text-white shadow-[0_10px_24px_rgba(59,130,246,0.4)] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {registerMutation.isPending ? "报名提交中..." : "报名开启"}
            </button>
            <Link
              to="/chuancheng/pages/ai/botrix"
              className="inline-flex h-11 items-center rounded-full border border-white/30 px-8 text-sm font-medium text-white hover:bg-white/10"
            >
              打开知识问答
            </Link>
            <Link
              to="/chuancheng/pages/activity/list"
              className="inline-flex h-11 items-center rounded-full border border-white/25 px-8 text-sm font-medium text-[#c8dcff] hover:bg-white/10"
            >
              返回活动列表
            </Link>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm md:p-5">
            <label className="text-xs tracking-wide text-[#b5cae8]">报名身份(auth_user_id)</label>
            <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
            <p className="mt-2 text-xs text-[#9bb5d6]">
              当前关联活动：{featuredActivity ? `${featuredActivity.title} (${featuredActivity.activity_id})` : "暂无活动数据"}
            </p>
          </div>

          <div className="space-y-3">
            {highlights.map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#10b981] text-xs font-semibold text-white">
                  ✓
                </span>
                <p className="text-sm leading-6 text-[#dfeafb]">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-black/20 px-6 py-6 md:px-12">
        <h3 className="text-lg font-semibold text-white">中原火神扶阳传承平台</h3>
        <p className="mt-2 text-sm leading-6 text-[#b4c7e3]">
          基于 <span className="text-[#60d5ff]">阳主阴从理论体系</span> 与
          <span className="text-[#60d5ff]"> 脉法药三位一体</span> 的临床实践教学，支持报名、学习、认证全流程线上化。
        </p>
      </section>
    </div>
  )
}

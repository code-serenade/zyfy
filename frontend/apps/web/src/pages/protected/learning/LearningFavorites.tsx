import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  addFavoriteApi,
  deleteFavoriteApi,
  listFavoritesApi,
  type FavoriteItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const sideItems = [
  { label: "我的课程", to: "/chuancheng/pages/user/my-courses", icon: "📹" },
  { label: "我的班级", to: "/chuancheng/pages/user/class", icon: "🎓" },
  { label: "会员订阅", to: "/chuancheng/pages/user/subscription", icon: "👑" },
  { label: "我的证书", to: "/chuancheng/pages/user/certificates", icon: "📜" },
  { label: "我的收藏", to: "/chuancheng/pages/user/favorites", icon: "⭐" },
  { label: "个人设置", to: "/chuancheng/pages/user/settings", icon: "⚙️" },
]

function coverTone(type: string) {
  if (type === "course") return "from-[#ff6633] to-[#ff8855]"
  if (type === "article") return "from-[#4caf50] to-[#8bc34a]"
  if (type === "case") return "from-[#667eea] to-[#764ba2]"
  return "from-[#1890ff] to-[#40a9ff]"
}

export default function LearningFavoritesPage() {
  const [authUserId] = useState(getAuthUserId())
  const [resourceType, setResourceType] = useState("course")
  const [resourceId, setResourceId] = useState("")
  const [title, setTitle] = useState("")
  const [tab, setTab] = useState<"all" | "course" | "case">("all")
  const qc = useQueryClient()

  const workflowNotes = [
    "主流程：用户中心进入我的收藏 -> 管理收藏资产 -> 返回学习任务。",
    "建议按课程/医案分类整理收藏，便于后续复习和证据回看。",
    "当前页新增/删除收藏均走真实后端接口。",
  ]

  const favoritesQuery = useQuery({
    queryKey: ["learning-page", "favorites", authUserId],
    queryFn: () => listFavoritesApi({ auth_user_id: authUserId }),
  })

  const rows = favoritesQuery.data ?? []
  const grouped = useMemo(() => {
    const map = new Map<string, FavoriteItem[]>()
    rows.forEach((item) => {
      const key = item.resource_type || "unknown"
      const list = map.get(key) || []
      list.push(item)
      map.set(key, list)
    })
    return map
  }, [rows])

  const visible = useMemo(() => {
    if (tab === "all") return rows
    if (tab === "course") return rows.filter((i) => i.resource_type === "course")
    return rows.filter((i) => i.resource_type !== "course")
  }, [rows, tab])

  const addMutation = useMutation({
    mutationFn: () =>
      addFavoriteApi({
        auth_user_id: authUserId,
        resource_type: resourceType,
        resource_id: resourceId,
        title: title || undefined,
      }),
    onSuccess: () => {
      toast.success("已加入收藏")
      setResourceId("")
      setTitle("")
      qc.invalidateQueries({ queryKey: ["learning-page", "favorites", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const deleteMutation = useMutation({
    mutationFn: (favoriteId: string) =>
      deleteFavoriteApi(favoriteId, { auth_user_id: authUserId }),
    onSuccess: () => {
      toast.success("已取消收藏")
      qc.invalidateQueries({ queryKey: ["learning-page", "favorites", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-2xl border border-[#ececec] bg-white p-5 shadow-sm">
        <p className="text-sm text-[#666]">流程第 5/5 步：用户中心</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${idx < 4 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"}`}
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
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：用户中心主页</Link>
            <Link to="/chuancheng/index" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：完成并回首页</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <aside className="space-y-4">
          <article className="rounded-xl bg-white p-5 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#40A9FF] text-2xl text-white">藏</div>
            <p className="mt-3 text-base font-semibold text-[#333]">我的收藏</p>
            <p className="text-xs text-[#999]">当前账号：{authUserId}</p>
          </article>

          <article className="rounded-xl bg-white p-2 shadow-sm">
            {sideItems.map((item) => (
              <Link key={item.to} to={item.to} className={`mb-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm ${item.to.endsWith("/favorites") ? "bg-[#fff5f0] text-[#ff6633]" : "text-[#333] hover:bg-[#fff8f5]"}`}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </article>
        </aside>

        <main className="space-y-5">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-[#333]">我的收藏</h2>
            <p className="mt-1 text-sm text-[#666]">按课程/资料分类管理收藏内容。</p>
          </section>

          <section className="grid gap-4 md:grid-cols-4">
            <article className="rounded-xl border border-[#eadfcd] bg-white p-4 shadow-sm"><p className="text-xs text-[#777]">收藏总数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{rows.length}</p></article>
            {[...grouped.entries()].slice(0, 3).map(([key, list]) => (
              <article key={key} className="rounded-xl border border-[#eadfcd] bg-white p-4 shadow-sm"><p className="text-xs text-[#777]">{key}</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{list.length}</p></article>
            ))}
          </section>

          <section className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex gap-6 border-b border-[#e8e8e8] text-sm">
              <button type="button" onClick={() => setTab("all")} className={`relative py-3 ${tab === "all" ? "font-medium text-[#333]" : "text-[#666]"}`}>全部 ({rows.length}){tab === "all" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}</button>
              <button type="button" onClick={() => setTab("course")} className={`relative py-3 ${tab === "course" ? "font-medium text-[#333]" : "text-[#666]"}`}>理论课程 ({rows.filter((i) => i.resource_type === "course").length}){tab === "course" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}</button>
              <button type="button" onClick={() => setTab("case")} className={`relative py-3 ${tab === "case" ? "font-medium text-[#333]" : "text-[#666]"}`}>医案资料 ({rows.filter((i) => i.resource_type !== "course").length}){tab === "case" ? <span className="absolute right-1/2 bottom-0 h-[3px] w-8 translate-x-1/2 rounded bg-[#ff6633]" /> : null}</button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {visible.map((f) => (
                <article key={f.favorite_id} className="overflow-hidden rounded-lg border border-[#eee] bg-white">
                  <div className={`flex h-24 items-center justify-center bg-gradient-to-br ${coverTone(f.resource_type || "")}`}>
                    <span className="text-3xl text-white">⭐</span>
                  </div>
                  <div className="space-y-2 p-3">
                    <span className="inline-flex rounded bg-[#fff5f0] px-2 py-0.5 text-xs text-[#ff6633]">{f.resource_type || "unknown"}</span>
                    <p className="line-clamp-2 text-sm font-semibold text-[#333]">{f.title || f.resource_id}</p>
                    <p className="text-xs text-[#999]">{f.resource_id}</p>
                    <button type="button" onClick={() => deleteMutation.mutate(f.favorite_id)} className="mt-1 rounded border border-[#ddd] px-3 py-1 text-xs text-[#555]">删除</button>
                  </div>
                </article>
              ))}
              {visible.length === 0 ? <p className="text-sm text-[#888]">暂无收藏数据</p> : null}
            </div>
          </section>

          <section className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">新增收藏</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <input value={resourceType} onChange={(e) => setResourceType(e.target.value)} placeholder="类型（course/article/video）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={resourceId} onChange={(e) => setResourceId(e.target.value)} placeholder="资源编号" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="标题" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            </div>
            <button type="button" onClick={() => addMutation.mutate()} disabled={!resourceId.trim() || addMutation.isPending} className="mt-4 h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white disabled:opacity-60">新增收藏</button>
          </section>
        </main>
      </section>
    </div>
  )
}

import type { ReactNode } from "react"
import { Link } from "react-router"

type MenuEntry = { label: string; to: string; icon: string }

type ShellProps = {
  title: string
  subtitle: string
  pathname: string
  children: ReactNode
}

const menuEntries: MenuEntry[] = [
  { label: "我的课程", to: "/chuancheng/pages/user/my-courses", icon: "📹" },
  { label: "我的班级", to: "/chuancheng/pages/user/class", icon: "🎓" },
  { label: "会员订阅", to: "/chuancheng/pages/user/subscription", icon: "👑" },
  { label: "我的证书", to: "/chuancheng/pages/user/certificates", icon: "📜" },
  { label: "我的实战", to: "/chuancheng/pages/user/practice", icon: "💼" },
  { label: "错题集", to: "/chuancheng/pages/user/errors", icon: "📝" },
  { label: "待办事项", to: "/chuancheng/pages/user/todo", icon: "📅" },
  { label: "实战收益", to: "/chuancheng/pages/user/earnings", icon: "💰" },
  { label: "角色设置", to: "/chuancheng/pages/user/role-select", icon: "👤" },
]

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="space-y-4">
      <article className="rounded-xl bg-white p-5 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#40A9FF] text-2xl text-white">学</div>
        <p className="mt-3 text-base font-semibold text-[#333]">学员</p>
        <p className="text-xs text-[#999]">中原火神扶阳传承平台 · 中医学员</p>
      </article>

      <article className="rounded-xl bg-white p-2 shadow-sm">
        {menuEntries.map((entry) => {
          const active = pathname === entry.to
          return (
            <Link
              key={entry.to}
              to={entry.to}
              className={`mb-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm ${active ? "bg-[#fff5f0] text-[#ff6633]" : "text-[#333] hover:bg-[#fff8f5]"}`}
            >
              <span>{entry.icon}</span>
              <span>{entry.label}</span>
            </Link>
          )
        })}
      </article>
    </aside>
  )
}

export default function ChuanchengUserShell({ title, subtitle, pathname, children }: ShellProps) {
  const workflowNotes = [
    "主流程：活动中心完成实践后，统一在用户中心沉淀课程、证书和任务。",
    "建议优先处理待办与高频学习任务，再执行收藏、证书与收益管理。",
    "本区页面均作为流程第 5/5 步，完成后返回首页开启下一轮学习。",
  ]

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f1e2d8] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#2a2a2a]">{title}</h2>
        <p className="mt-1 text-sm text-[#666]">{subtitle}</p>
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
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：活动中心</Link>
            <Link to="/chuancheng/pages/user/center" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">回用户中心主页</Link>
            <Link to="/chuancheng/index" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：完成并回首页</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[260px_1fr]">
        <Sidebar pathname={pathname} />
        <main>{children}</main>
      </section>
    </div>
  )
}

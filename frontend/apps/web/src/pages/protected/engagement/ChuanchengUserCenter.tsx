import { Link } from "react-router"

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const USER_CENTER_KPIS = [
  { label: "累计学习时长", value: "168h", hint: "本月 +22h", tone: "border-[#ffe1d4] bg-[#fff5f0] text-[#ff6633]" },
  { label: "进行中课程", value: "3", hint: "建议优先完成 1 门", tone: "border-[#dbeafe] bg-[#eff6ff] text-[#2563eb]" },
  { label: "可申领证书", value: "3", hint: "技能与课程已达标", tone: "border-[#dcfce7] bg-[#f0fdf4] text-[#15803d]" },
  { label: "待办事项", value: "4", hint: "含 2 项高优先级", tone: "border-[#fee2e2] bg-[#fff1f2] text-[#be123c]" },
]

const QUICK_ENTRIES = [
  { label: "我的课程", to: "/chuancheng/pages/user/my-courses", icon: "📹", desc: "继续上次学习进度" },
  { label: "我的班级", to: "/chuancheng/pages/user/class", icon: "🎓", desc: "查看班级通知与安排" },
  { label: "我的证书", to: "/chuancheng/pages/user/certificates", icon: "📜", desc: "申领与下载证书" },
  { label: "待办事项", to: "/chuancheng/pages/user/todo", icon: "📅", desc: "高优先级任务提醒" },
  { label: "消息中心", to: "/chuancheng/pages/message/list", icon: "💬", desc: "查看公告与反馈" },
  { label: "积分商城", to: "/chuancheng/pages/mall/index", icon: "🛍️", desc: "积分兑换权益商品" },
]

export default function ChuanchengUserCenterPage() {
  const workflowNotes = [
    "主流程：活动中心完成实践 -> 用户中心管理学习资产与任务。",
    "优先处理高优先级待办，再推进证书申领与课程复习。",
    "完成后返回传承首页继续下一轮学习。",
  ]

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f1e2d8] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#2a2a2a]">用户中心</h2>
            <p className="mt-1 text-sm text-[#666]">流程第 5/5 步：学习资产与个人任务管理</p>
          </div>
          <div className="rounded-full border border-[#ffd8c8] bg-[#fff5f0] px-4 py-1.5 text-xs text-[#ff6633]">原型对齐中 · 资产面板增强版</div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span key={step} className={`rounded-full border px-3 py-1 ${idx < 4 ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]" : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"}`}>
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
            <Link to="/chuancheng/index" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：完成并回首页</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {USER_CENTER_KPIS.map((kpi) => (
          <article key={kpi.label} className={`rounded-xl border p-4 ${kpi.tone}`}>
            <p className="text-xs">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold">{kpi.value}</p>
            <p className="mt-1 text-xs opacity-90">{kpi.hint}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {QUICK_ENTRIES.map((item) => (
          <Link key={item.to} to={item.to} className="group rounded-xl border border-[#e5e7eb] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#ffd8c8] hover:bg-[#fffaf7]">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs text-[#999]">进入</span>
            </div>
            <p className="mt-3 text-base font-semibold text-[#333]">{item.label}</p>
            <p className="mt-1 text-xs text-[#666]">{item.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  )
}

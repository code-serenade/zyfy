import { Link } from "react-router"

const ITEMS = [
  { to: "/engagement/mall", label: "积分商城", desc: "积分余额、商品列表、积分下单", tag: "MALL", tone: "from-amber-500 to-orange-600" },
  { to: "/engagement/messages-feedback", label: "消息与反馈", desc: "站内消息、意见反馈、常见问题", tag: "FEEDBACK", tone: "from-blue-500 to-indigo-600" },
]

export default function EngagementHubPage() {
  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">ENGAGEMENT HUB</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">互动中心总览</h2>
        <p className="mt-2 text-sm text-[#666]">管理积分权益、商城兑换、消息触达与反馈闭环。</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">功能模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{ITEMS.length}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">运营目标</p><p className="mt-1 text-2xl font-black text-[#1f2937]">用户留存提升</p></article>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {ITEMS.map((item) => (
          <Link key={item.to} to={item.to} className="group rounded-2xl border border-[#eadfcd] bg-white/95 p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-[#efe2c8] bg-[#fffbf3] px-3 py-1 text-xs text-[#7d6a46]">{item.tag}</span>
              <span className={`h-10 w-10 rounded-full bg-gradient-to-br ${item.tone}`} />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#2a2a2a]">{item.label}</h3>
            <p className="mt-2 text-sm text-[#666]">{item.desc}</p>
            <p className="mt-4 text-sm font-semibold text-[#8b1a1a]">进入模块 →</p>
          </Link>
        ))}
      </section>
    </div>
  )
}

import { Link } from "react-router"

const MODES = [
  {
    key: "online",
    title: "在线接诊模式",
    desc: "面向线上问诊、视频沟通、远程辨证与处方流转。",
    to: "/yisheng/patient-requests",
    tone: "from-[#8b1a1a] to-[#c2410c]",
    tips: ["实时接收患者申请", "支持视频问诊与聊天", "诊断后可直接开方"],
  },
  {
    key: "offline",
    title: "门诊管理模式",
    desc: "面向到院患者分诊、病历查看、药房发药协作。",
    to: "/yisheng/triage-station",
    tone: "from-[#1d4ed8] to-[#2563eb]",
    tips: ["优先处理到院排队", "支持病程详情联动", "发药环节一体管理"],
  },
]

export default function YishengModeSelectPage() {
  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">MODE SELECT</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">医生工作模式选择</h2>
        <p className="mt-2 text-sm text-[#666]">根据当前场景选择接诊模式，系统会跳转到对应工作台流程。</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/yisheng/index" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">返回首页</Link>
          <Link to="/yisheng/patient-requests" className="inline-flex h-9 items-center rounded-md bg-[#8b1a1a] px-3 text-sm text-white">直接进入申请列表</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {MODES.map((mode) => (
          <article key={mode.key} className="overflow-hidden rounded-2xl border border-[#e7d8c8] bg-white shadow-lg">
            <div className={`bg-gradient-to-br ${mode.tone} p-6 text-white`}>
              <h3 className="text-2xl font-semibold">{mode.title}</h3>
              <p className="mt-2 text-sm text-white/90">{mode.desc}</p>
            </div>
            <div className="space-y-3 p-5">
              {mode.tips.map((tip) => (
                <p key={tip} className="rounded-lg bg-[#fff9f3] px-3 py-2 text-sm text-[#7c2d12]">{tip}</p>
              ))}
              <Link to={mode.to} className="inline-flex h-10 items-center rounded-lg bg-[#111827] px-4 text-sm text-white">进入该模式</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4 text-sm text-[#92400e]">
        义诊模式按你的要求不开发；这里仅保留医生主系统在线/门诊两种工作入口。
      </section>
    </div>
  )
}

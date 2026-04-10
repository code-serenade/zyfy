import { Link } from "react-router"

const ITEMS = [
  { to: "/medical/appointments", label: "预约联调", desc: "医生排班、患者预约、医生预约处理", tag: "APPOINTMENT" },
  { to: "/medical/courses-consultations", label: "病程与诊疗", desc: "病程创建、病程列表、诊疗记录", tag: "COURSE" },
  { to: "/medical/prescription-delivery", label: "处方用药配送", desc: "处方创建、确认、配送状态", tag: "PRESCRIPTION" },
  { to: "/medical/chat", label: "医患聊天", desc: "会话创建、消息发送、消息已读", tag: "CHAT" },
  { to: "/medical/assets-reports", label: "资料与报告", desc: "舌象上传、井穴自测、病程报告", tag: "REPORT" },
]

export default function MedicalHubPage() {
  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">MEDICAL FLOW HUB</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">就医主链总览</h2>
        <p className="mt-2 text-sm text-[#666]">主链路模块联调入口，覆盖预约、问诊、处方、配送、沟通与报告。</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((item) => (
          <Link key={item.to} to={item.to} className="rounded-2xl border border-[#eadfcd] bg-white/95 p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <span className="rounded-full border border-[#efe2c8] bg-[#fffbf3] px-2 py-1 text-xs text-[#7d6a46]">{item.tag}</span>
            <h3 className="mt-3 text-lg font-bold text-[#2a2a2a]">{item.label}</h3>
            <p className="mt-2 text-sm text-[#666]">{item.desc}</p>
            <p className="mt-3 text-sm font-semibold text-[#8b1a1a]">进入模块 →</p>
          </Link>
        ))}
      </section>
    </div>
  )
}

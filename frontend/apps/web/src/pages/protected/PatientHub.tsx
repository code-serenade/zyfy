import { useMemo, useState } from "react"
import { Link } from "react-router"
import { getAuthUserId } from "@/utils/authUser"

const ITEMS = [
  { to: "/patient/appointments", label: "预约挂号", desc: "医生选择、预约创建与预约列表" },
  { to: "/patient/my-appointments", label: "我的预约", desc: "预约列表与处理状态" },
  { to: "/patient/my-checkin-status", label: "我的候诊", desc: "候诊状态与排队进度" },
  { to: "/patient/prescriptions", label: "处方与用药", desc: "处方确认、配送方式、用药打卡" },
  { to: "/patient/medication-reminders", label: "用药提醒", desc: "提醒计划、打卡与历史" },
  { to: "/patient/tongue-upload", label: "舌象上传", desc: "舌图采集与结构化录入" },
  { to: "/patient/well-points-self-test", label: "井穴自测", desc: "井穴评分与对比" },
  { to: "/patient/chat", label: "医患沟通", desc: "会话列表、消息收发" },
  { to: "/patient/courses-reports", label: "病程与报告", desc: "病程进度与报告时间线" },
  { to: "/patient/my-consultation-status", label: "问诊进度", desc: "问诊阶段与当前状态" },
  { to: "/patient/my-courses", label: "我的疗程", desc: "病程汇总与疗效变化" },
  { to: "/patient/my-profile", label: "个人资料", desc: "个人档案与资料维护" },
]

export default function PatientHubPage() {
  const [authUserId] = useState(getAuthUserId())
  const groups = useMemo(() => ({ total: ITEMS.length, care: 7, archive: 3 }), [])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">PATIENT HUB</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">患者工作台总览</h2>
        <p className="mt-2 text-sm text-[#666]">患者端模块入口，覆盖预约、问诊、处方、健康数据与个人档案。</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#e8dcc2] bg-[#fffaf1] px-3 py-2 text-xs text-[#7a5c44]">当前账号 <span className="rounded bg-[#f5e7cf] px-2 py-0.5 font-medium text-[#5a3f2f]">{authUserId}</span></p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">总模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.total}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">就医模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.care}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">档案模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.archive}</p></article>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((item) => (
          <Link key={item.to} to={item.to} className="rounded-2xl border border-[#eadfcd] bg-white/95 p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <h3 className="text-lg font-bold text-[#2a2a2a]">{item.label}</h3>
            <p className="mt-2 text-sm text-[#666]">{item.desc}</p>
            <p className="mt-3 text-sm font-semibold text-[#8b1a1a]">进入模块 →</p>
          </Link>
        ))}
      </section>
    </div>
  )
}

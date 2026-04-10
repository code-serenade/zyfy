import { useMemo, useState } from "react"
import { Link } from "react-router"
import { getAuthUserId } from "@/utils/authUser"

const ITEMS = [
  { to: "/doctor/appointments", label: "预约处理", desc: "预约状态维护与分诊流转" },
  { to: "/doctor/patients-list", label: "患者列表", desc: "患者分组、病程摘要、快捷进入" },
  { to: "/doctor/patient-detail", label: "患者详情", desc: "预约/病程/诊疗聚合视图" },
  { to: "/doctor/courses", label: "病程管理", desc: "新建病程、筛选病程、流程衔接" },
  { to: "/doctor/diagnosis", label: "诊断分析", desc: "诊疗记录创建与历史回看" },
  { to: "/doctor/follow-up", label: "复诊随访", desc: "复诊状态维护与跟进记录" },
  { to: "/doctor/prescription", label: "处方管理", desc: "处方录入、药味明细、流程跳转" },
  { to: "/doctor/consultations", label: "诊疗开方", desc: "诊疗与处方联动处理" },
  { to: "/doctor/pharmacy-management", label: "药房管理", desc: "煎药订单与状态流转" },
  { to: "/doctor/drugstore-management", label: "药店管理", desc: "配药订单与状态流转" },
]

export default function DoctorHubPage() {
  const [authUserId] = useState(getAuthUserId())
  const groups = useMemo(() => ({ total: ITEMS.length, clinical: 6, order: 2 }), [])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8c7a58]">DOCTOR HUB</p>
        <h2 className="mt-2 text-3xl font-bold text-[#8b1a1a]">医生工作台总览</h2>
        <p className="mt-2 text-sm text-[#666]">医生端模块入口，覆盖从预约接诊到处方配送全链路。</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#e8dcc2] bg-[#fffaf1] px-3 py-2 text-xs text-[#7a5c44]">当前账号 <span className="rounded bg-[#f5e7cf] px-2 py-0.5 font-medium text-[#5a3f2f]">{authUserId}</span></p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">总模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.total}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">诊疗模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.clinical}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">订单模块</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{groups.order}</p></article>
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

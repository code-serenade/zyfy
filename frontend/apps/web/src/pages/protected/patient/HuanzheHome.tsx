import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  listPatientAppointmentsApi,
  listPatientDeliveryOrdersApi,
  listPatientPrescriptionsApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const quickEntries = [
  { title: "医生列表", to: "/huanzhe/doctors-list", desc: "查看医生简介、擅长方向、出诊安排", tag: "预约" },
  { title: "在线问诊申请", to: "/huanzhe/consultation-apply", desc: "填写主诉与问诊信息，提交接诊申请", tag: "问诊" },
  { title: "医患沟通", to: "/huanzhe/patient-chat", desc: "按病程查看医生消息与复诊建议", tag: "沟通" },
  { title: "查看处方", to: "/huanzhe/view-prescription", desc: "处方明细、服药建议、支付状态", tag: "处方" },
  { title: "配送追踪", to: "/huanzhe/medication-delivery", desc: "煎药/发货/签收进度实时更新", tag: "配送" },
  { title: "个人时间线", to: "/huanzhe/personal-timeline", desc: "预约、问诊、处方、复诊全流程记录", tag: "记录" },
]

const personalEntries = [
  { title: "个人档案", to: "/huanzhe/my-profile", desc: "基础信息与健康画像" },
  { title: "用药提醒", to: "/huanzhe/medication-reminders", desc: "服药计划与提醒记录" },
  { title: "在线客服", to: "/huanzhe/customer-service", desc: "咨询物流、问诊与售后问题" },
  { title: "意见反馈", to: "/huanzhe/feedback", desc: "提交体验问题与优化建议" },
]

const timelineSteps = ["提交问诊", "医生接诊", "完成诊断", "处方支付", "药品配送", "用药随访"]

const topActions = [
  { label: "发起问诊", to: "/huanzhe/consultation-apply" },
  { label: "进入沟通", to: "/huanzhe/patient-chat" },
  { label: "查看处方", to: "/huanzhe/view-prescription" },
  { label: "配送追踪", to: "/huanzhe/medication-delivery" },
]

export default function HuanzheHomePage() {
  const [authUserId] = useState(getAuthUserId())

  const appointmentQuery = useQuery({
    queryKey: ["huanzhe", "home", "appointments", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  const prescriptionQuery = useQuery({
    queryKey: ["huanzhe", "home", "prescriptions", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientPrescriptionsApi({ auth_user_id: authUserId }),
  })

  const deliveryQuery = useQuery({
    queryKey: ["huanzhe", "home", "delivery", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listPatientDeliveryOrdersApi({ auth_user_id: authUserId }),
  })

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long",
      }),
    []
  )

  const appointmentStats = useMemo(() => {
    const rows = appointmentQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((x) => x.status === "pending").length,
      confirmed: rows.filter((x) => x.status === "confirmed").length,
      completed: rows.filter((x) => x.status === "completed").length,
    }
  }, [appointmentQuery.data])

  const prescriptionStats = useMemo(() => {
    const rows = prescriptionQuery.data ?? []
    return {
      total: rows.length,
      issued: rows.filter((x) => x.status === "issued").length,
      accepted: rows.filter((x) => x.status === "accepted").length,
    }
  }, [prescriptionQuery.data])

  const deliveryStats = useMemo(() => {
    const rows = deliveryQuery.data ?? []
    return {
      total: rows.length,
      processing: rows.filter((x) => x.status === "processing").length,
      shipped: rows.filter((x) => x.status === "shipped").length,
      received: rows.filter((x) => x.status === "received").length,
    }
  }, [deliveryQuery.data])

  const reminders = useMemo(() => {
    const rows = [
      {
        title: "待确认问诊",
        value: `${appointmentStats.pending + appointmentStats.confirmed} 条`,
        tone: "bg-[#fff7eb] border-[#f2d3ac] text-[#9a5f16]",
        desc: "建议先在“我的预约”确认当前问诊状态。",
      },
      {
        title: "待确认处方",
        value: `${prescriptionStats.issued} 张`,
        tone: "bg-[#eef6ff] border-[#cfe0ff] text-[#2d5fb7]",
        desc: "有新处方时，优先进入“查看处方”确认。",
      },
      {
        title: "配送进行中",
        value: `${deliveryStats.processing + deliveryStats.shipped} 单`,
        tone: "bg-[#ecfff4] border-[#b9e7cb] text-[#1f7a4b]",
        desc: "关注煎药与运输节点，避免漏收提醒。",
      },
    ]

    return rows
  }, [appointmentStats.confirmed, appointmentStats.pending, deliveryStats.processing, deliveryStats.shipped, prescriptionStats.issued])

  const latestAppointments = (appointmentQuery.data ?? []).slice(0, 6)

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-[#efcfb9] bg-[linear-gradient(132deg,#8b1a1a_0%,#c1442e_45%,#e2b056_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">PATIENT DASHBOARD</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">中原火神患者服务中心</h2>
        <p className="mt-2 text-sm text-white/90">{todayLabel}</p>
        <p className="mt-3 max-w-3xl text-sm text-white/92 md:text-base">
          覆盖“医生选择 → 问诊申请 → 医患沟通 → 处方查看 → 配送追踪 → 随访复诊”全流程。
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-3 py-2 text-xs text-white/90">
          <span>当前账号</span>
          <span className="rounded bg-white/20 px-2 py-0.5 font-medium">{authUserId}</span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {timelineSteps.map((step) => (
            <span key={step} className="rounded-full border border-white/35 bg-white/12 px-3 py-1 text-xs text-white/95">
              {step}
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {topActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="rounded-full border border-white/40 bg-white px-4 py-1.5 text-xs font-medium text-[#8b1a1a] transition hover:bg-[#fff4ea]"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#7b6f66]">预约总数</p>
          <p className="mt-2 text-3xl font-semibold text-[#2a2a2a]">{appointmentStats.total}</p>
          <p className="mt-2 text-xs text-[#9b8a7d]">待确认 {appointmentStats.pending} · 已确认 {appointmentStats.confirmed}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#7b6f66]">处方管理</p>
          <p className="mt-2 text-3xl font-semibold text-[#2a2a2a]">{prescriptionStats.total}</p>
          <p className="mt-2 text-xs text-[#9b8a7d]">待接收 {prescriptionStats.issued} · 已接收 {prescriptionStats.accepted}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#7b6f66]">配送进度</p>
          <p className="mt-2 text-3xl font-semibold text-[#2a2a2a]">{deliveryStats.total}</p>
          <p className="mt-2 text-xs text-[#9b8a7d]">处理中 {deliveryStats.processing} · 在途 {deliveryStats.shipped}</p>
        </article>
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#7b6f66]">已完成服务</p>
          <p className="mt-2 text-3xl font-semibold text-[#2a2a2a]">{appointmentStats.completed + deliveryStats.received}</p>
          <p className="mt-2 text-xs text-[#9b8a7d]">完成问诊 {appointmentStats.completed} · 签收 {deliveryStats.received}</p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">今日提醒</h3>
          <div className="mt-4 space-y-3">
            {reminders.map((item) => (
              <div key={item.title} className={`rounded-xl border p-3 ${item.tone}`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold">{item.value}</span>
                </div>
                <p className="mt-1 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">当前建议操作</h3>
          <div className="mt-4 space-y-2 text-sm text-[#5a4c43]">
            <p className="rounded-lg bg-[#fff7ef] px-3 py-2">1. 先在“医生列表”确认接诊医生，再发起问诊申请。</p>
            <p className="rounded-lg bg-[#fff7ef] px-3 py-2">2. 问诊中优先在“医患沟通”查看医生反馈，避免遗漏复诊提醒。</p>
            <p className="rounded-lg bg-[#fff7ef] px-3 py-2">3. 处方完成后进入“配送追踪”查看煎药与发货状态。</p>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2f241d]">最近预约记录</h3>
            <Link to="/huanzhe/my-appointments" className="text-sm text-[#8b1a1a] hover:underline">查看全部</Link>
          </div>
          <div className="mt-4 space-y-2">
            {latestAppointments.map((row) => (
              <div key={row.appointment_id} className="rounded-lg border border-[#f5e8da] bg-[#fffaf6] p-3 text-sm text-[#57493f]">
                <p className="font-medium text-[#3f3128]">{row.appointment_id}</p>
                <p className="mt-1 text-xs">{row.appointment_date} {row.appointment_time} · 状态 {row.status}</p>
              </div>
            ))}
            {latestAppointments.length === 0 ? <p className="text-sm text-[#8d7c70]">暂无预约数据</p> : null}
          </div>
        </article>

        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">个人中心</h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {personalEntries.map((item) => (
              <Link key={item.title} to={item.to} className="rounded-lg border border-[#f2e4d7] bg-[#fffaf6] px-3 py-3 transition hover:bg-white">
                <p className="text-sm font-semibold text-[#3f3128]">{item.title}</p>
                <p className="mt-1 text-xs text-[#7d6e63]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quickEntries.map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="group rounded-xl border border-[#f0e3d5] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#e6c5a8] hover:bg-[#fffbf8]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#2f241d] transition group-hover:text-[#8b1a1a]">{item.title}</h3>
              <span className="rounded-full bg-[#fff2ea] px-2.5 py-1 text-[11px] text-[#a3542d]">{item.tag}</span>
            </div>
            <p className="mt-2 text-sm text-[#6f6157]">{item.desc}</p>
            <p className="mt-4 text-xs font-medium tracking-[0.08em] text-[#a86d4f]">立即进入</p>
          </Link>
        ))}
      </section>
    </div>
  )
}

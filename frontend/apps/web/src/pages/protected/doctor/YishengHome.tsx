import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listDoctorAppointmentsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const quickActions = [
  { label: "进入接诊台", to: "/yisheng/patient-requests" },
  { label: "录入问诊单", to: "/yisheng/patient-info" },
  { label: "开始视频问诊", to: "/yisheng/video-consultation" },
  { label: "处方管理", to: "/yisheng/prescription" },
]

const coreEntries = [
  {
    title: "完整诊疗流程",
    to: "/yisheng/patient-info",
    desc: "问诊单录入 -> 舌脉采集 -> 综合诊断 -> 处方生成",
    badge: "主流程",
  },
  { title: "患者请求", to: "/yisheng/patient-requests", desc: "接诊申请处理与快速分流", badge: "接诊" },
  { title: "患者管理", to: "/yisheng/patients-list", desc: "患者档案与病程状态管理", badge: "档案" },
  { title: "视频问诊", to: "/yisheng/video-consultation", desc: "远程问诊与在线沟通", badge: "远程" },
  { title: "舌诊系统", to: "/yisheng/tongue-diagnosis", desc: "舌象采集与特征分析", badge: "舌诊" },
  { title: "脉诊系统", to: "/yisheng/pulse-diagnosis", desc: "脉诊模板与辨证参考", badge: "脉诊" },
  { title: "综合诊断", to: "/yisheng/diagnosis", desc: "病机归纳与治则建议", badge: "诊断" },
  { title: "处方管理", to: "/yisheng/prescription", desc: "处方拟定、审核、归档", badge: "处方" },
  { title: "随访复诊", to: "/yisheng/follow-up", desc: "病程追踪与复诊安排", badge: "随访" },
]

export default function YishengHomePage() {
  const [authUserId] = useState(getAuthUserId())

  const appointmentQuery = useQuery({
    queryKey: ["yisheng", "home", "appointments", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const courseQuery = useQuery({
    queryKey: ["yisheng", "home", "courses", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const today = new Date().toISOString().slice(0, 10)

  const appointmentStats = useMemo(() => {
    const rows = appointmentQuery.data ?? []
    return {
      total: rows.length,
      pending: rows.filter((x) => x.status === "pending").length,
      confirmed: rows.filter((x) => x.status === "confirmed").length,
      completed: rows.filter((x) => x.status === "completed").length,
      todayCount: rows.filter((x) => x.appointment_date === today).length,
      onlineCount: rows.filter((x) => x.mode === "online").length,
      offlineCount: rows.filter((x) => x.mode === "offline").length,
    }
  }, [appointmentQuery.data, today])

  const courseStats = useMemo(() => {
    const rows = courseQuery.data ?? []
    const uniquePatients = new Set(rows.map((x) => x.patient_id).filter(Boolean))
    return {
      total: rows.length,
      active: rows.filter((x) => x.status === "active").length,
      completed: rows.filter((x) => x.status === "completed").length,
      totalPatients: uniquePatients.size,
    }
  }, [courseQuery.data])

  const todoItems = useMemo(() => {
    const rows = appointmentQuery.data ?? []
    const pending = rows
      .filter((x) => x.status === "pending")
      .slice(0, 6)
      .map((x) => ({
        id: x.appointment_id,
        label: `待确认预约 ${x.appointment_date} ${x.appointment_time}`,
        detail: `患者 ${x.patient_id}`,
        to: "/yisheng/patient-requests",
      }))

    if (pending.length > 0) return pending

    return [
      {
        id: "default-review",
        label: "当前无待确认预约",
        detail: "可进入综合诊断页查看在诊患者病程",
        to: "/yisheng/diagnosis",
      },
    ]
  }, [appointmentQuery.data])

  const methodCards = useMemo(() => {
    const total = appointmentStats.total || 1
    const onlineRatio = Math.round((appointmentStats.onlineCount / total) * 100)
    const offlineRatio = Math.max(100 - onlineRatio, 0)
    return [
      {
        title: "视频问诊",
        desc: "三句话问诊法 + 主诉结构化采集",
        value: `${appointmentStats.onlineCount} 例`,
        ratio: `${onlineRatio}%`,
        tone: "border-[#cfe0ff] bg-[#eef4ff] text-[#2a5db8]",
      },
      {
        title: "线下面诊",
        desc: "舌脉合参 + 井穴热感辨证",
        value: `${appointmentStats.offlineCount} 例`,
        ratio: `${offlineRatio}%`,
        tone: "border-[#f3d7c8] bg-[#fff4ec] text-[#9a4b2b]",
      },
      {
        title: "病程随访",
        desc: "复诊调方 + 用药反馈闭环",
        value: `${courseStats.active} 条`,
        ratio: `${courseStats.totalPatients} 位患者`,
        tone: "border-[#cfe7d7] bg-[#eef9f2] text-[#286f46]",
      },
    ]
  }, [appointmentStats.offlineCount, appointmentStats.onlineCount, appointmentStats.total, courseStats.active, courseStats.totalPatients])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#d8c1b7] bg-[linear-gradient(132deg,#5e1111_0%,#8b1a1a_45%,#c26b2d_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/85">DOCTOR WORKBENCH</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">医生工作台</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">中原火神扶阳诊疗工具 · 今日接诊日期 {today}</p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs text-white/90">
          <span>当前账号</span>
          <span className="rounded bg-white/20 px-2 py-0.5 font-medium">{authUserId}</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1">待处理预约 {appointmentStats.pending}</span>
          <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1">今日接诊 {appointmentStats.todayCount}</span>
          <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1">在诊病程 {courseStats.active}</span>
          <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1">累计患者 {courseStats.totalPatients}</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="rounded-full border border-white/35 bg-white px-4 py-1.5 text-xs font-medium text-[#7f1d1d] transition hover:bg-[#fff6f0]"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-[#edd9cf] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#73645b]">预约总量</p>
          <p className="mt-2 text-3xl font-semibold text-[#2f241d]">{appointmentStats.total}</p>
          <p className="mt-2 text-xs text-[#9a887d]">已确认 {appointmentStats.confirmed} · 已完成 {appointmentStats.completed}</p>
        </article>
        <article className="rounded-xl border border-[#edd9cf] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#73645b]">待接诊</p>
          <p className="mt-2 text-3xl font-semibold text-[#7f1d1d]">{appointmentStats.pending}</p>
          <p className="mt-2 text-xs text-[#9a887d]">优先处理当天挂号与复诊请求</p>
        </article>
        <article className="rounded-xl border border-[#edd9cf] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#73645b]">在诊病程</p>
          <p className="mt-2 text-3xl font-semibold text-[#2f241d]">{courseStats.active}</p>
          <p className="mt-2 text-xs text-[#9a887d]">病程总数 {courseStats.total} · 完成 {courseStats.completed}</p>
        </article>
        <article className="rounded-xl border border-[#edd9cf] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#73645b]">服务患者</p>
          <p className="mt-2 text-3xl font-semibold text-[#2f241d]">{courseStats.totalPatients}</p>
          <p className="mt-2 text-xs text-[#9a887d]">患者维度统计（去重）</p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        {methodCards.map((item) => (
          <article key={item.title} className={`rounded-xl border p-5 ${item.tone}`}>
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="mt-1 text-xs opacity-90">{item.desc}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-2xl font-semibold">{item.value}</span>
              <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold">{item.ratio}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#2f241d]">今日待办</h3>
            <span className="rounded-full bg-[#8b1a1a] px-3 py-1 text-xs text-white">{todoItems.length}</span>
          </div>
          <div className="space-y-2">
            {todoItems.map((todo) => (
              <Link
                key={todo.id}
                to={todo.to}
                className="block rounded-lg border border-[#f1e3da] bg-[#fffaf7] p-3 transition hover:border-[#e2baa7] hover:bg-[#fff5ef]"
              >
                <p className="font-medium text-[#3c302a]">{todo.label}</p>
                <p className="mt-1 text-xs text-[#7a675b]">{todo.detail}</p>
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">接诊建议</h3>
          <div className="mt-4 space-y-2 text-sm text-[#5f4e43]">
            <p className="rounded-lg bg-[#fff7f2] px-3 py-2">1. 优先处理待确认预约，避免患者等待超时。</p>
            <p className="rounded-lg bg-[#fff7f2] px-3 py-2">2. 首诊先完成问诊单，再进入舌诊/脉诊页面。</p>
            <p className="rounded-lg bg-[#fff7f2] px-3 py-2">3. 处方开立后同步发送用药与复诊提醒。</p>
          </div>
        </article>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#2f241d]">核心功能入口</h3>
          <Link to="/yisheng/patient-requests" className="text-sm text-[#8b1a1a] hover:underline">进入接诊中心</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {coreEntries.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group rounded-xl border border-[#edd9cf] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#dcb39f] hover:bg-[#fffaf7]"
            >
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-lg font-semibold text-[#2f241d] group-hover:text-[#7f1d1d]">{item.title}</h4>
                <span className="rounded-full bg-[#f8ece6] px-2.5 py-1 text-xs text-[#8b4a2f]">{item.badge}</span>
              </div>
              <p className="text-sm text-[#6f6157]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

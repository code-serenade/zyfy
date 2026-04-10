import { useMemo, useState } from "react"
import { Link } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getAdminDashboardStatisticsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const quickActions = [
  { label: "医生管理", to: "/guanli/admin-doctors" },
  { label: "患者管理", to: "/guanli/admin-patients" },
  { label: "病案管理", to: "/guanli/admin-records" },
  { label: "药房订单", to: "/guanli/admin-pharmacy-orders" },
]

const modules = [
  { title: "医生管理", to: "/guanli/admin-doctors", desc: "账号状态、执业信息、工作负荷", tag: "账号" },
  { title: "患者管理", to: "/guanli/admin-patients", desc: "患者档案、病程状态、就诊轨迹", tag: "档案" },
  { title: "病案管理", to: "/guanli/admin-records", desc: "病案检索、详情审查、异常跟踪", tag: "病案" },
  { title: "诊所管理", to: "/guanli/admin-clinics", desc: "机构档案、开通状态、合作信息", tag: "机构" },
  { title: "订阅管理", to: "/guanli/admin-subscriptions", desc: "套餐状态、续费进度、停用控制", tag: "订阅" },
  { title: "批量导入", to: "/guanli/admin-batch-import", desc: "医生/患者/处方数据批量导入", tag: "导入" },
  { title: "药房订单", to: "/guanli/admin-pharmacy-orders", desc: "煎药订单处理进度与异常", tag: "药房" },
  { title: "药店订单", to: "/guanli/admin-drugstore-orders", desc: "配送订单履约与签收状态", tag: "药店" },
]

const statusToneMap: Record<string, string> = {
  created: "bg-[#eef4ff] text-[#335fb0]",
  processing: "bg-[#fff4e7] text-[#9e5f14]",
  delivering: "bg-[#edf9ff] text-[#1f6f95]",
  delivered: "bg-[#edf9f1] text-[#246b45]",
  cancelled: "bg-[#f3f4f6] text-[#6b7280]",
}

const statusLabelMap: Record<string, string> = {
  created: "待创建",
  processing: "处理中",
  delivering: "配送中",
  delivered: "已送达",
  cancelled: "已取消",
}

export default function GuanliHomePage() {
  const [authUserId] = useState(getAuthUserId())

  const dashboardQuery = useQuery({
    queryKey: ["guanli", "dashboard", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => getAdminDashboardStatisticsApi({ auth_user_id: authUserId }),
  })

  const cards = useMemo(
    () => [
      { label: "总患者", value: dashboardQuery.data?.total_patients ?? 0, helper: "平台累计患者规模" },
      { label: "总医生", value: dashboardQuery.data?.total_doctors ?? 0, helper: "已开通医生账号" },
      { label: "进行中病程", value: dashboardQuery.data?.active_courses ?? 0, helper: "当前活跃病程数量" },
      { label: "待处理预约", value: dashboardQuery.data?.pending_appointments ?? 0, helper: "需尽快分配与确认" },
    ],
    [dashboardQuery.data]
  )

  const distribution = useMemo(() => {
    const rows = dashboardQuery.data?.delivery_status_distribution ?? []
    const total = rows.reduce((sum, row) => sum + row.count, 0) || 1
    return rows
      .map((row) => ({
        ...row,
        ratio: Math.round((row.count / total) * 100),
        label: statusLabelMap[row.status] ?? row.status,
        tone: statusToneMap[row.status] ?? "bg-[#eef2f7] text-[#4b5563]",
      }))
      .sort((a, b) => b.count - a.count)
  }, [dashboardQuery.data?.delivery_status_distribution])

  const operationInsight = useMemo(() => {
    const pending = dashboardQuery.data?.pending_appointments ?? 0
    const activeCourses = dashboardQuery.data?.active_courses ?? 0
    const totalDoctors = dashboardQuery.data?.total_doctors ?? 1
    const loadPerDoctor = Math.round((activeCourses / totalDoctors) * 10) / 10
    return {
      pendingLevel: pending >= 15 ? "高" : pending >= 8 ? "中" : "低",
      loadPerDoctor,
      completedRatio:
        distribution.find((x) => x.status === "delivered")?.ratio ?? 0,
    }
  }, [dashboardQuery.data?.active_courses, dashboardQuery.data?.pending_appointments, dashboardQuery.data?.total_doctors, distribution])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#d6deec] bg-[linear-gradient(132deg,#111827_0%,#1f2937_45%,#334155_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/85">ADMIN OPERATION CENTER</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">管理端运营中枢</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">统一监控医生、患者、病案、订单与订阅业务状态。</p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-xs text-white/90">
          <span>当前账号</span>
          <span className="rounded bg-white/20 px-2 py-0.5 font-medium">{authUserId}</span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="rounded-full border border-white/35 bg-white px-4 py-1.5 text-xs font-medium text-[#1f2937] transition hover:bg-[#e5ebf5]"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <article key={c.label} className="rounded-xl border border-[#dde3ef] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#637082]">{c.label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#1f2937]">{c.value}</p>
            <p className="mt-2 text-xs text-[#8a95a6]">{c.helper}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <article className="rounded-xl border border-[#dce4f1] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#607086]">待处理压力</p>
          <p className="mt-2 text-3xl font-semibold text-[#1f2937]">{operationInsight.pendingLevel}</p>
          <p className="mt-2 text-xs text-[#8a95a6]">基于当前待处理预约数量动态评估</p>
        </article>
        <article className="rounded-xl border border-[#dce4f1] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#607086]">人均在诊病程</p>
          <p className="mt-2 text-3xl font-semibold text-[#1f2937]">{operationInsight.loadPerDoctor}</p>
          <p className="mt-2 text-xs text-[#8a95a6]">活跃病程 / 医生总数</p>
        </article>
        <article className="rounded-xl border border-[#dce4f1] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#607086]">订单完结占比</p>
          <p className="mt-2 text-3xl font-semibold text-[#1f2937]">{operationInsight.completedRatio}%</p>
          <p className="mt-2 text-xs text-[#8a95a6]">配送状态中“已送达”占比</p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-xl border border-[#dde3ef] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#1f2937]">核心模块</h3>
            <Link to="/guanli/admin-records" className="text-sm text-[#1d4ed8] hover:underline">查看病案总览</Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                className="group rounded-lg border border-[#e7ecf5] bg-[#f8fafc] p-4 transition hover:-translate-y-0.5 hover:border-[#bfccdf] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-semibold text-[#1f2937] group-hover:text-[#1d4ed8]">{item.title}</h4>
                  <span className="rounded-full bg-[#e8eefc] px-2.5 py-1 text-[11px] text-[#3059a6]">{item.tag}</span>
                </div>
                <p className="mt-1 text-sm text-[#607086]">{item.desc}</p>
                <p className="mt-3 text-xs font-medium text-[#4369b2]">立即进入</p>
              </Link>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-[#dde3ef] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#1f2937]">配送状态分布</h3>
          <div className="mt-4 space-y-3">
            {distribution.map((row) => (
              <div key={row.status} className="rounded-lg border border-[#edf1f7] bg-[#fafcff] p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className={`rounded-full px-2.5 py-1 ${row.tone}`}>{row.label}</span>
                  <span className="text-[#637082]">{row.count} 单 · {row.ratio}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#e7edf7]">
                  <div className="h-2 rounded-full bg-[linear-gradient(90deg,#4f78c8_0%,#7ca0e5_100%)]" style={{ width: `${Math.max(row.ratio, 3)}%` }} />
                </div>
              </div>
            ))}
            {distribution.length === 0 ? <p className="text-sm text-[#8a95a6]">暂无配送状态数据。</p> : null}
          </div>
        </article>
      </section>
    </div>
  )
}

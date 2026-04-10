import { useMemo } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router"
import HeaderMe from "@/components/header/HeaderMe"
import HeaderLanguageSwitcher from "@/components/header/HeaderLanguageSwitcher"
import HeaderThemeSwitcher from "@/components/header/HeaderThemeSwitcher"
import FeedbackFloatButton from "@/components/prototype/FeedbackFloatButton"

type NavItem = { to: string; label: string }
type RoleConfig = {
  id: "huanzhe" | "yisheng" | "guanli" | "chuancheng"
  title: string
  subtitle: string
  homeTo: string
  navItems: NavItem[]
  headerClass: string
  shellClass: string
  footer: string
}

const ROLE_TABS: Array<Pick<RoleConfig, "id" | "title" | "homeTo">> = [
  { id: "huanzhe", title: "患者端", homeTo: "/huanzhe/index" },
  { id: "yisheng", title: "医生端", homeTo: "/yisheng/index" },
  { id: "guanli", title: "管理端", homeTo: "/guanli/index" },
  { id: "chuancheng", title: "传承端", homeTo: "/chuancheng/index" },
]

function getRoleConfig(pathname: string): RoleConfig {
  if (pathname.startsWith("/yisheng") || pathname.startsWith("/doctor") || pathname.startsWith("/medical")) {
    return {
      id: "yisheng",
      title: "中原火神扶阳诊疗系统 · 医生端",
      subtitle: "患者请求 / 诊断 / 处方 / 随访",
      homeTo: "/yisheng/index",
      navItems: [
        { to: "/yisheng/index", label: "工作台" },
        { to: "/yisheng/patient-requests", label: "患者请求" },
        { to: "/yisheng/patient-info", label: "问诊单" },
        { to: "/yisheng/video-consultation", label: "视频问诊" },
        { to: "/yisheng/tongue-diagnosis", label: "舌诊" },
        { to: "/yisheng/pulse-diagnosis", label: "脉诊" },
        { to: "/yisheng/diagnosis", label: "诊断" },
        { to: "/yisheng/prescription", label: "处方" },
        { to: "/yisheng/follow-up", label: "随访" },
      ],
      headerClass: "bg-[linear-gradient(135deg,#7f1d1d_0%,#b45309_100%)] text-white",
      shellClass: "bg-[linear-gradient(180deg,#fff7f2_0%,#fffaf7_100%)]",
      footer: "© 2026 中原火神扶阳诊疗系统 · 医生端",
    }
  }

  if (pathname.startsWith("/huanzhe") || pathname.startsWith("/patient")) {
    return {
      id: "huanzhe",
      title: "中原火神扶阳诊疗系统 · 患者端",
      subtitle: "医生列表 / 在线问诊 / 处方 / 配送",
      homeTo: "/huanzhe/index",
      navItems: [
        { to: "/huanzhe/index", label: "首页" },
        { to: "/huanzhe/doctors-list", label: "医生列表" },
        { to: "/huanzhe/consultation-apply", label: "申请问诊" },
        { to: "/huanzhe/patient-chat", label: "问诊沟通" },
        { to: "/huanzhe/view-prescription", label: "查看处方" },
        { to: "/huanzhe/medication-delivery", label: "配送追踪" },
        { to: "/huanzhe/my-profile", label: "我的资料" },
      ],
      headerClass: "bg-[linear-gradient(135deg,#8b1a1a_0%,#d4af37_100%)] text-white",
      shellClass: "bg-[linear-gradient(180deg,#fff8ee_0%,#fffdf9_100%)]",
      footer: "© 2026 中原火神扶阳诊疗系统 · 患者端",
    }
  }

  if (pathname.startsWith("/guanli") || pathname.startsWith("/admin")) {
    return {
      id: "guanli",
      title: "中原火神扶阳管理平台",
      subtitle: "医生 / 患者 / 病案 / 订阅 / 订单",
      homeTo: "/guanli/index",
      navItems: [
        { to: "/guanli/index", label: "管理首页" },
        { to: "/guanli/admin-doctors", label: "医生管理" },
        { to: "/guanli/admin-patients", label: "患者管理" },
        { to: "/guanli/admin-records", label: "病案管理" },
        { to: "/guanli/admin-clinics", label: "诊所管理" },
        { to: "/guanli/admin-subscriptions", label: "订阅管理" },
        { to: "/guanli/admin-batch-import", label: "批量导入" },
        { to: "/guanli/admin-pharmacy-orders", label: "药房订单" },
      ],
      headerClass: "bg-[linear-gradient(135deg,#111827_0%,#374151_100%)] text-white",
      shellClass: "bg-[linear-gradient(180deg,#f4f7fb_0%,#fafcff_100%)]",
      footer: "© 2026 中原火神扶阳管理平台",
    }
  }

  return {
    id: "chuancheng",
    title: "中原火神扶阳传承平台",
    subtitle: "课程 / 活动 / 消息 / 商城 / 用户中心",
    homeTo: "/chuancheng/index",
    navItems: [
      { to: "/chuancheng/index", label: "首页" },
      { to: "/chuancheng/pages/course/premium", label: "理论课程" },
      { to: "/chuancheng/pages/course/resource", label: "资源库" },
      { to: "/chuancheng/pages/course/mooc", label: "慕课培训" },
      { to: "/chuancheng/pages/activity/skills", label: "技能活动" },
      { to: "/chuancheng/pages/message/list", label: "站内消息" },
      { to: "/chuancheng/pages/user/center", label: "个人中心" },
    ],
    headerClass: "bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] text-white",
    shellClass: "bg-[linear-gradient(180deg,#fff8f4_0%,#fffdfb_100%)]",
    footer: "© 2026 中原火神扶阳传承平台",
  }
}

function getTabClass(active: boolean) {
  return active
    ? "rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#222] shadow"
    : "rounded-lg px-3 py-1.5 text-xs text-white/85 transition hover:bg-white/15 hover:text-white"
}

export default function AppLayout() {
  const location = useLocation()
  const role = useMemo(() => getRoleConfig(location.pathname), [location.pathname])

  return (
    <div className={`min-h-screen ${role.shellClass} text-[#222]`}>
      <header className={`sticky top-0 z-40 border-b border-white/20 shadow ${role.headerClass}`}>
        <div className="mx-auto flex w-full max-w-[1500px] items-center gap-4 px-4 py-3 lg:px-6">
          <div className="min-w-0">
            <Link to={role.homeTo} className="block truncate text-base font-semibold md:text-lg">
              {role.title}
            </Link>
            <p className="text-xs text-white/85">{role.subtitle}</p>
          </div>

          <div className="mx-2 hidden items-center gap-1 rounded-xl border border-white/25 bg-black/10 p-1 lg:flex">
            {ROLE_TABS.map((tab) => (
              <NavLink
                key={tab.id}
                to={tab.homeTo}
                className={({ isActive }) => getTabClass(isActive || location.pathname.startsWith(tab.homeTo.slice(0, tab.homeTo.lastIndexOf('/'))))}
              >
                {tab.title}
              </NavLink>
            ))}
          </div>

          {role.id === "chuancheng" ? (
            <div className="mx-3 hidden items-center gap-2 xl:flex">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索课程、医案、知识..."
                  className="h-9 w-64 rounded-lg border border-white/30 bg-white/15 px-3 pr-9 text-xs text-white outline-none placeholder:text-white/75"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-white/85">🔍</span>
              </div>
              <Link to="/chuancheng/pages/ai/botrix" className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#ff6633]">知识问答</Link>
              <Link to="/chuancheng/pages/user/todo" className="rounded-md border border-white/30 px-2 py-1 text-xs text-white">📅</Link>
              <Link to="/chuancheng/pages/message/list" className="rounded-md border border-white/30 px-2 py-1 text-xs text-white">🔔</Link>
            </div>
          ) : null}

          <div className="ml-auto flex items-center gap-2">
            <HeaderThemeSwitcher />
            <HeaderLanguageSwitcher />
            <HeaderMe />
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-6">
        <aside className="h-fit rounded-2xl border border-[#eadfcb] bg-white/92 p-3 shadow-sm backdrop-blur">
          <p className="mb-3 px-2 text-xs tracking-[0.16em] text-[#8f6c5d]">功能导航</p>
          <nav className="space-y-1.5">
            {role.navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? "block rounded-lg bg-[#8b1a1a] px-3 py-2 text-sm font-medium text-white"
                    : "block rounded-lg px-3 py-2 text-sm text-[#444] transition hover:bg-[#f8f1ea] hover:text-[#8b1a1a]"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-h-[72vh] rounded-2xl border border-[#eadfcb] bg-white/92 p-4 shadow-sm backdrop-blur md:p-6">
          <Outlet />
        </main>
      </div>

      {role.id === "huanzhe" ? <FeedbackFloatButton to="/huanzhe/feedback" /> : null}
      {role.id === "yisheng" ? <FeedbackFloatButton to="/yisheng/feedback" /> : null}

      <footer className="border-t border-[#eadfcb] bg-white/85">
        <div className="mx-auto w-full max-w-[1500px] px-4 py-4 text-xs text-[#8c8c8c] lg:px-6">{role.footer}</div>
      </footer>
    </div>
  )
}

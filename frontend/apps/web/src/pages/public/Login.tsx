import { useMemo } from "react"
import { useDispatch } from "react-redux"
import { Link, useLocation, useNavigate } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTranslation } from "react-i18next"
import { loginApi, meApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { createLoginSchema } from "@/forms/authSchemas"
import { loginSuccess } from "@/store/authSlice"
import { setCachedAuthUser } from "@/utils/sessionCache"

type RoleTab = { label: string; to: string }

const ROLE_TABS: RoleTab[] = [
  { label: "患者", to: "/huanzhe/login" },
  { label: "医生", to: "/yisheng/login" },
  { label: "管理", to: "/guanli/admin-login" },
  { label: "传承", to: "/chuancheng/pages/auth/login" },
]

const ROLE_CARD_META: Record<string, { desc: string; badgeClass: string; cardClass: string }> = {
  患者: {
    desc: "预约问诊、查看处方、配送追踪",
    badgeClass: "bg-[#fff2e8] text-[#b45309]",
    cardClass: "border-[#f3c4b3] hover:border-[#ff8855] hover:bg-[#fff7f2]",
  },
  医生: {
    desc: "接诊分诊、辨证诊疗、处方开立",
    badgeClass: "bg-[#fff1f2] text-[#9f1239]",
    cardClass: "border-[#e9c1c6] hover:border-[#7f1d1d] hover:bg-[#fff7f7]",
  },
  管理: {
    desc: "医生患者管理、病案与运营看板",
    badgeClass: "bg-[#f3f4f6] text-[#1f2937]",
    cardClass: "border-[#d1d5db] hover:border-[#374151] hover:bg-[#f9fafb]",
  },
  传承: {
    desc: "课程学习、活动认证、用户中心",
    badgeClass: "bg-[#fff4ef] text-[#ea580c]",
    cardClass: "border-[#ffd4c2] hover:border-[#ff6633] hover:bg-[#fff7f3]",
  },
}

const LOGIN_STATUS_META: Record<
  string,
  {
    title: string
    items: Array<{ label: string; value: string; tone: string }>
    notice: string
  }
> = {
  huanzhe: {
    title: "患者端状态",
    items: [
      { label: "预约服务", value: "可用", tone: "bg-emerald-50 text-emerald-700" },
      { label: "处方查询", value: "正常", tone: "bg-sky-50 text-sky-700" },
      { label: "配送轨迹", value: "已同步", tone: "bg-amber-50 text-amber-700" },
    ],
    notice: "建议先确认就诊方式（线上/线下），再提交问诊申请。",
  },
  yisheng: {
    title: "医生端状态",
    items: [
      { label: "申请分诊", value: "实时", tone: "bg-emerald-50 text-emerald-700" },
      { label: "视频问诊", value: "可用", tone: "bg-sky-50 text-sky-700" },
      { label: "处方流转", value: "正常", tone: "bg-amber-50 text-amber-700" },
    ],
    notice: "进入后建议按“申请列表 -> 问诊单 -> 舌脉诊 -> 处方”顺序操作。",
  },
  guanli: {
    title: "管理端状态",
    items: [
      { label: "账号管理", value: "可用", tone: "bg-emerald-50 text-emerald-700" },
      { label: "病案审核", value: "正常", tone: "bg-sky-50 text-sky-700" },
      { label: "订单同步", value: "已对接", tone: "bg-amber-50 text-amber-700" },
    ],
    notice: "管理端操作会影响全局数据，请使用管理员账号登录。",
  },
  chuancheng: {
    title: "传承端状态",
    items: [
      { label: "课程学习", value: "可用", tone: "bg-emerald-50 text-emerald-700" },
      { label: "活动认证", value: "进行中", tone: "bg-sky-50 text-sky-700" },
      { label: "用户中心", value: "已开放", tone: "bg-amber-50 text-amber-700" },
    ],
    notice: "建议从课程中心开始，再进入活动中心与用户中心完成闭环。",
  },
}

type LoginTheme = {
  shellClassName: string
  cardClassName: string
  leftSectionClassName: string
  platformLabel: string
  heroTitle: [string, string]
  heroSubtitle: string
  heroDescription: string
  featureItems: string[]
  heading: string
  desc: string
  logoIconClassName: string
  submitClassName: string
  registerPath?: string
  registerLabel?: string
  supportLabel?: string
  logoGlyph: string
  auxiliaryHint?: string
}

const inputClassName =
  "h-12 w-full rounded-xl border border-[#ddd] bg-white/95 px-4 text-[16px] text-[#333] outline-none transition placeholder:text-[#b8b8b8] focus:border-[#d4af37] focus:shadow-[0_0_0_3px_rgba(212,175,55,0.12)]"

function getDefaultFromPath(pathname: string) {
  if (pathname.startsWith("/yisheng")) return "/yisheng/index"
  if (pathname.startsWith("/huanzhe")) return "/huanzhe/index"
  if (pathname.startsWith("/guanli")) return "/guanli/index"
  if (pathname.startsWith("/chuancheng")) return "/chuancheng/index"
  return "/huanzhe/index"
}

function getTheme(pathname: string): LoginTheme {
  if (pathname.startsWith("/yisheng")) {
    return {
      shellClassName:
        "rounded-3xl bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_45%,#f5f1e8_100%)] p-3 shadow-[0_18px_48px_rgba(91,30,14,0.12)]",
      cardClassName:
        "grid min-h-[640px] overflow-hidden rounded-[20px] border border-[#d8c1b7] bg-white shadow-[0_8px_24px_rgba(80,30,15,0.08)] md:grid-cols-2",
      leftSectionClassName:
        "hidden bg-[linear-gradient(135deg,#4a0f0f_0%,#7f1d1d_52%,#b45309_100%)] p-12 text-white md:block",
      platformLabel: "中原火神诊疗工具 · 医生端",
      heroTitle: ["温阳扶正", "医生工作台"],
      heroSubtitle: "辨证施治 · 医患协同 · 处方闭环",
      heroDescription: "覆盖患者档案、视频问诊、舌诊脉诊、综合诊断与处方管理。",
      featureItems: ["患者请求", "视频问诊", "综合诊断", "处方管理"],
      heading: "医生登录",
      desc: "请输入账号与密码，进入中原火神医生端。",
      logoIconClassName:
        "inline-flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#f59e0b_100%)] text-2xl text-white",
      submitClassName:
        "mt-2 h-12 w-full rounded-xl bg-[linear-gradient(135deg,#7f1d1d_0%,#b45309_100%)] text-lg font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70",
      supportLabel: "忘记密码请联系管理员",
      logoGlyph: "DR",
      auxiliaryHint: "问诊单 -> 舌脉采集 -> 综合诊断 -> 处方随访",
    }
  }

  if (pathname.startsWith("/huanzhe")) {
    return {
      shellClassName:
        "rounded-3xl bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-3 shadow-[0_18px_48px_rgba(139,26,26,0.10)]",
      cardClassName:
        "grid min-h-[640px] overflow-hidden rounded-[20px] border border-[#d4af3733] bg-white/95 shadow-[0_8px_24px_rgba(212,175,55,0.10)] md:grid-cols-2",
      leftSectionClassName:
        "hidden bg-[linear-gradient(135deg,#fff7e6_0%,#ffe7c2_55%,#f6d6a8_100%)] p-12 text-[#7a1f1f] md:block",
      platformLabel: "中原火神诊疗工具 · 患者端",
      heroTitle: ["预约问诊", "健康追踪"],
      heroSubtitle: "在线问诊 · 处方查看 · 配送追踪",
      heroDescription: "覆盖挂号缴费、医患沟通、处方管理与个人时间线。",
      featureItems: ["医生列表", "在线问诊", "处方查看", "配送追踪"],
      heading: "患者登录",
      desc: "请输入账号与密码，进入患者服务工作台。",
      logoIconClassName:
        "inline-flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#8b1a1a_0%,#d4af37_100%)] text-2xl text-white",
      submitClassName:
        "mt-2 h-12 w-full rounded-xl bg-[linear-gradient(135deg,#8b1a1a_0%,#b45309_100%)] text-lg font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70",
      registerPath: "/huanzhe/registration",
      registerLabel: "还没有账号？去注册",
      supportLabel: "如需协助可联系在线客服",
      logoGlyph: "PT",
      auxiliaryHint: "预约问诊 -> 医患沟通 -> 处方查看 -> 配送追踪",
    }
  }

  if (pathname.startsWith("/guanli")) {
    return {
      shellClassName:
        "rounded-3xl bg-[linear-gradient(135deg,#eef2f7_0%,#f8fafc_50%,#eef2f7_100%)] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.10)]",
      cardClassName:
        "grid min-h-[640px] overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_8px_24px_rgba(17,24,39,0.10)] md:grid-cols-2",
      leftSectionClassName:
        "hidden bg-[linear-gradient(135deg,#111827_0%,#1f2937_48%,#374151_100%)] p-12 text-white md:block",
      platformLabel: "中原火神扶阳管理平台",
      heroTitle: ["平台治理", "运营中枢"],
      heroSubtitle: "机构协同 · 订单监控 · 运营看板",
      heroDescription: "覆盖医生患者管理、订阅管理、药事配送与批量导入。",
      featureItems: ["医生管理", "患者管理", "病案管理", "订单管理"],
      heading: "管理后台登录",
      desc: "请输入管理员账号与密码，进入管理后台。",
      logoIconClassName:
        "inline-flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#111827_0%,#374151_100%)] text-2xl text-white",
      submitClassName:
        "mt-2 h-12 w-full rounded-xl bg-[linear-gradient(135deg,#111827_0%,#374151_100%)] text-lg font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70",
      supportLabel: "管理账号由平台统一分配",
      logoGlyph: "AD",
      auxiliaryHint: "医生患者管理 -> 病案审核 -> 订阅与订单",
    }
  }

  const isGeneric = pathname === "/login"

  return {
    shellClassName:
      "rounded-3xl bg-[linear-gradient(135deg,#fff3ee_0%,#ffe8dd_100%)] p-3 shadow-[0_18px_48px_rgba(255,102,51,0.10)]",
    cardClassName:
      "grid min-h-[640px] overflow-hidden rounded-[20px] border border-[#f3c4b3] bg-white shadow-[0_8px_24px_rgba(255,102,51,0.08)] md:grid-cols-2",
    leftSectionClassName:
      "hidden bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] p-12 text-white md:block",
    platformLabel: isGeneric ? "中原火神诊疗系统" : "中原火神扶阳传承平台",
    heroTitle: isGeneric ? ["统一登录入口", "请选择业务端"] : ["中医传承学习", "与临床协同"],
    heroSubtitle: isGeneric ? "患者 · 医生 · 管理 · 传承" : "课程体系 · 医案复盘 · 多端协同",
    heroDescription: isGeneric
      ? "请先选择上方角色标签，再输入账号密码登录对应系统。"
      : "覆盖课程学习、患者管理、诊疗协作与处方流转。",
    featureItems: isGeneric
      ? ["患者服务", "医生工作", "管理后台", "传承学习"]
      : ["传承课程", "医案复盘", "患者协同", "医生工作台"],
    heading: isGeneric ? "系统登录" : "登录账号",
    desc: isGeneric ? "请选择角色标签并登录对应业务端。" : "请输入账号与密码，进入传承平台。",
    logoIconClassName:
      "inline-flex size-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] text-2xl text-white",
    submitClassName:
      "mt-2 h-12 w-full rounded-xl bg-[linear-gradient(135deg,#ff6633_0%,#ff8855_100%)] text-lg font-medium text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70",
    registerPath: "/register",
    registerLabel: "还没有账号？去注册",
    logoGlyph: isGeneric ? "SYS" : "CC",
    auxiliaryHint: isGeneric
      ? "先选角色再登录，避免进入错误业务端。"
      : "理论课程 -> 慕课培训 -> 技能活动 -> 用户中心",
  }
}

export default function LoginPage() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const loginSchema = useMemo(() => createLoginSchema(t), [t])
  type LoginFormValues = z.infer<typeof loginSchema>

  const theme = useMemo(() => getTheme(location.pathname), [location.pathname])
  const isGenericLogin = location.pathname === "/login"
  const roleKey = useMemo(() => {
    if (location.pathname.startsWith("/huanzhe")) return "huanzhe"
    if (location.pathname.startsWith("/yisheng")) return "yisheng"
    if (location.pathname.startsWith("/guanli")) return "guanli"
    if (location.pathname.startsWith("/chuancheng")) return "chuancheng"
    return "chuancheng"
  }, [location.pathname])
  const statusMeta = LOGIN_STATUS_META[roleKey]

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  })

  const from = location.state?.from?.pathname ?? getDefaultFromPath(location.pathname)

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await loginApi(values)
      localStorage.setItem("token", res.accessToken)
      localStorage.setItem("refreshToken", res.refreshToken)

      const user = await meApi()
      setCachedAuthUser(user)
      dispatch(loginSuccess({ token: res.accessToken, user }))
      navigate(from, { replace: true })
    } catch (err) {
      showGlobalError(err)
    }
  })

  return (
    <div className={theme.shellClassName}>
      <div className={theme.cardClassName}>
        <section className={theme.leftSectionClassName}>
          <p className="mb-8 text-sm tracking-[0.18em] text-inherit/85">{theme.platformLabel}</p>
          <h1 className="mb-6 text-5xl leading-tight font-semibold text-inherit">
            {theme.heroTitle[0]}
            <br />
            {theme.heroTitle[1]}
          </h1>
          <p className="mb-3 text-lg text-inherit/90">{theme.heroSubtitle}</p>
          <p className="text-base text-inherit/80">{theme.heroDescription}</p>

          <div className="mt-10 grid grid-cols-2 gap-3 text-sm">
            {theme.featureItems.map((item) => (
              <div key={item} className="rounded-lg border border-white/30 bg-white/15 px-4 py-3 text-inherit">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="relative bg-white px-8 py-10 sm:px-12 md:py-14">
          <div className="mb-6 grid grid-cols-4 rounded-xl border border-[#eee] bg-[#fafafa] p-1">
            {ROLE_TABS.map((tab) => {
              const active = location.pathname.startsWith(tab.to.replace("/admin-login", "")) || location.pathname === tab.to
              const tabClassName = active
                ? "rounded-lg px-2 py-2 text-center text-sm bg-white font-semibold text-[#8b1a1a] shadow"
                : "rounded-lg px-2 py-2 text-center text-sm text-[#666] transition hover:text-[#333]"
              return (
                <Link key={tab.to} to={tab.to} className={tabClassName}>
                  {tab.label}
                </Link>
              )
            })}
          </div>

          {isGenericLogin ? (
            <div className="mb-6 grid gap-2 sm:grid-cols-2">
              {ROLE_TABS.map((tab) => {
                const meta = ROLE_CARD_META[tab.label]
                return (
                  <Link
                    key={`card-${tab.to}`}
                    to={tab.to}
                    className={`rounded-xl border px-3 py-3 transition ${meta.cardClass}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1f1f1f]">{tab.label}端</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${meta.badgeClass}`}>进入</span>
                    </div>
                    <p className="mt-1 text-xs text-[#666]">{meta.desc}</p>
                  </Link>
                )
              })}
            </div>
          ) : null}

          <div className={theme.logoIconClassName}>{theme.logoGlyph}</div>
          <h2 className="mt-4 mb-2 text-4xl font-semibold text-[#1f1f1f]">{theme.heading}</h2>
          <p className="mb-3 text-base text-[#666]">{theme.desc}</p>
          {theme.auxiliaryHint ? (
            <p className="mb-6 rounded-lg border border-[#f2dfcf] bg-[#fff8f2] px-3 py-2 text-xs text-[#8b5e46]">
              {theme.auxiliaryHint}
            </p>
          ) : null}

          {isGenericLogin ? (
            <div className="space-y-3 rounded-xl border border-[#f3dfcf] bg-[#fffaf5] p-4 text-sm text-[#7c4a2f]">
              <p className="font-medium">当前页面为统一入口，不直接提交账号密码。</p>
              <p>请先点击上方角色标签或角色卡片，进入对应业务端登录页后再输入账号密码。</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link to="/huanzhe/login" className="inline-flex h-9 items-center rounded-md bg-[#8b1a1a] px-3 text-white">患者端登录</Link>
                <Link to="/yisheng/login" className="inline-flex h-9 items-center rounded-md bg-[#7f1d1d] px-3 text-white">医生端登录</Link>
                <Link to="/guanli/admin-login" className="inline-flex h-9 items-center rounded-md bg-[#111827] px-3 text-white">管理端登录</Link>
                <Link to="/chuancheng/pages/auth/login" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-white">传承端登录</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 rounded-xl border border-[#eee] bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#8b5e46]">{statusMeta.title}</p>
                  <span className="rounded-full border border-[#e5e7eb] bg-[#f9fafb] px-2 py-0.5 text-[11px] text-[#6b7280]">首屏状态</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {statusMeta.items.map((item) => (
                    <div key={item.label} className="rounded-lg border border-[#f1f5f9] bg-[#f8fafc] px-3 py-2">
                      <p className="text-[11px] text-[#6b7280]">{item.label}</p>
                      <p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${item.tone}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#7c4a2f]">{statusMeta.notice}</p>
              </div>

              <div className="mb-4 rounded-xl border border-[#eee] bg-[#fafafa] p-3">
                <p className="text-xs font-medium text-[#666]">登录流程：1. 选择角色 2. 输入账号密码 3. 进入对应系统</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <Link to="/login" className="rounded-full border border-[#d1d5db] bg-white px-3 py-1 text-[#374151]">返回统一入口</Link>
                  <Link to="/huanzhe/login" className="rounded-full border border-[#f3c4b3] bg-[#fff7f2] px-3 py-1 text-[#8b1a1a]">患者</Link>
                  <Link to="/yisheng/login" className="rounded-full border border-[#e9c1c6] bg-[#fff7f7] px-3 py-1 text-[#7f1d1d]">医生</Link>
                  <Link to="/guanli/admin-login" className="rounded-full border border-[#d1d5db] bg-[#f9fafb] px-3 py-1 text-[#1f2937]">管理</Link>
                  <Link to="/chuancheng/pages/auth/login" className="rounded-full border border-[#ffd4c2] bg-[#fff7f3] px-3 py-1 text-[#ea580c]">传承</Link>
                </div>
              </div>

              <form className="space-y-5" onSubmit={onSubmit}>
                <label className="block">
                  <span className="mb-2 block text-base font-medium text-[#333]">账号</span>
                  <input type="text" className={inputClassName} placeholder="请输入账号" {...register("identifier")} />
                  {errors.identifier ? <p className="mt-2 text-sm text-[#d4380d]">{errors.identifier.message}</p> : null}
                </label>

                <label className="block">
                  <span className="mb-2 block text-base font-medium text-[#333]">密码</span>
                  <input type="password" className={inputClassName} placeholder="请输入密码" {...register("password")} />
                  {errors.password ? <p className="mt-2 text-sm text-[#d4380d]">{errors.password.message}</p> : null}
                </label>

                <button type="submit" disabled={isSubmitting} className={theme.submitClassName}>
                  {isSubmitting ? "登录中..." : "登录"}
                </button>
              </form>

              {theme.registerPath && theme.registerLabel ? (
                <p className="mt-7 text-base text-[#666]">
                  <Link to={theme.registerPath} className="font-medium text-[#8b1a1a] hover:underline">
                    {theme.registerLabel}
                  </Link>
                </p>
              ) : null}

              {theme.supportLabel ? <p className="mt-3 text-sm text-[#888]">{theme.supportLabel}</p> : null}
            </>
          )}
        </section>
      </div>
    </div>
  )
}

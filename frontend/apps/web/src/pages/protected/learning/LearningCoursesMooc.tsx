import { Link, useLocation } from "react-router"
import { useMemo, useState } from "react"

type MoocCourse = {
  slug: string
  title: string
  school: string
  period: string
  weeks: string
  students: number
  score: string
  hours: string
  level: string
  summary: string
  coverTone: string
  outline: Array<{ chapter: string; lessons: string[] }>
}

const moocCourses: MoocCourse[] = [
  {
    slug: "mooc-fangji-cdutcm",
    title: "方剂学（成都中医药大学）",
    school: "成都中医药大学",
    period: "2026-04-01 ~ 2026-06-30",
    weeks: "8周",
    students: 128,
    score: "4.8",
    hours: "32课时",
    level: "中级",
    summary: "围绕桂枝法、附子法与方证对应，建立临证配伍能力。",
    coverTone: "from-[#ff6633] to-[#ff8855]",
    outline: [
      { chapter: "第1章 方剂总论", lessons: ["方剂配伍原则", "君臣佐使结构", "扶阳方剂群"] },
      { chapter: "第2章 临证方证", lessons: ["太阳病核心方", "少阴病核心方", "寒热错杂调方"] },
    ],
  },
  {
    slug: "mooc-fangjixue",
    title: "方剂学通识（慕课）",
    school: "联盟课程",
    period: "2026-04-08 ~ 2026-07-08",
    weeks: "10周",
    students: 266,
    score: "4.7",
    hours: "36课时",
    level: "基础",
    summary: "建立方剂结构认知与核心治法映射。",
    coverTone: "from-[#ff7a45] to-[#ff9c6e]",
    outline: [
      { chapter: "第1章 方剂思维", lessons: ["治法与方剂", "处方骨架", "病机映射"] },
      { chapter: "第2章 扶阳常用方", lessons: ["桂枝类", "附子类", "干姜类"] },
    ],
  },
  {
    slug: "mooc-jichulilun-bucm",
    title: "中医基础理论（北中医）",
    school: "北京中医药大学",
    period: "2026-04-05 ~ 2026-07-05",
    weeks: "12周",
    students: 322,
    score: "4.9",
    hours: "40课时",
    level: "基础",
    summary: "以阴阳五行、藏象经络为主线构建理论框架。",
    coverTone: "from-[#1677ff] to-[#69b1ff]",
    outline: [
      { chapter: "第1章 阴阳体系", lessons: ["阴阳升降", "寒热虚实", "阳主阴从"] },
      { chapter: "第2章 藏象经络", lessons: ["脏腑功能", "经络传导", "临床关联"] },
    ],
  },
  {
    slug: "mooc-jichulilun-gzzy",
    title: "中医基础理论（广中医）",
    school: "广州中医药大学",
    period: "2026-04-12 ~ 2026-07-12",
    weeks: "12周",
    students: 188,
    score: "4.6",
    hours: "38课时",
    level: "基础",
    summary: "强调理论与临床辨证的串联。",
    coverTone: "from-[#13c2c2] to-[#5cdbd3]",
    outline: [
      { chapter: "第1章 理论底盘", lessons: ["气血津液", "病机分析", "证候归纳"] },
      { chapter: "第2章 诊疗联动", lessons: ["四诊采集", "证据拼图", "方案制定"] },
    ],
  },
  {
    slug: "mooc-jichulilun-hactcm",
    title: "中医基础理论（湖中医）",
    school: "湖南中医药大学",
    period: "2026-04-15 ~ 2026-07-15",
    weeks: "12周",
    students: 173,
    score: "4.7",
    hours: "36课时",
    level: "基础",
    summary: "基础理论的案例化教学版本。",
    coverTone: "from-[#52c41a] to-[#95de64]",
    outline: [
      { chapter: "第1章 基础要点", lessons: ["阴阳五行", "脏腑病机", "经络定位"] },
      { chapter: "第2章 临床导向", lessons: ["病例拆解", "证候验证", "复盘演练"] },
    ],
  },
  {
    slug: "mooc-jichulilun-jnu",
    title: "中医基础理论（暨南大学）",
    school: "暨南大学",
    period: "2026-04-18 ~ 2026-07-18",
    weeks: "10周",
    students: 140,
    score: "4.5",
    hours: "30课时",
    level: "基础",
    summary: "入门友好型理论课程。",
    coverTone: "from-[#2f54eb] to-[#85a5ff]",
    outline: [
      { chapter: "第1章 入门导读", lessons: ["中医思维", "四诊概要", "证候初识"] },
      { chapter: "第2章 理论应用", lessons: ["常见病机", "基础处置", "学习路径"] },
    ],
  },
  {
    slug: "mooc-jichulilun-sdutcm",
    title: "中医基础理论（山中医）",
    school: "山东中医药大学",
    period: "2026-04-20 ~ 2026-07-20",
    weeks: "10周",
    students: 152,
    score: "4.6",
    hours: "32课时",
    level: "基础",
    summary: "兼顾理论、训练与测验反馈。",
    coverTone: "from-[#faad14] to-[#ffd666]",
    outline: [
      { chapter: "第1章 理论结构", lessons: ["基础体系", "核心概念", "辨证要点"] },
      { chapter: "第2章 课堂实践", lessons: ["答题训练", "章节测验", "错题回看"] },
    ],
  },
  {
    slug: "mooc-jichuliun-bucm",
    title: "中医基础理论（北中医·别名）",
    school: "北京中医药大学",
    period: "2026-04-05 ~ 2026-07-05",
    weeks: "12周",
    students: 322,
    score: "4.9",
    hours: "40课时",
    level: "基础",
    summary: "与主课程同源的兼容别名路由。",
    coverTone: "from-[#1677ff] to-[#69b1ff]",
    outline: [
      { chapter: "第1章 阴阳体系", lessons: ["阴阳升降", "寒热虚实", "阳主阴从"] },
      { chapter: "第2章 藏象经络", lessons: ["脏腑功能", "经络传导", "临床关联"] },
    ],
  },
  {
    slug: "mooc-neijing-hactcm",
    title: "黄帝内经导读（湖中医）",
    school: "湖南中医药大学",
    period: "2026-04-06 ~ 2026-06-20",
    weeks: "8周",
    students: 97,
    score: "4.7",
    hours: "24课时",
    level: "中级",
    summary: "聚焦内经原文与临床使用场景。",
    coverTone: "from-[#722ed1] to-[#b37feb]",
    outline: [
      { chapter: "第1章 原文与注解", lessons: ["篇章结构", "核心术语", "辨析方法"] },
      { chapter: "第2章 临床映射", lessons: ["病机对应", "处置策略", "案例复盘"] },
    ],
  },
  {
    slug: "mooc-neike-ccucm",
    title: "中医内科（长春中医药大学）",
    school: "长春中医药大学",
    period: "2026-04-02 ~ 2026-07-02",
    weeks: "10周",
    students: 132,
    score: "4.6",
    hours: "28课时",
    level: "中级",
    summary: "内科常见病证的辨证施治路径。",
    coverTone: "from-[#eb2f96] to-[#ff85c0]",
    outline: [
      { chapter: "第1章 常见病证", lessons: ["咳喘", "胃脘", "痹症"] },
      { chapter: "第2章 诊疗流程", lessons: ["辨证证据", "处方策略", "疗效评估"] },
    ],
  },
  {
    slug: "mooc-neike-njutcm",
    title: "中医内科（南中医）",
    school: "南京中医药大学",
    period: "2026-04-09 ~ 2026-07-09",
    weeks: "10周",
    students: 156,
    score: "4.7",
    hours: "30课时",
    level: "中级",
    summary: "病例导向的内科诊疗课程。",
    coverTone: "from-[#1d39c4] to-[#597ef7]",
    outline: [
      { chapter: "第1章 病证分型", lessons: ["寒热虚实", "病程阶段", "预后判断"] },
      { chapter: "第2章 临床演练", lessons: ["处方模板", "复诊调方", "风险提示"] },
    ],
  },
  {
    slug: "mooc-rumen-bucm",
    title: "中医入门（北中医）",
    school: "北京中医药大学",
    period: "2026-04-01 ~ 2026-05-31",
    weeks: "6周",
    students: 402,
    score: "4.8",
    hours: "20课时",
    level: "入门",
    summary: "新学员的入门路径和学习方法课。",
    coverTone: "from-[#13c2c2] to-[#87e8de]",
    outline: [
      { chapter: "第1章 基础认知", lessons: ["中医是什么", "学习方法", "常见误区"] },
      { chapter: "第2章 入门实操", lessons: ["四诊体验", "体质观察", "作业训练"] },
    ],
  },
  {
    slug: "mooc-zhenduan-bucm",
    title: "中医诊断学（北中医）",
    school: "北京中医药大学",
    period: "2026-04-03 ~ 2026-07-03",
    weeks: "12周",
    students: 278,
    score: "4.8",
    hours: "34课时",
    level: "中级",
    summary: "四诊合参与证候判定系统课。",
    coverTone: "from-[#fa8c16] to-[#ffd666]",
    outline: [
      { chapter: "第1章 四诊信息", lessons: ["望闻问切", "信息质量", "误差控制"] },
      { chapter: "第2章 证候判定", lessons: ["八纲辨证", "脏腑辨证", "病机拼接"] },
    ],
  },
  {
    slug: "mooc-zhenduan-jnu",
    title: "中医诊断学（暨南大学）",
    school: "暨南大学",
    period: "2026-04-10 ~ 2026-07-10",
    weeks: "10周",
    students: 134,
    score: "4.5",
    hours: "28课时",
    level: "中级",
    summary: "诊断学入门到进阶的实用课。",
    coverTone: "from-[#ff4d4f] to-[#ff7875]",
    outline: [
      { chapter: "第1章 基础诊断", lessons: ["症状采集", "主诉结构", "体征定位"] },
      { chapter: "第2章 综合判断", lessons: ["证候归并", "差异诊断", "闭环复盘"] },
    ],
  },
  {
    slug: "mooc-zhenduan-njutcm",
    title: "中医诊断学（南中医）",
    school: "南京中医药大学",
    period: "2026-04-12 ~ 2026-07-12",
    weeks: "10周",
    students: 165,
    score: "4.7",
    hours: "30课时",
    level: "中级",
    summary: "偏临床场景化的诊断训练。",
    coverTone: "from-[#2f54eb] to-[#adc6ff]",
    outline: [
      { chapter: "第1章 临床采集", lessons: ["问诊策略", "舌脉同步", "记录规范"] },
      { chapter: "第2章 证候构建", lessons: ["证据链", "病机图", "风险识别"] },
    ],
  },
  {
    slug: "mooc-zhongyao-cdutcm",
    title: "中药学（成都中医药大学）",
    school: "成都中医药大学",
    period: "2026-04-07 ~ 2026-07-07",
    weeks: "12周",
    students: 211,
    score: "4.8",
    hours: "36课时",
    level: "中级",
    summary: "中药性味归经与临床配伍实训。",
    coverTone: "from-[#52c41a] to-[#b7eb8f]",
    outline: [
      { chapter: "第1章 性味归经", lessons: ["四气五味", "升降浮沉", "配伍禁忌"] },
      { chapter: "第2章 用药策略", lessons: ["核心药群", "剂量控制", "动态调整"] },
    ],
  },
  {
    slug: "mooc-zhongyao-hactcm",
    title: "中药学（湖南中医药大学）",
    school: "湖南中医药大学",
    period: "2026-04-14 ~ 2026-07-14",
    weeks: "10周",
    students: 174,
    score: "4.6",
    hours: "30课时",
    level: "中级",
    summary: "注重药物辨识与方证联动。",
    coverTone: "from-[#1677ff] to-[#91caff]",
    outline: [
      { chapter: "第1章 药性基础", lessons: ["药物分类", "功效归纳", "药对关系"] },
      { chapter: "第2章 临床联动", lessons: ["组方原则", "证候对照", "复诊调整"] },
    ],
  },
  {
    slug: "mooc-zhongyao-njutcm",
    title: "中药学（南中医）",
    school: "南京中医药大学",
    period: "2026-04-16 ~ 2026-07-16",
    weeks: "10周",
    students: 169,
    score: "4.6",
    hours: "30课时",
    level: "中级",
    summary: "药性到处方策略的进阶路线。",
    coverTone: "from-[#722ed1] to-[#d3adf7]",
    outline: [
      { chapter: "第1章 药性认知", lessons: ["药材辨识", "炮制差异", "功效边界"] },
      { chapter: "第2章 配伍实践", lessons: ["药味组合", "剂量层级", "用药安全"] },
    ],
  },
  {
    slug: "mooc-zhongyaoxue",
    title: "中药学总论（慕课）",
    school: "联盟课程",
    period: "2026-04-11 ~ 2026-07-11",
    weeks: "10周",
    students: 240,
    score: "4.7",
    hours: "34课时",
    level: "基础",
    summary: "中药学核心知识的系统化课程。",
    coverTone: "from-[#fa541c] to-[#ffbb96]",
    outline: [
      { chapter: "第1章 中药基础", lessons: ["起源发展", "分类体系", "使用规范"] },
      { chapter: "第2章 重点药群", lessons: ["解表类", "温里类", "补益类"] },
    ],
  },
]

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const defaultCourse = moocCourses[0]

function findCourseBySlug(slug: string) {
  return moocCourses.find((course) => course.slug === slug)
}

export default function LearningCoursesMoocPage() {
  const location = useLocation()
  const [tab, setTab] = useState<"intro" | "outline" | "review">("outline")

  const slug = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean)
    return parts[parts.length - 1] || "mooc"
  }, [location.pathname])

  const current = useMemo(() => {
    if (slug === "mooc" || slug === "mooc-detail") return defaultCourse
    return findCourseBySlug(slug) || defaultCourse
  }, [slug])

  const moocStats = useMemo(() => {
    const totalCourses = moocCourses.length
    const totalStudents = moocCourses.reduce((acc, item) => acc + item.students, 0)
    const avgScore = (moocCourses.reduce((acc, item) => acc + Number(item.score), 0) / totalCourses).toFixed(1)
    const totalHours = moocCourses.reduce((acc, item) => acc + Number(item.hours.replace("课时", "")), 0)
    return { totalCourses, totalStudents, avgScore, totalHours }
  }, [])

  const isList = slug === "mooc"

  if (isList) {
    return (
      <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
        <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
          <p className="text-xs tracking-[0.2em] text-[#8c7a58]">MOOC TRAINING</p>
          <h2 className="mt-2 text-3xl font-bold text-[#2f4f1f]">慕课培训</h2>
          <p className="mt-2 text-sm text-[#666]">流程第 2/5 步：院校联合课程入口与系统化学习路线。</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
              <span
                key={step}
                className={`rounded-full border px-3 py-1 ${
                  idx < 1
                    ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                    : idx === 1
                      ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                      : "border-[#e5e7eb] bg-white text-[#6b7280]"
                }`}
              >
                {idx + 1}. {step}
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/index" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：传承首页</Link>
            <Link to="/chuancheng/pages/course/detail" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">下一步：课程详情</Link>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-4">
          <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
            <p className="text-xs text-[#1d4ed8]">课程数量</p>
            <p className="mt-1 text-2xl font-bold text-[#2563eb]">{moocStats.totalCourses}</p>
          </article>
          <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
            <p className="text-xs text-[#166534]">累计学员</p>
            <p className="mt-1 text-2xl font-bold text-[#15803d]">{moocStats.totalStudents}</p>
          </article>
          <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
            <p className="text-xs text-[#c2410c]">平均评分</p>
            <p className="mt-1 text-2xl font-bold text-[#c2410c]">{moocStats.avgScore}</p>
          </article>
          <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
            <p className="text-xs text-[#be123c]">总课时</p>
            <p className="mt-1 text-2xl font-bold text-[#be123c]">{moocStats.totalHours}</p>
          </article>
        </section>

        <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {moocCourses.map((item) => (
              <Link
                key={item.slug}
                to={`/chuancheng/pages/course/${item.slug}`}
                className="rounded-xl border border-[#eaf6df] bg-[#fcfff9] p-4 transition hover:border-[#c6ed9f] hover:bg-[#f6ffed]"
              >
                <div className={`flex h-28 items-center justify-center rounded-lg bg-gradient-to-br ${item.coverTone} text-center text-white`}>
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs opacity-90">{item.school}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#5d7d44]">{item.hours} · {item.level}</p>
                <p className="mt-1 text-xs text-[#90a57a]">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="bg-[#f5f5f5] pb-8">
      <section className="bg-[#3a3a3a] py-8">
        <div className="mx-auto max-w-6xl px-4 text-white md:px-6">
          <p className="text-xs text-white/65">
            <Link to="/chuancheng/index" className="hover:text-white">首页</Link>
            <span className="mx-2">&gt;</span>
            <Link to="/chuancheng/pages/course/mooc" className="hover:text-white">慕课培训</Link>
            <span className="mx-2">&gt;</span>
            <span>{current.title}</span>
          </p>
          <p className="mt-2 text-sm text-white/80">流程第 3/5 步：课程详情</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
              <span
                key={step}
                className={`rounded-full border px-3 py-1 ${
                  idx < 2
                    ? "border-[#86efac]/40 bg-[#1f2a22] text-[#86efac]"
                    : idx === 2
                      ? "border-[#f59e0b]/40 bg-[#2c2416] text-[#fbbf24]"
                      : "border-[#374151] bg-transparent text-[#9ca3af]"
                }`}
              >
                {idx + 1}. {step}
              </span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/pages/course/mooc" className="inline-flex h-9 items-center rounded-md border border-[#4b5563] px-3 text-sm text-white/90 hover:bg-[#1f2937]">上一步：课程中心</Link>
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">下一步：活动中心</Link>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-[320px_1fr]">
            <div className={`h-52 rounded-xl bg-gradient-to-br ${current.coverTone} p-6`}>
              <div className="flex h-full flex-col justify-between text-white">
                <p className="text-sm">{current.school}</p>
                <p className="text-2xl font-bold">{current.title}</p>
                <p className="text-xs opacity-90">{current.hours} · {current.level}</p>
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold">{current.title}</h1>
              <p className="mt-3 text-sm text-white/85">开课时间：{current.period}，共 {current.weeks}</p>
              <span className="mt-4 inline-block rounded bg-[#ff6633] px-3 py-1 text-xs">第一期</span>
              <p className="mt-4 text-sm text-white/85">{current.summary}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#eee] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm md:px-6">
          <div className="flex flex-wrap gap-6 text-[#666]">
            <span>已进行至第3周</span>
            <span>参加人数：{current.students}</span>
            <span>综合评分：{current.score}</span>
            <button type="button" className="text-[#999] hover:text-[#ff6633]">☆ 收藏</button>
          </div>
          <Link to="/chuancheng/pages/course/video-study" className="rounded-md bg-[#ff6633] px-4 py-2 text-white">
            报名参加
          </Link>
        </div>
      </section>

      <main className="mx-auto mt-6 grid max-w-6xl gap-6 px-4 md:grid-cols-[1fr_300px] md:px-6">
        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="flex border-b border-[#eee] px-3 text-sm">
            <button type="button" onClick={() => setTab("intro")} className={`px-4 py-3 ${tab === "intro" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>
              课程介绍
            </button>
            <button type="button" onClick={() => setTab("outline")} className={`px-4 py-3 ${tab === "outline" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>
              学习大纲
            </button>
            <button type="button" onClick={() => setTab("review")} className={`px-4 py-3 ${tab === "review" ? "border-b-2 border-[#ff6633] text-[#ff6633]" : "text-[#666]"}`}>
              课程评价
            </button>
          </div>

          <div className="p-5">
            {tab === "intro" ? (
              <div>
                <h3 className="text-base font-semibold text-[#333]">课程简介</h3>
                <p className="mt-3 text-sm leading-7 text-[#666]">{current.summary} 课程采用“讲解 + 练习 + 复盘”结构，帮助学员形成稳定的中医学习闭环。</p>
              </div>
            ) : null}

            {tab === "outline" ? (
              <div className="space-y-6">
                {current.outline.map((chapter) => (
                  <article key={chapter.chapter}>
                    <h3 className="border-b border-[#eee] pb-3 text-base font-semibold text-[#333]">{chapter.chapter}</h3>
                    <div className="mt-3 space-y-2">
                      {chapter.lessons.map((lesson) => (
                        <Link key={lesson} to="/chuancheng/pages/course/video-study" className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-[#fafafa]">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#ddd] text-[10px] text-[#999]">○</span>
                          <span className="text-sm text-[#333]">{lesson}</span>
                        </Link>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}

            {tab === "review" ? (
              <div className="space-y-3">
                {["课程结构清晰，便于临床应用。", "章节练习设计合理，复盘效率高。", "讲师讲解深入浅出，推荐继续学习。"].map((text, idx) => (
                  <article key={idx} className="rounded-lg border border-[#f0f0f0] bg-[#fcfcfc] p-3 text-sm text-[#666]">{text}</article>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h3 className="mb-3 border-l-2 border-[#ff6633] pl-2 text-sm font-semibold text-[#333]">教学团队</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e0f0ff] text-lg">👩‍🏫</div>
                <div><p className="text-[#333]">主讲教师</p><p className="text-xs text-[#999]">{current.school}</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff2e8] text-lg">🧑‍⚕️</div>
                <div><p className="text-[#333]">临床导师</p><p className="text-xs text-[#999]">中原火神扶阳传承团队</p></div>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h3 className="mb-3 border-l-2 border-[#ff6633] pl-2 text-sm font-semibold text-[#333]">学习建议</h3>
            <div className="space-y-2 text-xs text-[#6b7280]">
              <p className="rounded-md bg-[#fff8f3] px-3 py-2">1. 先完成当前章节，再进入活动中心报名实践活动。</p>
              <p className="rounded-md bg-[#fff8f3] px-3 py-2">2. 每周复盘一次课程笔记，保证知识闭环。</p>
              <p className="rounded-md bg-[#fff8f3] px-3 py-2">3. 课程完成后到用户中心查看证书与待办。</p>
            </div>
          </section>

          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h3 className="mb-3 border-l-2 border-[#ff6633] pl-2 text-sm font-semibold text-[#333]">相关课程</h3>
            <div className="space-y-2">
              {moocCourses.filter((item) => item.slug !== current.slug).slice(0, 5).map((item) => (
                <Link key={item.slug} to={`/chuancheng/pages/course/${item.slug}`} className="block rounded-lg border border-[#f0f0f0] p-3 hover:border-[#ffd8bf] hover:bg-[#fffaf7]">
                  <p className="line-clamp-2 text-xs font-medium text-[#333]">{item.title}</p>
                  <p className="mt-1 text-[11px] text-[#999]">{item.students} 人参加</p>
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </main>
    </div>
  )
}

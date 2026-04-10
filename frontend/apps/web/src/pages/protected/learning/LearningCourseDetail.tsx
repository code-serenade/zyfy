import { useMemo, useState } from "react"
import { Link, useLocation } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getLearningCourseApi, listLearningCoursesApi } from "@/api"

type LocalMeta = {
  title: string
  subtitle: string
  tags: string[]
  stats: [string, string, string]
  chapters: Array<{ title: string; duration: string; status?: "playing" | "done" }>
}

const ARTICLE_META: Record<string, LocalMeta> = {
  "article-linzheng": {
    title: "卢氏临证专题",
    subtitle: "围绕典型医案拆解证候、处方与复诊调方逻辑。",
    tags: ["医案", "临证", "复盘"],
    stats: ["20-35 分钟", "中级", "医案复盘"],
    chapters: [
      { title: "临证总纲", duration: "12:30", status: "playing" },
      { title: "核心病机", duration: "18:20", status: "done" },
      { title: "复诊调方", duration: "16:10" },
    ],
  },
  "article-guizhi": {
    title: "桂枝法与附子法",
    subtitle: "比较两法适应证、禁忌与联合应用边界。",
    tags: ["治法", "桂枝", "附子"],
    stats: ["25 分钟", "中级", "治法对照"],
    chapters: [
      { title: "桂枝法辨析", duration: "11:40", status: "playing" },
      { title: "附子法边界", duration: "14:20", status: "done" },
      { title: "联合使用策略", duration: "19:05" },
    ],
  },
  "article-shezhen": {
    title: "全息舌诊图文课",
    subtitle: "从舌质、苔色、津液到动态变化进行图文解读。",
    tags: ["舌诊", "图文", "诊断"],
    stats: ["30 分钟", "进阶", "图谱训练"],
    chapters: [
      { title: "舌质判读", duration: "10:20", status: "playing" },
      { title: "舌苔变化", duration: "13:50", status: "done" },
      { title: "动态评估", duration: "18:30" },
    ],
  },
  "article-yangzhuyin": {
    title: "阳主阴从论",
    subtitle: "系统梳理扶阳核心理论与临床落地原则。",
    tags: ["理论", "扶阳", "核心"],
    stats: ["40 分钟", "高级", "理论体系"],
    chapters: [
      { title: "理论起点", duration: "15:20", status: "playing" },
      { title: "临床映射", duration: "21:00", status: "done" },
      { title: "边界与反思", duration: "16:45" },
    ],
  },
}

const VIDEO_META: Record<string, LocalMeta> = {
  "video-study": {
    title: "中原火神扶阳传承导论",
    subtitle: "中原火神扶阳学派知识学习总入口。",
    tags: ["视频", "导论", "总览"],
    stats: ["2h 30m", "12 章", "支持倍速"],
    chapters: [
      { title: "1.1 中原火神扶阳传承百年", duration: "35:40", status: "playing" },
      { title: "1.2 中原火神扶阳传承理论核心", duration: "42:15", status: "done" },
      { title: "1.3 名师与高徒传承", duration: "28:30" },
      { title: "2.1 道术乃合", duration: "38:20" },
      { title: "2.2 坎离水火理论", duration: "45:00" },
      { title: "3.1 脉法药三位一体", duration: "52:30" },
    ],
  },
  "video-yixue": {
    title: "扶阳医学视频课",
    subtitle: "核心概念与临床思维框架的视频化讲解。",
    tags: ["视频", "理论", "框架"],
    stats: ["2h", "10 章", "课堂笔记"],
    chapters: [
      { title: "扶阳医学基础", duration: "23:20", status: "playing" },
      { title: "寒热虚实总论", duration: "28:10", status: "done" },
      { title: "核心病机图谱", duration: "25:40" },
    ],
  },
  "video-zhibing": {
    title: "扶阳治病视频课",
    subtitle: "从辨证到用方的真实临床案例解析。",
    tags: ["视频", "治病", "案例"],
    stats: ["3h", "14 章", "病例解析"],
    chapters: [
      { title: "病程拆解方法", duration: "31:10", status: "playing" },
      { title: "证候归纳", duration: "34:20", status: "done" },
      { title: "处方验证", duration: "29:40" },
    ],
  },
  "video-guizhi": {
    title: "桂枝法实操视频",
    subtitle: "聚焦营卫失调场景下的处方与随访。",
    tags: ["视频", "桂枝法", "实操"],
    stats: ["1h 50m", "8 章", "处方演练"],
    chapters: [
      { title: "桂枝法总论", duration: "22:30", status: "playing" },
      { title: "方证边界", duration: "18:40", status: "done" },
      { title: "随访调方", duration: "20:30" },
    ],
  },
  "video-linzheng": {
    title: "临证复盘视频",
    subtitle: "复盘高频病程，建立可复用诊疗套路。",
    tags: ["视频", "医案", "复盘"],
    stats: ["2h 10m", "11 章", "病程串讲"],
    chapters: [
      { title: "主诉到病机", duration: "26:10", status: "playing" },
      { title: "证据拼图", duration: "24:55", status: "done" },
      { title: "疗效评估", duration: "22:20" },
    ],
  },
  "video-maifa": {
    title: "脉法专题视频",
    subtitle: "脉象判读到治疗策略联动。",
    tags: ["视频", "脉诊", "判读"],
    stats: ["2h", "9 章", "脉象联动"],
    chapters: [
      { title: "浮沉迟数", duration: "18:40", status: "playing" },
      { title: "滑涩弦紧", duration: "21:00", status: "done" },
      { title: "脉法与方药", duration: "19:20" },
    ],
  },
  "video-shezhen": {
    title: "舌诊专题视频",
    subtitle: "舌象观察与处方调整的关键关系。",
    tags: ["视频", "舌诊", "处方"],
    stats: ["1h 40m", "7 章", "舌象拆解"],
    chapters: [
      { title: "舌质分层", duration: "16:10", status: "playing" },
      { title: "舌苔映射", duration: "15:40", status: "done" },
      { title: "舌脉合参", duration: "18:00" },
    ],
  },
  "video-yangzhuyin": {
    title: "阳主阴从视频精讲",
    subtitle: "理论要点与临床使用边界。",
    tags: ["视频", "理论", "精讲"],
    stats: ["2h 20m", "12 章", "理论精讲"],
    chapters: [
      { title: "阳主阴从总论", duration: "24:30", status: "playing" },
      { title: "经典原文解读", duration: "26:40", status: "done" },
      { title: "临床边界讨论", duration: "23:50" },
    ],
  },
}

const DETAIL_META: Record<string, LocalMeta> = {
  "detail-guizhi": {
    title: "桂枝法专项训练营",
    subtitle: "从理论、辨证、处方到复诊调整的全链路训练。",
    tags: ["进阶", "训练营", "桂枝法"],
    stats: ["8 周", "阶段作业", "证书考核"],
    chapters: [
      { title: "理论导入", duration: "第1周", status: "playing" },
      { title: "病例演练", duration: "第2-5周", status: "done" },
      { title: "结业考核", duration: "第8周" },
    ],
  },
  "detail-linzheng": {
    title: "卢氏临证医案精修",
    subtitle: "围绕真实病程建立临床决策模型。",
    tags: ["进阶", "医案", "精修"],
    stats: ["6 周", "案例复盘", "导师点评"],
    chapters: [
      { title: "病程拆解", duration: "第1-2周", status: "playing" },
      { title: "决策建模", duration: "第3-5周", status: "done" },
      { title: "复诊评估", duration: "第6周" },
    ],
  },
  "detail-shezhen": {
    title: "全息舌诊与脉诊联合判读",
    subtitle: "诊断标准化与临床一致性训练。",
    tags: ["进阶", "舌脉", "判读"],
    stats: ["10 周", "标准化", "测评"],
    chapters: [
      { title: "采集标准", duration: "第1-3周", status: "playing" },
      { title: "联合判读", duration: "第4-8周", status: "done" },
      { title: "最终测评", duration: "第10周" },
    ],
  },
  "detail-yangzhuyin": {
    title: "阳主阴从核心理论班",
    subtitle: "理论体系与临床应用的高密度课程。",
    tags: ["进阶", "理论", "体系"],
    stats: ["8 周", "理论框架", "结业测评"],
    chapters: [
      { title: "理论底盘", duration: "第1-2周", status: "playing" },
      { title: "应用实战", duration: "第3-6周", status: "done" },
      { title: "结业答辩", duration: "第8周" },
    ],
  },
}

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

function sectionTitle(mode: "article" | "video" | "detail") {
  if (mode === "article") return "图文专栏详情"
  if (mode === "video") return "视频课程详情"
  return "理论课程详情"
}

function statusBadge(status?: "playing" | "done") {
  if (status === "playing") return <span className="ml-2 rounded bg-[#ff6633] px-2 py-0.5 text-[10px] text-white">播放中</span>
  if (status === "done") return <span className="ml-2 rounded bg-[#52c41a] px-2 py-0.5 text-[10px] text-white">已学</span>
  return null
}

export default function LearningCourseDetailPage() {
  const location = useLocation()
  const slug = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean)
    return parts[parts.length - 1] || "detail"
  }, [location.pathname])

  const mode = useMemo<"article" | "video" | "detail">(() => {
    if (slug.startsWith("article-")) return "article"
    if (slug.startsWith("video-")) return "video"
    return "detail"
  }, [slug])

  const localMeta = useMemo(() => {
    if (mode === "article") return ARTICLE_META[slug] || ARTICLE_META["article-yangzhuyin"]
    if (mode === "video") return VIDEO_META[slug] || VIDEO_META["video-study"]
    return DETAIL_META[slug] || DETAIL_META["detail-yangzhuyin"]
  }, [mode, slug])

  const [courseId, setCourseId] = useState("")

  const chapterStats = useMemo(() => {
    const total = localMeta.chapters.length
    const done = localMeta.chapters.filter((c) => c.status === "done").length
    const playing = localMeta.chapters.filter((c) => c.status === "playing").length
    const progress = total > 0 ? Math.round(((done + playing * 0.5) / total) * 100) : 0
    return { total, done, playing, progress }
  }, [localMeta])

  const workflowNotes = useMemo(
    () => [
      "主流程：课程详情学习 -> 活动中心实践 -> 用户中心复盘。",
      `章节 ${chapterStats.total}，已学 ${chapterStats.done}，进行中 ${chapterStats.playing}。`,
      `当前学习完成度 ${chapterStats.progress}%。`,
    ],
    [chapterStats.total, chapterStats.done, chapterStats.playing, chapterStats.progress]
  )

  const courseDetailQuery = useQuery({
    queryKey: ["learning", "course-detail", courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => getLearningCourseApi(courseId.trim()),
  })

  const recommendQuery = useQuery({
    queryKey: ["learning", "course-recommend", mode],
    queryFn: () => listLearningCoursesApi({ course_type: mode === "detail" ? undefined : mode }),
  })

  if (mode === "video") {
    return (
      <div className="overflow-hidden bg-black">
        <section className="border-b border-[#222] bg-[#111] px-4 py-3 text-xs text-white/70 md:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/chuancheng/pages/course/list" className="hover:text-white">理论课程</Link>
            <span className="mx-1">/</span>
            <span>{localMeta.title}</span>
          </div>
          <p className="mt-2 text-xs text-white/80">流程第 3/5 步：课程详情</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
              <span key={step} className={`rounded-full border px-2.5 py-1 ${idx < 2 ? "border-[#86efac]/40 bg-[#1f2a22] text-[#86efac]" : idx === 2 ? "border-[#f59e0b]/40 bg-[#2c2416] text-[#fbbf24]" : "border-[#374151] bg-transparent text-[#9ca3af]"}`}>
                {idx + 1}. {step}
              </span>
            ))}
          </div>
          <div className="mt-2 rounded-lg border border-[#374151] bg-[#111827] p-2">
            <p className="text-xs text-[#fbbf24]">主流程动作</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link to="/chuancheng/pages/course/list" className="rounded border border-[#4b5563] px-3 py-1 text-white/90 hover:bg-[#1f2937]">上一步：课程中心</Link>
              <Link to="/chuancheng/pages/activity/list" className="rounded bg-[#ff6633] px-3 py-1 text-white">主流程下一步：活动中心</Link>
            </div>
          </div>
        </section>

        <main className="flex min-h-[calc(100vh-120px)]">
          <aside className="hidden w-14 flex-col items-center gap-3 border-r border-[#222] bg-[#111] py-6 text-[#888] md:flex">
            <button type="button" className="w-10 rounded-lg bg-[#1f1f1f] py-2 text-xs text-[#ff6633]">目录</button>
            <button type="button" className="w-10 rounded-lg py-2 text-xs hover:bg-[#1f1f1f]">笔记</button>
            <button type="button" className="w-10 rounded-lg py-2 text-xs hover:bg-[#1f1f1f]">资源</button>
          </aside>

          <section className="flex flex-1 flex-col">
            <div className="relative flex-1 bg-[linear-gradient(135deg,#667eea_0%,#764ba2_50%,#f093fb_100%)] p-8 text-white">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs">中原火神扶阳传承</span>
              <div className="mt-12 text-center">
                <p className="text-4xl font-bold">第1章</p>
                <p className="mt-3 text-3xl">{localMeta.title}</p>
                <p className="mx-auto mt-5 max-w-3xl rounded-lg bg-white/90 px-6 py-3 text-sm text-[#333]">中原火神扶阳传承平台精品课堂</p>
                <p className="mt-5 text-lg text-[#ffd666]">{localMeta.subtitle}</p>
              </div>
              <div className="absolute right-6 bottom-6 flex h-44 w-32 items-center justify-center rounded-lg bg-black/40 text-4xl">👩‍🏫</div>
            </div>

            <div className="flex items-center gap-3 border-t border-[#222] bg-black px-4 py-3 text-white">
              <button type="button" className="text-lg">⏸</button>
              <span className="text-xs">00:03 / 06:54</span>
              <div className="h-1 flex-1 rounded bg-[#333]"><div className="h-full w-[8%] rounded bg-[#ff6633]" /></div>
              <button type="button" className="rounded border border-[#555] px-2 py-1 text-xs">高清</button>
              <button type="button" className="rounded border border-[#555] px-2 py-1 text-xs">1x</button>
              <button type="button" className="text-sm">⛶</button>
            </div>
          </section>

          <aside className="hidden w-80 border-l border-[#222] bg-[#161616] md:block">
            <div className="border-b border-[#222] px-4 py-3 text-sm text-white">📋 课程目录</div>
            <div className="space-y-1 p-2">
              {localMeta.chapters.map((item) => (
                <button key={item.title} type="button" className="w-full rounded-lg px-3 py-2 text-left hover:bg-[#222]">
                  <p className="text-sm text-white">
                    {item.title}
                    {statusBadge(item.status)}
                  </p>
                  <p className="mt-1 text-xs text-[#888]">{item.duration}</p>
                </button>
              ))}
            </div>
          </aside>
        </main>
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-[#f5f5f5] p-4 md:p-6">
      <section className="rounded-xl bg-white p-6 shadow-sm">
        <div className="text-sm text-[#999]">
          <Link to="/chuancheng/pages/course/list" className="text-[#666] hover:text-[#ff6633]">课程列表</Link>
          <span className="mx-2">/</span>
          <span>{sectionTitle(mode)}</span>
        </div>
        <p className="mt-3 text-sm text-[#666]">流程第 3/5 步：课程详情</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 2
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 2
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#ffd9c8] bg-[#fff5f0] p-3">
          <p className="text-sm font-semibold text-[#cf5a2b]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#ffd9c8] bg-white px-3 py-2 text-xs text-[#9a5d45]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/chuancheng/pages/course/list" className="inline-flex h-9 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-sm text-[#374151]">上一步：课程中心</Link>
            <Link to="/chuancheng/pages/activity/list" className="inline-flex h-9 items-center rounded-md bg-[#ff6633] px-3 text-sm text-white">主流程下一步：活动中心</Link>
          </div>
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-[420px_1fr]">
          <div className="flex h-64 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#ff8c00_0%,#ff6633_100%)] text-5xl text-white">📚</div>
          <div>
            <h2 className="text-3xl font-semibold text-[#2a2a2a]">{localMeta.title}</h2>
            <p className="mt-2 text-sm text-[#666]">{localMeta.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {localMeta.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-[#fff3ee] px-3 py-1 text-xs text-[#ff6633]">{tag}</span>
              ))}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {localMeta.stats.map((v) => (
                <div key={v} className="rounded-md border border-[#eee] bg-[#fafafa] p-2 text-sm text-[#444]">{v}</div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" className="h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white">继续学习</button>
              <Link to="/chuancheng/pages/course/list" className="inline-flex h-10 items-center rounded-md border border-[#ddd] px-4 text-sm text-[#666]">返回课程列表</Link>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <article className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] p-3">
                <p className="text-xs text-[#1d4ed8]">章节总数</p>
                <p className="mt-1 text-2xl font-bold text-[#2563eb]">{chapterStats.total}</p>
              </article>
              <article className="rounded-lg border border-[#dcfce7] bg-[#f0fdf4] p-3">
                <p className="text-xs text-[#166534]">已学习</p>
                <p className="mt-1 text-2xl font-bold text-[#15803d]">{chapterStats.done}</p>
              </article>
              <article className="rounded-lg border border-[#ffedd5] bg-[#fff7ed] p-3">
                <p className="text-xs text-[#c2410c]">学习中</p>
                <p className="mt-1 text-2xl font-bold text-[#c2410c]">{chapterStats.playing}</p>
              </article>
              <article className="rounded-lg border border-[#fee2e2] bg-[#fff1f2] p-3">
                <p className="text-xs text-[#be123c]">完成度</p>
                <p className="mt-1 text-2xl font-bold text-[#be123c]">{chapterStats.progress}%</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <article className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">课程介绍</h3>
            <p className="mt-3 text-sm leading-7 text-[#555]">
              本模块围绕“概念定义 → 临床辨证 → 处方落地 → 复诊验证”展开，结合中原火神扶阳传承体系中的核心证候判断方法，
              以真实病程演示辨证到处方的决策逻辑。
            </p>
          </article>

          <article className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">学习大纲</h3>
            <div className="mt-3 space-y-2 text-sm text-[#555]">
              {localMeta.chapters.map((item) => (
                <div key={item.title} className="rounded-lg border border-[#efefef] p-3">
                  {item.title}
                  <span className="ml-2 text-xs text-[#999]">{item.duration}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">后端课程详情（真实数据）</h3>
            <input value={courseId} onChange={(e) => setCourseId(e.target.value)} placeholder="课程ID" className="mt-3 h-10 w-full rounded-md border border-[#e5e5e5] px-3 text-sm outline-none focus:border-[#ff6633]" />
            {courseDetailQuery.data ? (
              <div className="mt-4 space-y-2 text-sm text-[#666]">
                <p><span className="font-medium text-[#333]">标题：</span>{courseDetailQuery.data.title}</p>
                <p><span className="font-medium text-[#333]">类型：</span>{courseDetailQuery.data.course_type}</p>
                <p><span className="font-medium text-[#333]">分类：</span>{courseDetailQuery.data.category_id || "-"}</p>
                <p><span className="font-medium text-[#333]">简介：</span>{courseDetailQuery.data.summary || "暂无简介"}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#999]">输入 course_id 查看后端真实课程详情。</p>
            )}
          </article>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">学习建议</h3>
            <div className="mt-3 space-y-2 text-sm text-[#555]">
              <p className="rounded-lg bg-[#fff8f3] px-3 py-2">1. 先完成“学习中”章节，再进入活动中心报名对应实践。</p>
              <p className="rounded-lg bg-[#fff8f3] px-3 py-2">2. 课程详情页建议和用户中心学习记录同步核对。</p>
              <p className="rounded-lg bg-[#fff8f3] px-3 py-2">3. 学完后进入活动中心完成技能认证闭环。</p>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">课程团队</h3>
            <div className="mt-3 space-y-3 text-sm text-[#555]">
              {["主讲：张老师", "助教：李老师", "班主任：周老师"].map((t) => (
                <div key={t} className="rounded-lg border border-[#efefef] p-3">{t}</div>
              ))}
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#333]">相关推荐</h3>
            <div className="mt-3 space-y-2">
              {(recommendQuery.data ?? []).slice(0, 8).map((course) => (
                <button key={course.course_id} type="button" onClick={() => setCourseId(course.course_id)} className="w-full rounded-lg border border-[#efefef] bg-[#fcfcfc] p-3 text-left text-sm transition hover:border-[#ffccb8] hover:bg-[#fff8f5]">
                  <p className="line-clamp-2 font-medium text-[#333]">{course.title}</p>
                  <p className="mt-1 text-xs text-[#999]">{course.course_type} · {course.course_id.slice(0, 8)}</p>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </div>
  )
}

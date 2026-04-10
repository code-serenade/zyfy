import { Link } from "react-router"

type CourseCard = {
  title: string
  students: string
  to: string
  type: string
  teacher: string
}

const videoCourses: CourseCard[] = [
  {
    title: "中原火神扶阳传承导论",
    students: "1280人学习",
    to: "/chuancheng/pages/course/detail-yangzhuyin",
    type: "视频",
    teacher: "扶阳传承教研组",
  },
  {
    title: "阳主阴从论",
    students: "956人学习",
    to: "/chuancheng/pages/course/detail-yangzhuyin",
    type: "视频",
    teacher: "卢氏传承师资",
  },
  {
    title: "中原火神扶阳全息舌诊",
    students: "823人学习",
    to: "/chuancheng/pages/course/detail-shezhen",
    type: "视频",
    teacher: "舌诊教学组",
  },
  {
    title: "桂枝法与附子法",
    students: "1567人学习",
    to: "/chuancheng/pages/course/detail-guizhi",
    type: "视频",
    teacher: "临床方药组",
  },
]

const knowledgeCards = [
  {
    icon: "🔥",
    title: "阳主阴从论",
    desc: "核心理论：阳为主，阴为从，扶阳以立命。",
    to: "/chuancheng/pages/course/article-yangzhuyin",
  },
  {
    icon: "💊",
    title: "桂枝法与附子法",
    desc: "中原火神扶阳三法精要与治法组合。",
    to: "/chuancheng/pages/course/article-guizhi",
  },
  {
    icon: "👅",
    title: "全息舌诊",
    desc: "舌脉相应，四诊合参的舌象辨证框架。",
    to: "/chuancheng/pages/course/article-shezhen",
  },
  {
    icon: "📋",
    title: "临证实践",
    desc: "脉法药三位一体临床运用与医案复盘。",
    to: "/chuancheng/pages/course/article-linzheng",
  },
]

const CHUANCHENG_FLOW_STEPS = ["传承首页", "课程中心", "课程详情", "活动中心", "用户中心"] as const

const quickEntries = [
  { title: "理论课程", to: "/chuancheng/pages/course/premium", desc: "精品课程与专题学习", tag: "课程" },
  { title: "慕课培训", to: "/chuancheng/pages/course/mooc", desc: "院校公开课与系统训练", tag: "慕课" },
  { title: "技能活动", to: "/chuancheng/pages/activity/skills", desc: "技能打卡与测评活动", tag: "活动" },
  { title: "AI 助学", to: "/chuancheng/pages/ai/botrix", desc: "学习问答与内容辅助", tag: "AI" },
  { title: "用户中心", to: "/chuancheng/pages/user/center", desc: "我的课程、证书、任务清单", tag: "个人" },
  { title: "消息反馈", to: "/chuancheng/pages/message/list", desc: "站内通知与反馈处理", tag: "消息" },
]

export default function LearningHubPage() {
  const workflowNotes = [
    "主流程：传承首页总览 -> 课程中心 -> 课程详情。",
    "建议先从课程中心进入，再到活动中心完成实践。",
    "学习资产与任务进度在用户中心闭环管理。",
  ]

  return (
    <div className="space-y-8 pb-4">
      <section className="overflow-hidden rounded-2xl border border-[#ffd9c6] bg-[linear-gradient(130deg,#ff6633_0%,#ff8855_45%,#ffb069_100%)] p-6 text-white md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs tracking-[0.2em] text-white/90">CHUANCHENG LEARNING HUB</p>
            <h1 className="mt-2 text-3xl font-semibold md:text-4xl">中原火神扶阳传承培训</h1>
            <p className="mt-3 text-sm text-white/90 md:text-base">医学传承 · 阳主阴从 · 脉法药三位一体</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/chuancheng/pages/course/premium" className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#ff6633]">
                开始学习
              </Link>
              <Link to="/chuancheng/pages/user/center" className="rounded-full border border-white/45 bg-white/10 px-5 py-2 text-sm text-white hover:bg-white/20">
                进入个人中心
              </Link>
              <Link to="/chuancheng/pages/activity/skills" className="rounded-full border border-white/45 bg-white/10 px-5 py-2 text-sm text-white hover:bg-white/20">
                进入技能活动
              </Link>
              <Link to="/chuancheng/pages/course/mooc" className="rounded-full border border-white/45 bg-white/10 px-5 py-2 text-sm text-white hover:bg-white/20">
                查看慕课培训
              </Link>
            </div>
            <p className="mt-4 text-sm text-white/90">流程第 1/5 步：传承首页总览</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              {CHUANCHENG_FLOW_STEPS.map((step, idx) => (
                <span
                  key={step}
                  className={`rounded-full border px-3 py-1 ${
                    idx === 0
                      ? "border-white/50 bg-white/20 text-white"
                      : "border-white/35 bg-transparent text-white/85"
                  }`}
                >
                  {idx + 1}. {step}
                </span>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/35 bg-white/15 p-4">
              <p className="text-sm font-semibold text-white">主流程动作</p>
              <div className="mt-2 grid gap-2 md:grid-cols-3">
                {workflowNotes.map((tip) => (
                  <p key={tip} className="rounded-lg border border-white/35 bg-white/15 px-3 py-2 text-xs text-white/95">
                    {tip}
                  </p>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to="/huanzhe/index" className="rounded-full border border-white/45 bg-transparent px-5 py-2 text-sm text-white hover:bg-white/15">
                  上一步：系统首页
                </Link>
                <Link to="/chuancheng/pages/course/list" className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#ff6633]">
                  主流程下一步：课程中心
                </Link>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center text-sm">
            <div className="rounded-xl border border-white/30 bg-white/10 px-4 py-3">
              <p className="text-2xl font-semibold">120+</p>
              <p className="text-white/85">课程资源</p>
            </div>
            <div className="rounded-xl border border-white/30 bg-white/10 px-4 py-3">
              <p className="text-2xl font-semibold">30+</p>
              <p className="text-white/85">临证专题</p>
            </div>
            <div className="rounded-xl border border-white/30 bg-white/10 px-4 py-3">
              <p className="text-2xl font-semibold">4</p>
              <p className="text-white/85">学习路径</p>
            </div>
            <div className="rounded-xl border border-white/30 bg-white/10 px-4 py-3">
              <p className="text-2xl font-semibold">24h</p>
              <p className="text-white/85">在线支持</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[#2a2a2a]">快速入口</h2>
          <Link to="/chuancheng/pages/user/center" className="text-sm text-[#ff6633] hover:underline">更多功能</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickEntries.map((item) => (
            <Link key={item.title} to={item.to} className="rounded-xl border border-[#ffe2d4] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#ffbf9f] hover:bg-[#fffaf7]">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#2f241d]">{item.title}</h3>
                <span className="rounded-full bg-[#fff1e9] px-2.5 py-1 text-[11px] text-[#cf5a2b]">{item.tag}</span>
              </div>
              <p className="mt-2 text-sm text-[#6f6157]">{item.desc}</p>
              <p className="mt-3 text-xs font-medium text-[#d26435]">立即进入</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[#2a2a2a]">推荐课程</h2>
          <Link to="/chuancheng/pages/course/premium" className="text-sm text-[#ff6633] hover:underline">查看全部</Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {videoCourses.map((course, idx) => (
            <Link
              key={`${course.title}-${idx}`}
              to={course.to}
              className="group overflow-hidden rounded-xl border border-[#ffe2d4] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#ffbf9f] hover:shadow-md"
            >
              <div className="h-36 bg-[linear-gradient(135deg,#fdbb9a_0%,#ff7a55_100%)] p-3 text-white">
                <span className="inline-flex rounded bg-black/35 px-2 py-1 text-xs">📹 {course.type}</span>
              </div>
              <div className="p-4">
                <h3 className="mb-2 line-clamp-1 text-[15px] font-medium text-[#333]">{course.title}</h3>
                <p className="mb-3 text-xs text-[#7e6d62]">讲师：{course.teacher}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#ff6633]">免费</span>
                  <span className="text-[#999]">{course.students}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#ffe2d4] bg-[linear-gradient(135deg,#fff8f5_0%,#fff_100%)] p-6 md:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[#2a2a2a]">图文知识传承</h2>
          <Link to="/chuancheng/pages/course/resource" className="text-sm text-[#ff6633] hover:underline">
            进入资源库
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {knowledgeCards.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="rounded-xl border border-[#f7e8df] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#ffbf9f]"
            >
              <div className="mb-3 text-4xl">{item.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-[#333]">{item.title}</h3>
              <p className="text-sm leading-7 text-[#666]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

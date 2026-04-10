import { Link, useLocation } from "react-router"

interface SkillCard {
  id: string
  route: string
  title: string
  subtitle: string
  status: string
  certifiedCount: number
  badge: string
  gradient: string
  accent: string
  desc: string
}

const skillCards: SkillCard[] = [
  {
    id: "skill-maizhen",
    route: "/chuancheng/pages/activity/skill-maizhen",
    title: "脉诊技能认证考核",
    subtitle: "浮沉迟数·辨证施治",
    status: "报名中",
    certifiedCount: 267,
    badge: "常年开放",
    gradient: "from-[#ff8c00] to-[#ff6633]",
    accent: "#ff8c00",
    desc: "覆盖脉象识别、病机推演与处方联动，含视频示范与实操打分。",
  },
  {
    id: "skill-fangji",
    route: "/chuancheng/pages/activity/skill-fangji",
    title: "方剂学技能认证",
    subtitle: "桂枝法·附子法",
    status: "报名中",
    certifiedCount: 593,
    badge: "初/中/高级",
    gradient: "from-[#4caf50] to-[#8bc34a]",
    accent: "#4caf50",
    desc: "围绕君臣佐使与加减化裁，提供组方判卷、禁忌提醒与案例点评。",
  },
  {
    id: "skill-jingluo",
    route: "/chuancheng/pages/activity/skill-jingluo",
    title: "经络腧穴技能认证",
    subtitle: "针灸·推拿·艾灸",
    status: "报名中",
    certifiedCount: 856,
    badge: "初/中/高级",
    gradient: "from-[#9b59b6] to-[#8e44ad]",
    accent: "#9b59b6",
    desc: "聚焦十二正经与奇经八脉，支持穴位定位、路径图谱与错题复盘。",
  },
  {
    id: "skill-fuyang",
    route: "/chuancheng/pages/activity/skill-fuyang",
    title: "中原火神扶阳传承理论认证",
    subtitle: "阳主阴从·脉法药三位一体",
    status: "报名中",
    certifiedCount: 341,
    badge: "高级认证",
    gradient: "from-[#2196f3] to-[#1976d2]",
    accent: "#2196f3",
    desc: "贯穿学派理论与临床场景，输出诊断路径、证据链与治疗策略答辩。",
  },
]

export default function LearningActivitySkillsPage() {
  const location = useLocation()
  const activeSkill =
    skillCards.find((card) => location.pathname.endsWith(card.id)) ?? skillCards[0]

  return (
    <div className="space-y-6 bg-[#f5f5f5] pb-8">
      <section className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,26,55,0.08)] md:px-8">
        <h2 className="text-xl font-semibold text-[#222] md:text-2xl">中原火神扶阳技能认证</h2>
        <p className="mt-2 text-sm leading-6 text-[#666]">选择认证赛道后可直接进入报名与训练任务，全部认证数据写入个人成长档案。</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            to="/chuancheng/pages/activity/list"
            className="inline-flex h-10 items-center rounded-full border border-[#d8d8d8] px-5 text-sm text-[#555] hover:border-[#ff6633] hover:text-[#ff6633]"
          >
            返回活动列表
          </Link>
          <Link
            to="/chuancheng/pages/activity/aigc"
            className="inline-flex h-10 items-center rounded-full bg-[#ff6633] px-5 text-sm font-medium text-white hover:bg-[#f35e2a]"
          >
            打开 AIGC 助手
          </Link>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        {skillCards.map((card) => {
          const active = card.id === activeSkill.id
          return (
            <article
              key={card.id}
              className={`overflow-hidden rounded-2xl border bg-white shadow-[0_10px_24px_rgba(15,26,55,0.08)] transition ${
                active ? "border-[#ff9b79]" : "border-[#ececec]"
              }`}
            >
              <div className={`bg-gradient-to-br ${card.gradient} px-6 py-8 text-white`}>
                <p className="text-xs tracking-[0.2em] text-white/85">技能认证赛道</p>
                <h3 className="mt-2 text-2xl font-semibold leading-9">{card.title}</h3>
                <p className="mt-2 text-sm text-white/90">{card.subtitle}</p>
                <span className="mt-4 inline-flex rounded-full bg-white/25 px-3 py-1 text-xs">{card.badge}</span>
              </div>

              <div className="space-y-4 px-6 py-5">
                <p className="text-sm leading-6 text-[#666]">{card.desc}</p>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="rounded-md bg-[#eef8ef] px-3 py-1 text-[#2e7d32]">{card.status}</span>
                  <span className="text-[#888]">已认证：{card.certifiedCount} 人</span>
                </div>
                <Link
                  to={card.route}
                  className="inline-flex h-10 items-center rounded-full px-5 text-sm font-medium text-white"
                  style={{ backgroundColor: card.accent }}
                >
                  {active ? "当前赛道" : "进入赛道"}
                </Link>
              </div>
            </article>
          )
        })}
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,26,55,0.08)]">
        <h3 className="text-lg font-semibold text-[#222]">当前赛道说明</h3>
        <p className="mt-2 text-sm text-[#555]">{activeSkill.title}</p>
        <p className="mt-2 text-sm leading-6 text-[#666]">{activeSkill.desc}</p>
        <p className="mt-2 text-xs text-[#909090]">考核结果会同步到个人中心与管理后台，不再走静态演示流程。</p>
      </section>
    </div>
  )
}

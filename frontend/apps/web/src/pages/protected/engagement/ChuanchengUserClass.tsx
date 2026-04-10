import { useState } from "react"
import { Link, useLocation } from "react-router"
import ChuanchengUserShell from "@/pages/protected/engagement/ChuanchengUserShell"

type ClassItem = {
  name: string
  intro: string
  teacher: string
  members: number
  period: string
  tone: string
}

const classList: ClassItem[] = [
  {
    name: "扶阳医学入门班（2026 春季）",
    intro: "学习扶阳医学基础理论，掌握阳主阴从辨证思想。",
    teacher: "卢崇汉教授",
    members: 56,
    period: "2026.01.01 - 2026.06.30",
    tone: "from-[#ff6633] to-[#ff8855]",
  },
  {
    name: "方剂学研修班",
    intro: "深入学习桂枝法、附子法等扶阳三法用药配伍。",
    teacher: "彭重善老师",
    members: 42,
    period: "2026.02.01 - 2026.07.31",
    tone: "from-[#4caf50] to-[#8bc34a]",
  },
  {
    name: "脉诊技能提高班",
    intro: "掌握脉法药三位一体治病模式，提升临床辨证能力。",
    teacher: "卢永定传人",
    members: 38,
    period: "2026.03.01 - 2026.08.31",
    tone: "from-[#9b59b6] to-[#8e44ad]",
  },
]

export default function ChuanchengUserClassPage() {
  const location = useLocation()
  const [keyword, setKeyword] = useState("")
  const [joinOpen, setJoinOpen] = useState(false)
  const [joinCode, setJoinCode] = useState("")
  const filtered = classList.filter((c) => c.name.includes(keyword) || c.teacher.includes(keyword))

  return (
    <ChuanchengUserShell title="我的班级" subtitle="用户中心 · 班级与学习社群" pathname={location.pathname}>
      <section className="space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e8e8e8] pb-3">
          <div className="text-sm font-medium text-[#333]">我加入的班级</div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-10 w-full max-w-[260px] items-center rounded-md border border-[#e8e8e8] px-3">
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索我的班级" className="h-full flex-1 border-none bg-transparent text-sm outline-none" />
            <span className="text-[#999]">🔍</span>
          </div>
          <button type="button" onClick={() => setJoinOpen(true)} className="h-10 rounded-md border border-[#ff6633] px-4 text-sm text-[#ff6633] hover:bg-[#ff6633] hover:text-white">
            + 加入班级
          </button>
        </div>

        <div className="space-y-3">
          {filtered.map((item) => (
            <article key={item.name} className="flex flex-wrap items-center gap-4 rounded-lg border border-[#f0f0f0] bg-white p-4">
              <div className={`flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br ${item.tone} text-2xl text-white`}>🔥</div>
              <div className="min-w-[260px] flex-1">
                <p className="text-sm font-semibold text-[#333]">{item.name}</p>
                <p className="mt-1 text-xs text-[#666]">{item.intro}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#999]">
                  <span>👨‍🏫 {item.teacher}</span>
                  <span>👥 {item.members}人</span>
                  <span>📅 {item.period}</span>
                </div>
              </div>
              <Link to="/chuancheng/pages/course/premium" className="h-9 rounded-md bg-[#ff6633] px-4 text-sm leading-9 text-white">进入班级</Link>
            </article>
          ))}
        </div>

        {joinOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#333]">加入班级</h3>
                <button type="button" onClick={() => setJoinOpen(false)} className="text-2xl leading-none text-[#999]">×</button>
              </div>
              <input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="请输入班级码" className="mt-5 h-11 w-full rounded-md border border-[#e8e8e8] px-3 text-sm outline-none focus:border-[#ff6633]" />
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setJoinOpen(false)} className="h-10 rounded-md border border-[#e8e8e8] px-4 text-sm text-[#666]">取消</button>
                <button type="button" disabled={!joinCode.trim()} className="h-10 rounded-md bg-[#ff6633] px-4 text-sm text-white disabled:opacity-40">加入</button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </ChuanchengUserShell>
  )
}

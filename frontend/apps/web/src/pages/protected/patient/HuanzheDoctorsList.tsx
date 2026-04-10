import { useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listDoctorsApi, type DoctorItem } from "@/api"
import { setPatientWorkflowContext } from "@/utils/patientWorkflow"

const patientFlowSteps = ["选择医生", "填写问诊", "医患沟通", "处方确认", "配送追踪"] as const

const flowActions = [
  { label: "上一步：返回首页", to: "/huanzhe/index", style: "secondary" },
  { label: "主流程下一步：挂号付费", to: "/huanzhe/registration-payment", style: "primary" },
]

function modeMeta(mode: string) {
  if (mode === "online") {
    return {
      title: "线上问诊",
      desc: "在家视频问诊，医生远程指导舌诊和井穴自测，方便快捷。",
      button: "选择医生并挂号",
      accent: "from-blue-500 to-blue-600",
    }
  }
  return {
    title: "线下问诊",
    desc: "到中医馆面诊，医生现场把脉诊疗，深入了解病情。",
    button: "选择医生并挂号",
    accent: "from-[#8b1a1a] to-[#b91c1c]",
  }
}

function availability(doctor: DoctorItem, mode: string) {
  if (mode === "online" && !doctor.online_enabled) return { text: "暂不可约", canBook: false, className: "bg-slate-100 text-slate-600" }
  if (mode !== "online" && !doctor.offline_enabled) return { text: "暂不可约", canBook: false, className: "bg-slate-100 text-slate-600" }
  if (doctor.status === "busy") return { text: "忙碌中", canBook: false, className: "bg-orange-100 text-orange-700" }
  return { text: "可预约", canBook: true, className: "bg-emerald-100 text-emerald-700" }
}

export default function HuanzheDoctorsListPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const mode = (searchParams.get("mode") || "offline").toLowerCase()
  const [keyword, setKeyword] = useState("")

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "doctors", mode],
    queryFn: () => listDoctorsApi(),
  })

  const filteredDoctors = useMemo(() => {
    const rows = doctorsQuery.data ?? []
    const k = keyword.trim().toLowerCase()
    return rows
      .filter((d) => (mode === "online" ? d.online_enabled : d.offline_enabled))
      .filter((d) => (!k ? true : `${d.display_name} ${d.specialty || ""}`.toLowerCase().includes(k)))
  }, [doctorsQuery.data, keyword, mode])

  const meta = modeMeta(mode)

  const doctorStats = useMemo(() => {
    const rows = doctorsQuery.data ?? []
    const modeMatched = rows.filter((d) => (mode === "online" ? d.online_enabled : d.offline_enabled))
    const available = modeMatched.filter((d) => availability(d, mode).canBook).length
    const busy = modeMatched.filter((d) => d.status === "busy").length
    return {
      total: modeMatched.length,
      available,
      busy,
    }
  }, [doctorsQuery.data, mode])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">选择医生</h2>
            <p className="mt-1 text-sm text-[#666]">按擅长方向和问诊模式选择合适医生。</p>
          </div>
          <div className={`rounded-full bg-gradient-to-r px-4 py-2 text-sm font-semibold text-white ${meta.accent}`}>{meta.title}</div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {patientFlowSteps.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${idx === 0 ? "border-[#8b1a1a]/30 bg-[#fff1ec] text-[#8b1a1a]" : "border-[#e5e7eb] bg-white text-[#6b7280]"}`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-[#e8ddc5] bg-[#fffbf3] p-4 text-sm text-[#5f584b]">
          <p className="font-semibold text-[#2f241d]">模式说明</p>
          <p className="mt-1">{meta.desc}</p>
          <p className="mt-1 text-xs text-[#857863]">选择医生后进入挂号支付流程（费用以医生设置为准）。</p>
        </div>

        <div className="mt-4 rounded-xl border border-[#e8ddc5] bg-[#fffbf3] p-3">
          <p className="text-[11px] tracking-[0.12em] text-[#856d58]">主流程动作</p>
          <p className="mt-1 text-xs text-[#6b5a4f]">建议顺序：先选医生并确认可约状态，再进入挂号付费。</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {flowActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => navigate(action.to)}
                className={`h-9 rounded-lg px-4 text-xs font-medium ${action.style === "primary" ? "ml-auto bg-[#8b1a1a] text-white" : "border border-[#d8c7b7] bg-white text-[#5a4a3f]"}`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>

        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索医生姓名或擅长方向"
          className="mt-4 h-10 w-full max-w-md rounded-md border border-[#e5e5e5] bg-white px-3 text-sm outline-none focus:border-[#d4af37]"
        />

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <article className="rounded-lg border border-[#f0e3d5] bg-white px-3 py-2">
            <p className="text-xs text-[#7b6f66]">当前模式医生数</p>
            <p className="mt-1 text-2xl font-semibold text-[#2f241d]">{doctorStats.total}</p>
          </article>
          <article className="rounded-lg border border-[#dcfce7] bg-[#f0fdf4] px-3 py-2">
            <p className="text-xs text-[#166534]">可预约</p>
            <p className="mt-1 text-2xl font-semibold text-[#15803d]">{doctorStats.available}</p>
          </article>
          <article className="rounded-lg border border-[#ffedd5] bg-[#fff7ed] px-3 py-2">
            <p className="text-xs text-[#9a3412]">忙碌中</p>
            <p className="mt-1 text-2xl font-semibold text-[#c2410c]">{doctorStats.busy}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredDoctors.map((d: DoctorItem) => {
          const status = availability(d, mode)
          return (
            <article key={d.doctor_id} className="rounded-2xl border border-[#e7ddc8] bg-white/95 p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] text-xl font-bold text-white">
                    {(d.display_name || "医").charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#333]">{d.display_name}</h3>
                    <p className="text-xs text-[#999]">医生ID：{d.doctor_id.slice(0, 8)}</p>
                  </div>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs ${status.className}`}>{status.text}</span>
              </div>

              <p className="mt-3 text-sm text-[#666]">{d.specialty || "未填写擅长方向"}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-[#fef3c7] px-2 py-1 text-[#92400e]">线上：{d.online_enabled ? "可接" : "不可接"}</span>
                <span className="rounded-full bg-[#dbeafe] px-2 py-1 text-[#1d4ed8]">线下：{d.offline_enabled ? "可接" : "不可接"}</span>
                <span className="rounded-full bg-[#f3e8ff] px-2 py-1 text-[#7e22ce]">评分：4.8</span>
                <span className="rounded-full bg-[#dcfce7] px-2 py-1 text-[#166534]">挂号费：¥100起</span>
              </div>

              <button
                type="button"
                disabled={!status.canBook}
                onClick={() => {
                  setPatientWorkflowContext({ doctorId: d.doctor_id })
                  navigate("/huanzhe/registration-payment")
                }}
                className={`mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${mode === "online" ? "bg-gradient-to-r from-blue-500 to-blue-600" : "bg-gradient-to-r from-[#8b1a1a] to-[#b91c1c]"}`}
              >
                {meta.button}
              </button>
            </article>
          )
        })}
      </section>

      {filteredDoctors.length === 0 ? (
        <section className="rounded-xl border border-dashed border-[#d5c8ac] bg-[#fffcf5] p-10 text-center text-sm text-[#846a35]">当前模式下暂无可展示医生，请切换模式或稍后再试。</section>
      ) : null}
    </div>
  )
}

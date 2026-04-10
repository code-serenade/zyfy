import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

type IntakeForm = {
  name: string
  gender: string
  age: string
  birthDate: string
  birthHour: string
  phone: string
  address: string
  consultDate: string
  height: string
  weight: string
  bpHigh: string
  bpLow: string
  heartRate: string
  mainProblem: string
  sleep: string[]
  appetite: string[]
  stool: string[]
  urination: string[]
  sweat: string[]
  emotion: string[]
  limbsTemp: string[]
  fire: string[]
  history: string
  womenIssue: string
}

const EMPTY_FORM: IntakeForm = {
  name: "",
  gender: "",
  age: "",
  birthDate: "",
  birthHour: "",
  phone: "",
  address: "",
  consultDate: "",
  height: "",
  weight: "",
  bpHigh: "",
  bpLow: "",
  heartRate: "",
  mainProblem: "",
  sleep: [],
  appetite: [],
  stool: [],
  urination: [],
  sweat: [],
  emotion: [],
  limbsTemp: [],
  fire: [],
  history: "",
  womenIssue: "",
}

const inputClass = "h-10 rounded-lg border border-[#e6d7cc] bg-white px-3 text-sm outline-none focus:border-[#cf7a52]"
const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

function draftKey(authUserId: string, patientId: string) {
  return `zyfy:yisheng:patient-info-v2:${authUserId}:${patientId || "new"}`
}

function CheckboxGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <div className="rounded-lg border border-[#eaded3] bg-[#fff8f3] p-4">
      <p className="mb-2 text-sm font-semibold text-[#4b3b32]">{label}</p>
      <div className="grid gap-2 text-sm md:grid-cols-2">
        {options.map((item) => {
          const active = value.includes(item)
          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(active ? value.filter((v) => v !== item) : [...value, item])}
              className={`rounded border px-3 py-2 text-left transition ${
                active ? "border-[#cf7a52] bg-[#fff0e7] text-[#8f3f1e]" : "border-[#e5d5c6] bg-white text-[#5f5147]"
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function YishengPatientInfoPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [patientId, setPatientId] = useState("")
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [form, setForm] = useState<IntakeForm>(EMPTY_FORM)

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.patientId) setPatientId(ctx.patientId)
    if (ctx.courseId) setSelectedCourseId(ctx.courseId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "patient-info-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const relatedCourses = useMemo(
    () => (coursesQuery.data ?? []).filter((item) => item.patient_id === patientId),
    [coursesQuery.data, patientId]
  )

  const intakeStats = useMemo(() => {
    const required = [form.name, form.gender, form.age, form.mainProblem]
    const requiredDone = required.filter((x) => x.trim() !== "").length

    const checklistCount = [
      form.sleep,
      form.appetite,
      form.stool,
      form.urination,
      form.sweat,
      form.emotion,
      form.limbsTemp,
      form.fire,
    ].filter((arr) => arr.length > 0).length

    const completion = Math.round(((requiredDone + checklistCount) / (required.length + 8)) * 100)
    return {
      requiredDone,
      checklistCount,
      completion,
      relatedCourses: relatedCourses.length,
    }
  }, [form, relatedCourses.length])

  const workflowNotes = useMemo(
    () => [
      "主流程：完成患者信息录入并保存草稿，再进入视频问诊。",
      `必填完成 ${intakeStats.requiredDone}/4，十项完成 ${intakeStats.checklistCount}/8。`,
      `关联病程 ${intakeStats.relatedCourses} 条，完成度 ${intakeStats.completion}%。`,
    ],
    [intakeStats.requiredDone, intakeStats.checklistCount, intakeStats.relatedCourses, intakeStats.completion]
  )

  useEffect(() => {
    if (!selectedCourseId && relatedCourses.length > 0) {
      setSelectedCourseId(relatedCourses[0].course_id)
    }
  }, [relatedCourses, selectedCourseId])

  const loadDraft = () => {
    const raw = localStorage.getItem(draftKey(authUserId, patientId))
    if (!raw) {
      toast.info("未找到草稿")
      return
    }
    try {
      const parsed = JSON.parse(raw) as IntakeForm
      setForm({ ...EMPTY_FORM, ...parsed })
      toast.success("草稿已加载")
    } catch {
      toast.error("草稿解析失败")
    }
  }

  const saveDraft = () => {
    localStorage.setItem(draftKey(authUserId, patientId), JSON.stringify(form))
    toast.success("问诊单草稿已保存")
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!patientId.trim()) return toast.error("请先填写 patient_id")
    if (!form.name.trim() || !form.gender.trim() || !form.age.trim()) {
      return toast.error("请先完善姓名、性别、年龄")
    }

    saveDraft()
    setDoctorWorkflowContext({ patientId, courseId: selectedCourseId || relatedCourses[0]?.course_id })
    toast.success("患者信息已确认，可进入问诊")
    navigate("/yisheng/video-consultation")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff9ef_0%,#fff_45%,#fde8dc_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d8c1b7] bg-[linear-gradient(132deg,#5e1111_0%,#8b1a1a_45%,#c26b2d_100%)] p-6 text-white md:p-8">
        <h2 className="text-3xl font-semibold md:text-4xl">问诊单 - 患者信息录入</h2>
        <p className="mt-2 text-sm text-white/90">流程第 2/6 步：按原型录入基础信息与问诊十项。</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx <= 1 ? "border-white/50 bg-white/20 text-white" : "border-white/35 bg-transparent text-white/85"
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
            <button type="button" onClick={() => navigate("/yisheng/patient-requests")} className="h-10 rounded-lg border border-white/40 bg-transparent px-4 text-sm text-white">
              上一步：申请列表
            </button>
            <button type="button" onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })} className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-[#8b1a1a]">
              主流程下一步：去底部提交
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">必填项完成</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{intakeStats.requiredDone}/4</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">问诊十项已填</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{intakeStats.checklistCount}/8</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">关联病程</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{intakeStats.relatedCourses}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">录入完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{intakeStats.completion}%</p>
        </article>
      </section>

      <form onSubmit={onSubmit} className="space-y-6">
        <section className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">流程关联信息</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="患者编号" className={inputClass} />
            <input type="date" value={form.consultDate} onChange={(e) => setForm((p) => ({ ...p, consultDate: e.target.value }))} className={inputClass} />
          </div>

          {relatedCourses.length > 0 ? (
            <select value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)} className={`mt-3 w-full max-w-xl ${inputClass}`}>
              {relatedCourses.map((row) => (
                <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.disease_name} / ${row.status}`}</option>
              ))}
            </select>
          ) : null}
        </section>

        <section className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">基本信息</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="姓名" className={inputClass} />
            <select value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} className={inputClass}>
              <option value="">性别</option><option value="male">男</option><option value="female">女</option>
            </select>
            <input value={form.age} onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))} placeholder="年龄" className={inputClass} />
            <input type="date" value={form.birthDate} onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))} className={inputClass} />
            <input value={form.birthHour} onChange={(e) => setForm((p) => ({ ...p, birthHour: e.target.value }))} placeholder="出生时辰" className={inputClass} />
            <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="联系电话" className={inputClass} />
            <input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} placeholder="地址" className={`md:col-span-2 ${inputClass}`} />
            <input value={form.height} onChange={(e) => setForm((p) => ({ ...p, height: e.target.value }))} placeholder="身高(cm)" className={inputClass} />
            <input value={form.weight} onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))} placeholder="体重(kg)" className={inputClass} />
            <input value={form.bpHigh} onChange={(e) => setForm((p) => ({ ...p, bpHigh: e.target.value }))} placeholder="收缩压" className={inputClass} />
            <input value={form.bpLow} onChange={(e) => setForm((p) => ({ ...p, bpLow: e.target.value }))} placeholder="舒张压" className={inputClass} />
            <input value={form.heartRate} onChange={(e) => setForm((p) => ({ ...p, heartRate: e.target.value }))} placeholder="心率" className={inputClass} />
          </div>
          <textarea value={form.mainProblem} onChange={(e) => setForm((p) => ({ ...p, mainProblem: e.target.value }))} rows={2} placeholder="主要想解决的问题" className="mt-3 w-full rounded-lg border border-[#f2c89a] bg-[#fff8ee] p-3 text-sm" />
        </section>

        <section className="space-y-4 rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">问诊十项（勾选）</h3>
          <CheckboxGroup label="1. 睡眠状况" options={["正常", "入睡困难", "易醒", "多梦", "早醒"]} value={form.sleep} onChange={(next) => setForm((p) => ({ ...p, sleep: next }))} />
          <CheckboxGroup label="2. 食欲情况" options={["正常", "胃胀", "胃酸", "胃痛", "不想吃"]} value={form.appetite} onChange={(next) => setForm((p) => ({ ...p, appetite: next }))} />
          <CheckboxGroup label="3. 大便情况" options={["正常", "便秘", "便溏", "粘滞", "不成形"]} value={form.stool} onChange={(next) => setForm((p) => ({ ...p, stool: next }))} />
          <CheckboxGroup label="4. 小便情况" options={["正常", "白天多", "夜尿多", "色黄", "色淡"]} value={form.urination} onChange={(next) => setForm((p) => ({ ...p, urination: next }))} />
          <CheckboxGroup label="5. 汗出情况" options={["正常", "自汗", "盗汗", "头汗", "无汗"]} value={form.sweat} onChange={(next) => setForm((p) => ({ ...p, sweat: next }))} />
          <CheckboxGroup label="6. 情志状态" options={["平稳", "急躁", "焦虑", "抑郁", "易怒"]} value={form.emotion} onChange={(next) => setForm((p) => ({ ...p, emotion: next }))} />
          <CheckboxGroup label="7. 手足温度" options={["正常", "手脚凉", "手足冷", "手足热"]} value={form.limbsTemp} onChange={(next) => setForm((p) => ({ ...p, limbsTemp: next }))} />
          <CheckboxGroup label="8. 上火表现" options={["咽痛", "口苦", "痤疮", "口腔溃疡", "痔疮"]} value={form.fire} onChange={(next) => setForm((p) => ({ ...p, fire: next }))} />
          {form.gender === "female" ? (
            <textarea value={form.womenIssue} onChange={(e) => setForm((p) => ({ ...p, womenIssue: e.target.value }))} rows={2} placeholder="9. 月经情况（女性）" className="w-full rounded-lg border border-[#e7d8c8] p-3 text-sm" />
          ) : null}
          <textarea value={form.history} onChange={(e) => setForm((p) => ({ ...p, history: e.target.value }))} rows={3} placeholder="10. 既往病史/慢病/用药情况" className="w-full rounded-lg border border-[#e7d8c8] p-3 text-sm" />
        </section>

        <section className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
          <div className="mb-3 grid gap-2 md:grid-cols-2">
            <p className="rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 py-2 text-sm text-[#7c4a2f]">建议先保存草稿，再点击“下一步：视频问诊”，避免录入信息丢失。</p>
            <p className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] px-3 py-2 text-sm text-[#1e3a8a]">必填项建议达到 4/4，问诊十项建议至少完成 6/8 后进入下一步。</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => navigate("/yisheng/patient-requests")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：申请列表</button>
            <button type="button" onClick={saveDraft} className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm text-white">保存草稿</button>
            <button type="button" onClick={loadDraft} className="h-10 rounded-lg bg-[#7c3aed] px-4 text-sm text-white">加载草稿</button>
            <button type="button" onClick={() => setForm(EMPTY_FORM)} className="h-10 rounded-lg bg-[#6b7280] px-4 text-sm text-white">清空表单</button>
            <button type="submit" className="ml-auto h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-semibold text-white">主流程下一步：视频问诊</button>
          </div>
        </section>
      </form>
    </div>
  )
}

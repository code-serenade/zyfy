import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createDoctorConsultationApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const PULSE_GROUPS: Array<{ title: string; tone: string; items: Array<{ name: string; hint: string }> }> = [
  {
    title: "浮沉类（脉位）",
    tone: "blue",
    items: [
      { name: "浮脉", hint: "主表证、虚证" },
      { name: "沉脉", hint: "主里证、阳虚" },
    ],
  },
  {
    title: "迟数类（脉率）",
    tone: "green",
    items: [
      { name: "迟脉", hint: "主寒证、阳虚" },
      { name: "数脉", hint: "主热证、阴虚阳浮" },
    ],
  },
  {
    title: "虚实类（脉力）",
    tone: "purple",
    items: [
      { name: "虚脉", hint: "气血两虚、阳虚" },
      { name: "实脉", hint: "实证、邪盛" },
      { name: "细脉", hint: "气血不足、阳虚" },
      { name: "微脉", hint: "阳气衰微（危重）" },
    ],
  },
  {
    title: "弦紧类",
    tone: "orange",
    items: [
      { name: "弦脉", hint: "肝胆病、痛证" },
      { name: "紧脉", hint: "寒证、痛证" },
    ],
  },
  {
    title: "滑涩类",
    tone: "teal",
    items: [
      { name: "滑脉", hint: "痰湿、食积" },
      { name: "涩脉", hint: "血瘀、精伤" },
    ],
  },
]

const SYNDROME_HINTS: Array<{ when: string[]; syndrome: string; treatment: string }> = [
  { when: ["沉脉", "迟脉"], syndrome: "脾肾阳虚", treatment: "温补脾肾，回阳固摄" },
  { when: ["浮脉", "数脉"], syndrome: "阴虚阳浮", treatment: "潜阳敛阴，兼顾扶阳" },
  { when: ["弦脉", "紧脉"], syndrome: "寒凝肝脉", treatment: "温经散寒，行气止痛" },
]

const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

function chipClass(tone: string, selected: boolean) {
  if (!selected) {
    return "border-[#d1d5db] bg-white text-[#4b5563]"
  }
  if (tone === "blue") return "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
  if (tone === "green") return "border-[#16a34a] bg-[#f0fdf4] text-[#166534]"
  if (tone === "purple") return "border-[#7c3aed] bg-[#f5f3ff] text-[#6d28d9]"
  if (tone === "orange") return "border-[#ea580c] bg-[#fff7ed] text-[#9a3412]"
  return "border-[#0d9488] bg-[#f0fdfa] text-[#0f766e]"
}

export default function YishengPulseDiagnosisPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [pulseStrength, setPulseStrength] = useState("")
  const [pulseComparison, setPulseComparison] = useState("")
  const [selectedPulses, setSelectedPulses] = useState<string[]>([])
  const [leftChiToBone, setLeftChiToBone] = useState("")
  const [notes, setNotes] = useState("")

  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "pulse", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((row) => row.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const recommended = useMemo(
    () =>
      SYNDROME_HINTS.filter((item) => item.when.every((w) => selectedPulses.includes(w))).slice(0, 3),
    [selectedPulses]
  )

  const hasCritical = selectedPulses.includes("微脉")

  const pulseStats = useMemo(() => {
    const totalOptions = PULSE_GROUPS.reduce((acc, group) => acc + group.items.length, 0)
    const selectedCount = selectedPulses.length
    const completion = totalOptions > 0 ? Math.min(100, Math.round((selectedCount / 6) * 100)) : 0
    return {
      totalOptions,
      selectedCount,
      recommended: recommended.length,
      completion,
    }
  }, [selectedPulses.length, recommended.length])

  const togglePulse = (value: string) => {
    setSelectedPulses((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]))
  }

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!courseId.trim()) {
        throw new Error("请先选择病程")
      }

      const pulseText = [
        `脉力度：${pulseStrength || "-"}`,
        `左右力度对比：${pulseComparison || "-"}`,
        `已选脉象：${selectedPulses.join("、") || "-"}`,
        `左尺脉至骨：${leftChiToBone || "-"}`,
      ].join("\n")

      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: courseId,
        consultation_type: "follow_up",
        pulse_exam_text: pulseText,
        doctor_notes: notes || undefined,
      })
    },
    onSuccess: (data) => {
      setDoctorWorkflowContext({
        courseId,
        consultationId: data.consultation_id,
        patientId: data.patient_id,
      })
      toast.success("脉诊记录已保存")
      qc.invalidateQueries({ queryKey: ["yisheng", "pulse", "courses", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#ead6cc] bg-white p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">脉法诊断</h2>
            <p className="mt-1 text-sm text-[#6b7280]">流程第 4/6 步：选择脉象并生成证型提示，进入综合诊断</p>
          </div>
          <div className="rounded-full border border-[#fcd34d] bg-[#fffbeb] px-3 py-1 text-xs text-[#92400e]">
            扶阳派重点：沉迟虚微脉
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={courseId}
            onChange={(e) => {
              const next = e.target.value
              setCourseId(next)
              setDoctorWorkflowContext({ courseId: next })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.patient_id}`}</option>
            ))}
          </select>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">
            {selectedCourse ? `${selectedCourse.patient_id} · ${selectedCourse.disease_name}` : "请选择病程开始脉诊"}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 3
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 3
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/tongue-diagnosis")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            上一步：舌诊
          </button>
          <button type="button" onClick={() => navigate("/yisheng/diagnosis")} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white">
            下一步：综合诊断
          </button>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">可选脉象</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{pulseStats.totalOptions}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">已选脉象</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{pulseStats.selectedCount}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">匹配证型</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{pulseStats.recommended}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">记录完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{pulseStats.completion}%</p>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {PULSE_GROUPS.map((group) => (
          <article key={group.title} className="rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1f2937]">{group.title}</h3>
            <div className="mt-3 space-y-2">
              {group.items.map((pulse) => (
                <button
                  key={pulse.name}
                  type="button"
                  onClick={() => togglePulse(pulse.name)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${chipClass(group.tone, selectedPulses.includes(pulse.name))}`}
                >
                  <p className="font-semibold">{pulse.name}</p>
                  <p className="text-xs opacity-80">{pulse.hint}</p>
                </button>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-[#1f2937]">已选脉象与分析</h3>

        {selectedPulses.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedPulses.map((pulse) => (
              <button
                key={pulse}
                type="button"
                onClick={() => togglePulse(pulse)}
                className="rounded-full border border-[#8b1a1a]/40 bg-[#fff1f2] px-3 py-1 text-xs text-[#8b1a1a]"
              >
                {pulse} ×
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#6b7280]">尚未选择脉象</p>
        )}

        {hasCritical ? (
          <div className="mt-4 rounded-lg border border-[#fecaca] bg-[#fff1f2] p-3 text-sm text-[#991b1b]">
            检测到「微脉」：提示阳气衰微，请谨慎评估急重症风险并结合临床体征。
          </div>
        ) : null}

        {recommended.length > 0 ? (
          <div className="mt-4 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] p-3">
            <p className="text-sm font-semibold text-[#166534]">推荐证型提示</p>
            <div className="mt-2 space-y-2 text-sm text-[#14532d]">
              {recommended.map((item) => (
                <p key={item.syndrome}>{`${item.syndrome}：${item.treatment}`}</p>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            value={pulseStrength}
            onChange={(e) => setPulseStrength(e.target.value)}
            placeholder="脉力度（有力/无力）"
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          />
          <input
            value={pulseComparison}
            onChange={(e) => setPulseComparison(e.target.value)}
            placeholder="左右力度对比（左>右/左=右/左<右）"
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          />
        </div>

        <input
          value={leftChiToBone}
          onChange={(e) => setLeftChiToBone(e.target.value)}
          placeholder="左尺脉至骨重点记录"
          className="mt-3 h-10 w-full rounded-lg border border-[#e5e7eb] px-3 text-sm"
        />

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="脉诊补充说明"
          className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm"
        />

        <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
          <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先保存脉诊记录，再进入综合诊断。</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!courseId || submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
              className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60"
            >
              保存脉诊记录
            </button>
            <button type="button" onClick={() => navigate("/yisheng/prescription")} className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-4 text-sm text-[#334155]">辅助：跳转处方页</button>
            <button type="button" onClick={() => navigate("/yisheng/diagnosis")} className="ml-auto h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white">主流程下一步：综合诊断</button>
          </div>
        </div>
      </section>
    </div>
  )
}

import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  createDoctorPrescriptionApi,
  listCourseConsultationsApi,
  listDoctorCoursesApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

type FormulaItem = {
  id: string
  medicineName: string
  note: string
}

function makeFormulaItem(): FormulaItem {
  return { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, medicineName: "", note: "" }
}

export default function YishengCompleteDiagnosisPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [method, setMethod] = useState("")
  const [doses, setDoses] = useState("")
  const [advice, setAdvice] = useState("")
  const [items, setItems] = useState<FormulaItem[]>([makeFormulaItem()])
  const [suitable, setSuitable] = useState<"yes" | "combined" | "no">("yes")
  const [referralAdvice, setReferralAdvice] = useState("")

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "complete-diagnosis", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "complete-diagnosis", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((row) => row.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const finalStats = useMemo(() => {
    const formulaCount = items.filter((item) => item.medicineName.trim()).length
    const completionParts = [diagnosis, method, doses, advice].filter((item) => item.trim()).length
    const completion = Math.round((completionParts / 4) * 100)
    return {
      formulaCount,
      completion,
      consultationReady: consultationId.trim().length > 0,
    }
  }, [items, diagnosis, method, doses, advice, consultationId])

  const workflowNotes = useMemo(
    () => [
      "主流程：完成最终辨证立法与处方，提交后进入患者反馈。",
      `方药条目 ${finalStats.formulaCount}，完成度 ${finalStats.completion}%。`,
      `治疗适配：${suitable === "yes" ? "适合" : suitable === "combined" ? "联合" : "转诊"}。`,
    ],
    [finalStats.formulaCount, finalStats.completion, suitable]
  )

  const createPrescriptionMutation = useMutation({
    mutationFn: () => {
      if (!consultationId.trim()) {
        throw new Error("请先选择诊疗记录")
      }

      const mappedItems = items
        .filter((item) => item.medicineName.trim())
        .map((item, idx) => ({
          item_type: "herb" as const,
          medicine_name: item.note.trim() ? `${item.medicineName}（${item.note}）` : item.medicineName,
          sort_order: idx + 1,
        }))

      if (mappedItems.length === 0 && suitable !== "no") {
        throw new Error("请至少填写一味药")
      }

      return createDoctorPrescriptionApi(consultationId, {
        auth_user_id: authUserId,
        diagnosis: diagnosis || undefined,
        method: method || undefined,
        doses: doses || undefined,
        advice: [advice, suitable === "no" ? `转诊建议：${referralAdvice || "未填写"}` : ""].filter(Boolean).join("\n") || undefined,
        items: suitable === "no" ? [{ item_type: "herb", medicine_name: "不适合扶阳派开方", sort_order: 1 }] : mappedItems,
      })
    },
    onSuccess: (data) => {
      setDoctorWorkflowContext({
        courseId,
        consultationId,
        patientId: data.patient_id,
      })
      toast.success("诊断处方已提交")
      navigate("/yisheng/feedback")
    },
    onError: (e) => showGlobalError(e),
  })

  const updateItem = (id: string, patch: Partial<FormulaItem>) => {
    setItems((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fef3c7_0%,#fff_45%,#fee2e2_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-[#1f2937]">完成诊断与处方</h2>
        <p className="mt-1 text-sm text-[#6b7280]">流程第 6/6 步：确认证型与治法，输出最终处方方案并完成归档</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={courseId}
            onChange={(e) => {
              const next = e.target.value
              setCourseId(next)
              setConsultationId("")
              setDoctorWorkflowContext({ courseId: next, consultationId: undefined })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.disease_name}`}</option>
            ))}
          </select>
          <select
            value={consultationId}
            onChange={(e) => {
              const next = e.target.value
              setConsultationId(next)
              setDoctorWorkflowContext({ courseId, consultationId: next })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
            disabled={!courseId}
          >
            <option value="">请选择诊疗记录</option>
            {(consultationsQuery.data ?? []).map((row) => (
              <option key={row.consultation_id} value={row.consultation_id}>{`${row.consultation_id} / ${row.consultation_type}`}</option>
            ))}
          </select>
        </div>

        {selectedCourse ? (
          <p className="mt-3 rounded-lg border border-[#f5dfc4] bg-[#fffbf5] px-3 py-2 text-xs text-[#9a3412]">
            当前患者：{selectedCourse.patient_id} · 疾病：{selectedCourse.disease_name} · 状态：{selectedCourse.status}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 5
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#f3e8d7] bg-[#fff9f3] p-4">
          <p className="text-sm font-semibold text-[#7c2d12]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#f3e8d7] bg-white px-3 py-2 text-xs text-[#7c2d12]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => navigate("/yisheng/prescription")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
              上一步：处方页
            </button>
            <button type="button" onClick={() => navigate("/yisheng/feedback")} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white">
              主流程下一步：患者反馈
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">已录药味</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{finalStats.formulaCount}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">归档记录</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{consultationId ? "已选择" : "未选择"}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">治疗适配</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{suitable === "yes" ? "适合" : suitable === "combined" ? "联合" : "转诊"}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">表单完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{finalStats.completion}%</p>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          ["辨证", "综合问诊舌脉，确定核心证型"],
          ["立法", "明确温阳/扶正/祛邪主线"],
          ["处方", "形成可执行药物与医嘱"],
        ].map(([title, desc]) => (
          <article key={title} className="rounded-2xl border border-[#f2e5d5] bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-[#7c2d12]">{title}</p>
            <p className="mt-1 text-xs text-[#6b7280]">{desc}</p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-[#1f2937]">最终诊断结论</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="中医诊断（例：脾肾阳虚）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="治法（例：温补脾肾）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          <input value={doses} onChange={(e) => setDoses(e.target.value)} placeholder="剂量方案（例：7剂）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
        </div>

        <div className="mt-3 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
          <p className="text-sm font-semibold text-[#7c2d12]">是否适合扶阳派治疗</p>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-[#4b5563]">
            <label className="inline-flex items-center gap-2"><input type="radio" name="final-suitable" checked={suitable === "yes"} onChange={() => setSuitable("yes")} /> 适合</label>
            <label className="inline-flex items-center gap-2"><input type="radio" name="final-suitable" checked={suitable === "combined"} onChange={() => setSuitable("combined")} /> 需联合治疗</label>
            <label className="inline-flex items-center gap-2"><input type="radio" name="final-suitable" checked={suitable === "no"} onChange={() => setSuitable("no")} /> 不适合</label>
          </div>
          {suitable === "no" ? (
            <textarea
              value={referralAdvice}
              onChange={(e) => setReferralAdvice(e.target.value)}
              rows={2}
              placeholder="转诊建议/替代治疗建议"
              className="mt-3 w-full rounded-lg border border-[#fecaca] bg-[#fff1f2] p-3 text-sm"
            />
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1f2937]">最终处方</h3>
          <button type="button" onClick={() => setItems((prev) => [...prev, makeFormulaItem()])} className="h-9 rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-3 text-xs text-[#9a3412]">
            新增药味
          </button>
        </div>

        {suitable !== "no" ? (
          <div className="mt-3 space-y-2">
            {items.map((item, idx) => (
              <div key={item.id} className="grid gap-2 rounded-lg border border-[#f0e6d8] bg-[#fffdfa] p-3 md:grid-cols-12">
                <p className="md:col-span-1 flex items-center text-xs text-[#7c2d12]">{idx + 1}</p>
                <input value={item.medicineName} onChange={(e) => updateItem(item.id, { medicineName: e.target.value })} placeholder="药名" className="md:col-span-5 h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <input value={item.note} onChange={(e) => updateItem(item.id, { note: e.target.value })} placeholder="备注（剂量/用法）" className="md:col-span-5 h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <button type="button" disabled={items.length === 1} onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))} className="md:col-span-1 h-9 rounded-md border border-[#fecaca] bg-[#fff1f2] px-2 text-xs text-[#b91c1c] disabled:opacity-50">
                  删
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#991b1b]">已选择“不适合扶阳派治疗”，本次不会输出方药明细。</p>
        )}

        <textarea value={advice} onChange={(e) => setAdvice(e.target.value)} rows={4} placeholder="医嘱/注意事项/复诊周期" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />

        <div className="mt-4 rounded-lg border border-[#f3e8d7] bg-[#fff9f3] p-3 text-xs text-[#7c2d12]">
          提交前核对：证型、治法、剂量、医嘱，以及是否需要转诊建议。
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!consultationId || createPrescriptionMutation.isPending}
            onClick={() => createPrescriptionMutation.mutate()}
            className="h-10 rounded-lg bg-[#dc2626] px-4 text-sm text-white disabled:opacity-60"
          >
            提交最终处方并进入反馈
          </button>
          <button type="button" onClick={() => navigate("/yisheng/prescription")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：处方页</button>
        </div>
      </section>
    </div>
  )
}

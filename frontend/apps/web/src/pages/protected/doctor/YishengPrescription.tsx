import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { createDoctorPrescriptionApi, listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"
import MedicineInstructionsModal from "@/components/prototype/MedicineInstructionsModal"

const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

type PrescriptionItem = {
  id: string
  medicineName: string
  dosage: string
  frequency: string
  days: string
}

function makeItem(): PrescriptionItem {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    medicineName: "",
    dosage: "",
    frequency: "",
    days: "",
  }
}

export default function YishengPrescriptionPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")
  const [items, setItems] = useState<PrescriptionItem[]>([makeItem()])
  const [advice, setAdvice] = useState("")
  const [showMedicineModal, setShowMedicineModal] = useState(false)
  const [medicineConfirmed, setMedicineConfirmed] = useState(false)

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "prescription", "courses", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "prescription", "consultations", authUserId, courseId],
    enabled: Boolean(authUserId.trim() && courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((c) => c.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const specialMedicineList = ["附子", "附片", "制附片", "川乌", "草乌", "生附子"]

  const hasSpecialMedicine = useMemo(() => {
    return items.some((item) => specialMedicineList.some((special) => item.medicineName.includes(special)))
  }, [items])

  const prescriptionStats = useMemo(() => {
    const validItems = items.filter((item) => item.medicineName.trim()).length
    const specialItems = items.filter((item) => specialMedicineList.some((special) => item.medicineName.includes(special))).length
    const completion = Math.round(((validItems > 0 ? 1 : 0) + (advice.trim() ? 1 : 0) + (consultationId.trim() ? 1 : 0)) / 3 * 100)
    return { validItems, specialItems, completion }
  }, [items, advice, consultationId])

  useEffect(() => {
    setMedicineConfirmed(false)
  }, [items])

  const createMutation = useMutation({
    mutationFn: () => {
      const payloadItems = items
        .filter((item) => item.medicineName.trim())
        .map((item, idx) => ({
          item_type: "herb" as const,
          medicine_name: [item.medicineName, item.dosage, item.frequency, item.days].filter(Boolean).join(" / "),
          sort_order: idx + 1,
        }))

      if (payloadItems.length === 0) {
        throw new Error("请至少填写一味药")
      }

      return createDoctorPrescriptionApi(consultationId, {
        auth_user_id: authUserId,
        items: payloadItems,
      })
    },
    onSuccess: (data) => {
      setDoctorWorkflowContext({
        courseId,
        consultationId,
        patientId: data.patient_id,
      })
      toast.success("处方提交成功")
      setItems([makeItem()])
      setAdvice("")
    },
    onError: (e) => showGlobalError(e),
  })

  const updateItem = (id: string, patch: Partial<PrescriptionItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const submitPrescription = () => {
    if (hasSpecialMedicine && !medicineConfirmed) {
      setShowMedicineModal(true)
      return
    }
    createMutation.mutate()
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff7ed_0%,#fff_48%,#ffedd5_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-semibold text-[#2a2a2a]">处方管理</h2>
        <p className="mt-1 text-sm text-[#666]">流程第 5/6 步：结合辨证立法开具处方，进入完成归档</p>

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
            className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((c) => (
              <option key={c.course_id} value={c.course_id}>{`${c.course_id} / ${c.disease_name}`}</option>
            ))}
          </select>

          <select
            value={consultationId}
            onChange={(e) => {
              const next = e.target.value
              setConsultationId(next)
              setDoctorWorkflowContext({ consultationId: next })
            }}
            className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-sm"
            disabled={!courseId.trim()}
          >
            <option value="">请选择诊疗记录</option>
            {(consultationsQuery.data ?? []).map((r) => (
              <option key={r.consultation_id} value={r.consultation_id}>{`${r.consultation_id} / ${r.consultation_type}`}</option>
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
                idx < 4
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 4
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/diagnosis")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            上一步：综合诊断
          </button>
          <button type="button" onClick={() => navigate("/yisheng/complete-diagnosis")} className="h-10 rounded-lg bg-[#dc2626] px-4 text-sm text-white">
            下一步：完成归档
          </button>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">药味条目</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{items.length}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">有效药味</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{prescriptionStats.validItems}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">特殊药味</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{prescriptionStats.specialItems}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">提交完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{prescriptionStats.completion}%</p>
        </article>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1f2937]">方药录入</h3>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, makeItem()])}
            className="h-9 rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-3 text-xs text-[#9a3412]"
          >
            新增药味
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {items.map((item, idx) => (
            <article key={item.id} className="rounded-xl border border-[#f3e8d7] bg-[#fffdf9] p-3">
              <p className="text-xs font-semibold text-[#7c2d12]">药味 {idx + 1}</p>
              <div className="mt-2 grid gap-2 md:grid-cols-4">
                <input value={item.medicineName} onChange={(e) => updateItem(item.id, { medicineName: e.target.value })} placeholder="药名" className="h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <input value={item.dosage} onChange={(e) => updateItem(item.id, { dosage: e.target.value })} placeholder="剂量（例 10g）" className="h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <input value={item.frequency} onChange={(e) => updateItem(item.id, { frequency: e.target.value })} placeholder="频次（例 bid）" className="h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <div className="flex gap-2">
                  <input value={item.days} onChange={(e) => updateItem(item.id, { days: e.target.value })} placeholder="天数" className="h-9 flex-1 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="h-9 rounded-md border border-[#fecaca] bg-[#fff1f2] px-2 text-xs text-[#b91c1c] disabled:opacity-50"
                  >
                    删除
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <textarea
          value={advice}
          onChange={(e) => setAdvice(e.target.value)}
          rows={3}
          placeholder="服药建议（煎服法、忌口、复诊提醒）"
          className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm"
        />

        {hasSpecialMedicine ? (
          <div className="mt-4 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3 text-xs text-[#92400e]">
            检测到附子/乌头类药味，提交时将触发用药安全确认。
          </div>
        ) : null}

        <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
          <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先提交处方，再进入完成归档。</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!consultationId || createMutation.isPending}
              onClick={submitPrescription}
              className="h-10 rounded-lg bg-[#ff6633] px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              提交处方
            </button>
            <button
              type="button"
              disabled={!consultationId}
              onClick={() => navigate("/yisheng/complete-diagnosis")}
              className="ml-auto h-10 rounded-lg bg-[#dc2626] px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              主流程下一步：完成归档
            </button>
          </div>
        </div>
      </section>

      <MedicineInstructionsModal
        open={showMedicineModal}
        onConfirm={() => {
          setMedicineConfirmed(true)
          setShowMedicineModal(false)
          createMutation.mutate()
        }}
      />
    </div>
  )
}



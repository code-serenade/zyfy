import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import { createDoctorPrescriptionApi, listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

type DraftItem = {
  id: string
  medicineName: string
  dosageText: string
  usageText: string
}

function makeItem(): DraftItem {
  return { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, medicineName: "", dosageText: "", usageText: "" }
}

export default function DoctorPrescriptionPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [selectedConsultationId, setSelectedConsultationId] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [method, setMethod] = useState("")
  const [doses, setDoses] = useState("7")
  const [precautions, setPrecautions] = useState("忌生冷辛辣，注意保暖，按时复诊。")
  const [advice, setAdvice] = useState("")
  const [items, setItems] = useState<DraftItem[]>([makeItem()])

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "prescription", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["doctor-v2", "prescription", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId.trim()),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((item) => item.course_id === selectedCourseId),
    [coursesQuery.data, selectedCourseId]
  )

  const selectedConsultation = useMemo(
    () => (consultationsQuery.data ?? []).find((item) => item.consultation_id === selectedConsultationId),
    [consultationsQuery.data, selectedConsultationId]
  )

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedConsultationId.trim()) throw new Error("请先选择诊疗记录")

      const payloadItems = items
        .filter((item) => item.medicineName.trim())
        .map((item, idx) => ({
          item_type: "herb" as const,
          medicine_name: item.medicineName,
          dosage_text: item.dosageText || undefined,
          usage_text: item.usageText || undefined,
          sort_order: idx + 1,
        }))

      if (payloadItems.length === 0) throw new Error("请至少填写一味药")

      return createDoctorPrescriptionApi(selectedConsultationId, {
        auth_user_id: authUserId,
        diagnosis: diagnosis || selectedConsultation?.tcm_diagnosis || undefined,
        method: method || selectedConsultation?.method || undefined,
        doses: doses || undefined,
        precautions: precautions || undefined,
        advice: advice || undefined,
        items: payloadItems,
      })
    },
    onSuccess: (row) => {
      setDoctorWorkflowContext({
        courseId: selectedCourseId,
        consultationId: selectedConsultationId,
        patientId: row.patient_id,
      })
      toast.success("处方创建成功")
      setItems([makeItem()])
      setAdvice("")
    },
    onError: (e) => showGlobalError(e),
  })

  const updateItem = (id: string, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff7ed_0%,#fff 48%,#ffedd5_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-semibold text-[#2a2a2a]">医生处方管理</h2>
        <p className="mt-1 text-sm text-[#666]">按病程与诊疗记录开具处方，并衔接沟通和复诊。</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={selectedCourseId}
            onChange={(e) => {
              const next = e.target.value
              setSelectedCourseId(next)
              setSelectedConsultationId("")
              setDoctorWorkflowContext({ courseId: next, consultationId: undefined })
            }}
            className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((item) => (
              <option key={item.course_id} value={item.course_id}>{`${item.course_id} / ${item.disease_name}`}</option>
            ))}
          </select>
          <select
            value={selectedConsultationId}
            onChange={(e) => {
              const next = e.target.value
              setSelectedConsultationId(next)
              setDoctorWorkflowContext({ consultationId: next })
            }}
            disabled={!selectedCourseId.trim()}
            className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-sm"
          >
            <option value="">请选择诊疗记录</option>
            {(consultationsQuery.data ?? []).map((item) => (
              <option key={item.consultation_id} value={item.consultation_id}>{`${item.consultation_id} / ${item.consultation_type}`}</option>
            ))}
          </select>
        </div>

        {selectedCourse ? <p className="mt-3 text-xs text-[#8b5e34]">患者：{selectedCourse.patient_id} · 疾病：{selectedCourse.disease_name} · 状态：{selectedCourse.status}</p> : null}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">方药录入</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="诊断 diagnosis" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="治法 method" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={doses} onChange={(e) => setDoses(e.target.value)} placeholder="剂数 doses" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={precautions} onChange={(e) => setPrecautions(e.target.value)} placeholder="注意事项 precautions" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          </div>

          <div className="mt-4 space-y-3">
            {items.map((item, idx) => (
              <article key={item.id} className="rounded-xl border border-[#f3e8d7] bg-[#fffdf9] p-3">
                <p className="text-xs font-semibold text-[#7c2d12]">药味 {idx + 1}</p>
                <div className="mt-2 grid gap-2 md:grid-cols-3">
                  <input value={item.medicineName} onChange={(e) => updateItem(item.id, { medicineName: e.target.value })} placeholder="药名" className="h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                  <input value={item.dosageText} onChange={(e) => updateItem(item.id, { dosageText: e.target.value })} placeholder="剂量（例如 10g）" className="h-9 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                  <div className="flex gap-2">
                    <input value={item.usageText} onChange={(e) => updateItem(item.id, { usageText: e.target.value })} placeholder="用法（例如 每日2次）" className="h-9 flex-1 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                    <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))} disabled={items.length === 1} className="h-9 rounded-md border border-[#fecaca] bg-[#fff1f2] px-2 text-xs text-[#b91c1c] disabled:opacity-50">删</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button type="button" onClick={() => setItems((prev) => [...prev, makeItem()])} className="mt-2 h-9 rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-3 text-xs text-[#9a3412]">新增药味</button>
          <textarea value={advice} onChange={(e) => setAdvice(e.target.value)} rows={3} placeholder="服药建议 advice" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />

          <button type="button" onClick={() => createMutation.mutate()} disabled={!selectedConsultationId || createMutation.isPending} className="mt-3 h-10 rounded-lg bg-[#ff6633] px-4 text-sm text-white disabled:opacity-60">提交处方</button>
        </article>

        <article className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">流程动作</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            <p>当前病程：{selectedCourseId || "未选择"}</p>
            <p>当前诊疗：{selectedConsultationId || "未选择"}</p>
            <p>默认治法：{selectedConsultation?.method || "-"}</p>
            <p>默认诊断：{selectedConsultation?.tcm_diagnosis || selectedConsultation?.syndrome || "-"}</p>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button type="button" disabled={!selectedConsultationId} onClick={() => navigate("/yisheng/patient-chat")} className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">下一步：进入沟通</button>
            <button type="button" disabled={!selectedConsultationId} onClick={() => navigate("/yisheng/follow-up")} className="h-10 rounded-lg bg-[#4b5563] px-4 text-sm text-white disabled:opacity-60">下一步：复诊随访</button>
            <button type="button" disabled={!selectedConsultationId} onClick={() => navigate("/yisheng/complete-diagnosis")} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">进入完成诊断</button>
          </div>
        </article>
      </section>
    </div>
  )
}

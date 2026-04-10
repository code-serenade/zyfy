import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createDoctorConsultationApi,
  createDoctorPrescriptionApi,
  listCourseConsultationsApi,
  listDoctorCoursesApi,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

type DraftMedicine = {
  id: string
  medicineName: string
  dosageText: string
  usageText: string
}

function makeMedicine(): DraftMedicine {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    medicineName: "",
    dosageText: "",
    usageText: "",
  }
}

function consultationTypeLabel(type: string) {
  if (type === "initial") return "初诊"
  if (type === "follow_up") return "复诊"
  return type
}

export default function DoctorConsultationsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [selectedConsultationId, setSelectedConsultationId] = useState("")

  const [consultationType, setConsultationType] = useState("follow_up")
  const [chiefComplaint, setChiefComplaint] = useState("")
  const [presentIllness, setPresentIllness] = useState("")
  const [syndrome, setSyndrome] = useState("")
  const [method, setMethod] = useState("")

  const [prescriptionDiagnosis, setPrescriptionDiagnosis] = useState("")
  const [prescriptionMethod, setPrescriptionMethod] = useState("")
  const [medicines, setMedicines] = useState<DraftMedicine[]>([makeMedicine()])

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "consultations", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["doctor-v2", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((c) => c.course_id === selectedCourseId),
    [coursesQuery.data, selectedCourseId]
  )

  const selectedConsultation = useMemo(
    () => (consultationsQuery.data ?? []).find((c) => c.consultation_id === selectedConsultationId),
    [consultationsQuery.data, selectedConsultationId]
  )

  const stats = useMemo(() => {
    const list = consultationsQuery.data ?? []
    return {
      total: list.length,
      initial: list.filter((r) => r.consultation_type === "initial").length,
      followup: list.filter((r) => r.consultation_type === "follow_up").length,
    }
  }, [consultationsQuery.data])

  const createConsultationMutation = useMutation({
    mutationFn: () => {
      if (!selectedCourseId.trim()) throw new Error("请先选择病程")
      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: selectedCourseId,
        consultation_type: consultationType,
        chief_complaint: chiefComplaint || undefined,
        present_illness: presentIllness || undefined,
        syndrome: syndrome || undefined,
        method: method || undefined,
      })
    },
    onSuccess: (row) => {
      toast.success("诊疗记录创建成功")
      setDoctorWorkflowContext({
        courseId: row.course_id,
        consultationId: row.consultation_id,
        patientId: row.patient_id,
      })
      setSelectedConsultationId(row.consultation_id)
      qc.invalidateQueries({ queryKey: ["doctor-v2", "consultations", authUserId, selectedCourseId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const createPrescriptionMutation = useMutation({
    mutationFn: () => {
      if (!selectedConsultationId.trim()) throw new Error("请先选择诊疗记录")

      const items = medicines
        .filter((m) => m.medicineName.trim())
        .map((m, idx) => ({
          item_type: "herb" as const,
          medicine_name: m.medicineName,
          dosage_text: m.dosageText || undefined,
          usage_text: m.usageText || undefined,
          sort_order: idx + 1,
        }))

      if (items.length === 0) throw new Error("请至少填写一味药")

      return createDoctorPrescriptionApi(selectedConsultationId, {
        auth_user_id: authUserId,
        diagnosis: prescriptionDiagnosis || selectedConsultation?.tcm_diagnosis || undefined,
        method: prescriptionMethod || selectedConsultation?.method || undefined,
        items,
      })
    },
    onSuccess: () => {
      toast.success("处方创建成功")
      setMedicines([makeMedicine()])
      setPrescriptionDiagnosis("")
      setPrescriptionMethod("")
    },
    onError: (e) => showGlobalError(e),
  })

  const updateMedicine = (id: string, patch: Partial<DraftMedicine>) => {
    setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff7ed_0%,#fff8ec_45%,#fef3c7_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-[#1f2937]">诊疗与开方联动台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">同页完成病程选择、诊疗记录创建和处方开具，衔接正式流程。</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={selectedCourseId}
            onChange={(e) => {
              const next = e.target.value
              setSelectedCourseId(next)
              setSelectedConsultationId("")
              setDoctorWorkflowContext({ courseId: next, consultationId: undefined })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((c) => (
              <option key={c.course_id} value={c.course_id}>{`${c.course_id} / ${c.patient_id} / ${c.disease_name}`}</option>
            ))}
          </select>
        </div>

        {selectedCourse ? (
          <p className="mt-3 rounded-lg border border-[#f5dfc4] bg-[#fffbf5] px-3 py-2 text-xs text-[#9a3412]">
            当前病程：{selectedCourse.course_id} · 患者：{selectedCourse.patient_id} · 疾病：{selectedCourse.disease_name}
          </p>
        ) : null}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#f3dfcc] bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">诊疗总数</p><p className="mt-2 text-2xl font-bold text-[#1f2937]">{stats.total}</p></article>
        <article className="rounded-xl border border-[#f3dfcc] bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">初诊</p><p className="mt-2 text-2xl font-bold text-[#2563eb]">{stats.initial}</p></article>
        <article className="rounded-xl border border-[#f3dfcc] bg-white p-4 shadow"><p className="text-xs text-[#6b7280]">复诊</p><p className="mt-2 text-2xl font-bold text-[#ea580c]">{stats.followup}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">创建诊疗记录</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <select value={consultationType} onChange={(e) => setConsultationType(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
              <option value="initial">初诊</option>
              <option value="follow_up">复诊</option>
            </select>
            <input value={syndrome} onChange={(e) => setSyndrome(e.target.value)} placeholder="证型 syndrome" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          </div>
          <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="治法 method" className="mt-3 h-10 w-full rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          <textarea value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} rows={2} placeholder="主诉（请填写患者主要不适）" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />
          <textarea value={presentIllness} onChange={(e) => setPresentIllness(e.target.value)} rows={3} placeholder="现病史（包含起病、变化与诱因）" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />
          <button type="button" onClick={() => createConsultationMutation.mutate()} disabled={!selectedCourseId || createConsultationMutation.isPending} className="mt-3 h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">保存诊疗记录</button>

          <h4 className="mt-6 text-sm font-semibold text-[#374151]">当前病程诊疗列表</h4>
          <div className="mt-2 max-h-80 space-y-2 overflow-auto">
            {(consultationsQuery.data ?? []).map((con) => (
              <button
                key={con.consultation_id}
                type="button"
                onClick={() => {
                  setSelectedConsultationId(con.consultation_id)
                  setDoctorWorkflowContext({ consultationId: con.consultation_id, courseId: selectedCourseId, patientId: con.patient_id })
                }}
                className={`w-full rounded-lg border p-3 text-left text-sm ${selectedConsultationId === con.consultation_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece7db] bg-[#faf8f4]"}`}
              >
                <p className="font-semibold text-[#1f2937]">{consultationTypeLabel(con.consultation_type)} · {con.consultation_id}</p>
                <p className="mt-1 text-xs text-[#6b7280]">主诉：{con.chief_complaint || "-"}</p>
              </button>
            ))}
            {selectedCourseId && consultationsQuery.data?.length === 0 ? <p className="text-sm text-[#888]">当前病程暂无记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">开具处方</h3>
          <p className="mt-1 text-xs text-[#6b7280]">当前诊疗：{selectedConsultationId || "未选择"}</p>
          <input value={prescriptionDiagnosis} onChange={(e) => setPrescriptionDiagnosis(e.target.value)} placeholder="处方诊断 diagnosis" className="mt-3 h-10 w-full rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          <input value={prescriptionMethod} onChange={(e) => setPrescriptionMethod(e.target.value)} placeholder="处方治法 method" className="mt-3 h-10 w-full rounded-lg border border-[#e5e7eb] px-3 text-sm" />

          <div className="mt-3 space-y-2">
            {medicines.map((m, idx) => (
              <div key={m.id} className="rounded-lg border border-[#ece7db] bg-[#faf8f4] p-3">
                <p className="text-xs font-semibold text-[#7c2d12]">药味 {idx + 1}</p>
                <input value={m.medicineName} onChange={(e) => updateMedicine(m.id, { medicineName: e.target.value })} placeholder="药名" className="mt-2 h-9 w-full rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <input value={m.dosageText} onChange={(e) => updateMedicine(m.id, { dosageText: e.target.value })} placeholder="剂量（例如 10g）" className="mt-2 h-9 w-full rounded-md border border-[#e5e7eb] px-2 text-sm" />
                <div className="mt-2 flex gap-2">
                  <input value={m.usageText} onChange={(e) => updateMedicine(m.id, { usageText: e.target.value })} placeholder="用法（例如 每日2次）" className="h-9 flex-1 rounded-md border border-[#e5e7eb] px-2 text-sm" />
                  <button type="button" onClick={() => setMedicines((prev) => prev.filter((x) => x.id !== m.id))} disabled={medicines.length === 1} className="h-9 rounded-md border border-[#fecaca] bg-[#fff1f2] px-2 text-xs text-[#b91c1c] disabled:opacity-50">删除</button>
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={() => setMedicines((prev) => [...prev, makeMedicine()])} className="mt-2 h-9 rounded-lg border border-[#fed7aa] bg-[#fff7ed] px-3 text-xs text-[#9a3412]">新增药味</button>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => createPrescriptionMutation.mutate()} disabled={!selectedConsultationId || createPrescriptionMutation.isPending} className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm text-white disabled:opacity-60">提交处方</button>
            <button type="button" onClick={() => navigate("/yisheng/prescription")} disabled={!selectedConsultationId} className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">进入完整处方页</button>
          </div>
        </article>
      </section>
    </div>
  )
}

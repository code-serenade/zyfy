import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  acceptPatientPrescriptionApi,
  createDoctorPrescriptionApi,
  createMedicationLogApi,
  listCourseConsultationsApi,
  listDoctorCoursesApi,
  listMedicationPlansApi,
  listPatientDeliveryOrdersApi,
  listPatientPrescriptionsApi,
  type ConsultationItem,
  type MedicalCourseItem,
  type MedicationPlanItem,
  type PrescriptionDetail,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

export default function MedicalPrescriptionDeliveryPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [selectedConsultationId, setSelectedConsultationId] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [method, setMethod] = useState("")
  const [medicineName, setMedicineName] = useState("")

  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState("")
  const [deliveryType, setDeliveryType] = useState("pharmacy")
  const [shippingAddress, setShippingAddress] = useState("")
  const [receiverName, setReceiverName] = useState("")
  const [receiverPhone, setReceiverPhone] = useState("")

  const [selectedPlanId, setSelectedPlanId] = useState("")
  const [medStatus, setMedStatus] = useState("taken")
  const [medFeedback, setMedFeedback] = useState("")

  const qc = useQueryClient()

  const doctorCoursesQuery = useQuery({
    queryKey: ["medical-page", "pres", "doctor-courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["medical-page", "pres", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const prescriptionsQuery = useQuery({
    queryKey: ["medical-page", "pres", "prescriptions", authUserId],
    queryFn: () => listPatientPrescriptionsApi({ auth_user_id: authUserId }),
  })

  const plansQuery = useQuery({
    queryKey: ["medical-page", "pres", "plans", authUserId],
    queryFn: () => listMedicationPlansApi({ auth_user_id: authUserId }),
  })

  const deliveryQuery = useQuery({
    queryKey: ["medical-page", "pres", "delivery", authUserId],
    queryFn: () => listPatientDeliveryOrdersApi({ auth_user_id: authUserId }),
  })

  const counters = useMemo(() => ({
    prescriptions: prescriptionsQuery.data?.length ?? 0,
    plans: plansQuery.data?.length ?? 0,
    delivery: deliveryQuery.data?.length ?? 0,
  }), [prescriptionsQuery.data, plansQuery.data, deliveryQuery.data])

  const createPrescriptionMutation = useMutation({
    mutationFn: () =>
      createDoctorPrescriptionApi(selectedConsultationId, {
        auth_user_id: authUserId,
        diagnosis: diagnosis || undefined,
        method: method || undefined,
        items: [{ item_type: "herb", medicine_name: medicineName, sort_order: 1 }],
      }),
    onSuccess: () => {
      toast.success("处方创建成功")
      qc.invalidateQueries({ queryKey: ["medical-page", "pres", "prescriptions", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const acceptMutation = useMutation({
    mutationFn: () =>
      acceptPatientPrescriptionApi(selectedPrescriptionId, {
        auth_user_id: authUserId,
        delivery_type: deliveryType,
        shipping_address: shippingAddress || undefined,
        receiver_name: receiverName || undefined,
        receiver_phone: receiverPhone || undefined,
      }),
    onSuccess: () => {
      toast.success("处方确认成功")
      qc.invalidateQueries({ queryKey: ["medical-page", "pres", "prescriptions", authUserId] })
      qc.invalidateQueries({ queryKey: ["medical-page", "pres", "plans", authUserId] })
      qc.invalidateQueries({ queryKey: ["medical-page", "pres", "delivery", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const logMutation = useMutation({
    mutationFn: () =>
      createMedicationLogApi({
        auth_user_id: authUserId,
        plan_id: selectedPlanId,
        status: medStatus,
        feedback: medFeedback || undefined,
      }),
    onSuccess: () => toast.success("用药打卡成功"),
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">处方用药配送工作台</h2>
        <p className="mt-1 text-sm text-[#666]">覆盖处方创建、患者确认、配送跟踪与用药打卡。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">处方数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.prescriptions}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">用药计划</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.plans}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">配送记录</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.delivery}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">选择病程与诊疗</h3>
          <div className="mt-3 max-h-52 space-y-2 overflow-auto text-sm">
            {(doctorCoursesQuery.data ?? []).map((c: MedicalCourseItem) => (
              <button key={c.course_id} type="button" onClick={() => setSelectedCourseId(c.course_id)} className={`w-full rounded-lg border p-3 text-left ${selectedCourseId === c.course_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                <p className="font-semibold text-[#2f241d]">{c.disease_name}</p>
                <p className="text-xs text-[#666]">{c.course_id}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 max-h-52 space-y-2 overflow-auto text-sm">
            {(consultationsQuery.data ?? []).map((con: ConsultationItem) => (
              <button key={con.consultation_id} type="button" onClick={() => setSelectedConsultationId(con.consultation_id)} className={`w-full rounded-lg border p-3 text-left ${selectedConsultationId === con.consultation_id ? "border-[#2563eb] bg-[#eff6ff]" : "border-[#ece6da] bg-white"}`}>
                <p className="font-semibold text-[#2f241d]">{con.consultation_id}</p>
                <p className="text-xs text-[#666]">{con.consultation_type}</p>
              </button>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">创建处方</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="诊断结论" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="治法" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={medicineName} onChange={(e) => setMedicineName(e.target.value)} placeholder="药名" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
          </div>
          <button type="button" onClick={() => createPrescriptionMutation.mutate()} disabled={!selectedConsultationId.trim() || !medicineName.trim()} className="mt-3 h-10 rounded-md bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">创建处方</button>

          <h4 className="mt-6 text-base font-bold text-[#2a2a2a]">确认处方与配送</h4>
          <div className="mt-3 max-h-44 space-y-2 overflow-auto text-sm">
            {(prescriptionsQuery.data ?? []).map((p: PrescriptionDetail) => (
              <button key={p.prescription_id} type="button" onClick={() => setSelectedPrescriptionId(p.prescription_id)} className={`w-full rounded-lg border p-3 text-left ${selectedPrescriptionId === p.prescription_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                <p className="font-semibold text-[#2f241d]">{p.prescription_id}</p>
                <p className="text-xs text-[#666]">{p.status}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <input value={deliveryType} onChange={(e) => setDeliveryType(e.target.value)} placeholder="配送方式（pharmacy/drugstore）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="配送地址" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} placeholder="收件人姓名" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="收件人电话" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
          </div>
          <button type="button" onClick={() => acceptMutation.mutate()} disabled={!selectedPrescriptionId.trim()} className="mt-3 h-10 rounded-md bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">确认处方</button>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">用药打卡与配送状态</h3>
        <div className="mt-3 grid gap-6 xl:grid-cols-[1fr_1fr]">
          <div>
            <div className="max-h-44 space-y-2 overflow-auto text-sm">
              {(plansQuery.data ?? []).map((m: MedicationPlanItem) => (
                <button key={m.plan_id} type="button" onClick={() => setSelectedPlanId(m.plan_id)} className={`w-full rounded-lg border p-3 text-left ${selectedPlanId === m.plan_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                  <p className="font-semibold text-[#2f241d]">{m.plan_id}</p>
                  <p className="text-xs text-[#666]">{m.status}</p>
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <input value={medStatus} onChange={(e) => setMedStatus(e.target.value)} placeholder="taken/skipped" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <input value={medFeedback} onChange={(e) => setMedFeedback(e.target.value)} placeholder="反馈备注（选填）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            </div>
            <button type="button" onClick={() => logMutation.mutate()} disabled={!selectedPlanId.trim()} className="mt-3 h-10 rounded-md bg-[#16a34a] px-4 text-sm text-white disabled:opacity-60">提交打卡</button>
          </div>

          <div className="space-y-2 text-sm text-[#666]">
            {(deliveryQuery.data ?? []).map((d) => (
              <p key={d.order_id}>{`${d.order_no} · ${d.status} · ${d.order_type}`}</p>
            ))}
            {deliveryQuery.data?.length === 0 ? <p>暂无配送记录</p> : null}
          </div>
        </div>
      </section>
    </div>
  )
}

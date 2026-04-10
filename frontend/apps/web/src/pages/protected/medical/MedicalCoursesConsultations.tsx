import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createDoctorConsultationApi,
  createDoctorCourseApi,
  listCourseConsultationsApi,
  listDoctorCoursesApi,
  listPatientCoursesApi,
  type ConsultationItem,
  type MedicalCourseItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

export default function MedicalCoursesConsultationsPage() {
  const [authUserId] = useState(getAuthUserId())
  const [patientId, setPatientId] = useState("")
  const [diseaseName, setDiseaseName] = useState("")
  const [mode, setMode] = useState("online")
  const [initialSymptoms, setInitialSymptoms] = useState("")

  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [consultationType, setConsultationType] = useState("followup")
  const [chiefComplaint, setChiefComplaint] = useState("")

  const qc = useQueryClient()

  const patientCoursesQuery = useQuery({
    queryKey: ["medical-page", "patient-courses", authUserId],
    queryFn: () => listPatientCoursesApi({ auth_user_id: authUserId }),
  })

  const doctorCoursesQuery = useQuery({
    queryKey: ["medical-page", "doctor-courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["medical-page", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(selectedCourseId),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const counters = useMemo(() => ({
    patientCourses: patientCoursesQuery.data?.length ?? 0,
    doctorCourses: doctorCoursesQuery.data?.length ?? 0,
    consultations: consultationsQuery.data?.length ?? 0,
  }), [patientCoursesQuery.data, doctorCoursesQuery.data, consultationsQuery.data])

  const createCourseMutation = useMutation({
    mutationFn: () =>
      createDoctorCourseApi({
        auth_user_id: authUserId,
        patient_id: patientId,
        disease_name: diseaseName,
        mode,
        initial_symptoms: initialSymptoms || undefined,
      }),
    onSuccess: () => {
      toast.success("病程创建成功")
      qc.invalidateQueries({ queryKey: ["medical-page", "doctor-courses", authUserId] })
      qc.invalidateQueries({ queryKey: ["medical-page", "patient-courses", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const createConsultationMutation = useMutation({
    mutationFn: () =>
      createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: selectedCourseId,
        consultation_type: consultationType,
        chief_complaint: chiefComplaint || undefined,
      }),
    onSuccess: () => {
      toast.success("诊疗记录创建成功")
      qc.invalidateQueries({ queryKey: ["medical-page", "consultations", authUserId, selectedCourseId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">病程与诊疗工作台</h2>
        <p className="mt-1 text-sm text-[#666]">覆盖病程新建、病程选择、诊疗记录创建与历史回看。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">患者病程</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.patientCourses}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">医生病程</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.doctorCourses}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">当前病程诊疗</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{counters.consultations}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">创建病程</h3>
          <div className="mt-3 grid gap-3">
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="患者编号" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={diseaseName} onChange={(e) => setDiseaseName(e.target.value)} placeholder="疾病名称" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={mode} onChange={(e) => setMode(e.target.value)} placeholder="模式（online/offline）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={initialSymptoms} onChange={(e) => setInitialSymptoms(e.target.value)} placeholder="初诊症状描述" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <button type="button" onClick={() => createCourseMutation.mutate()} disabled={!patientId.trim() || !diseaseName.trim()} className="h-10 rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">创建病程</button>
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">医生病程（选择后新增诊疗）</h3>
          <div className="mt-3 max-h-64 space-y-2 overflow-auto text-sm">
            {(doctorCoursesQuery.data ?? []).map((c: MedicalCourseItem) => (
              <button key={c.course_id} type="button" onClick={() => setSelectedCourseId(c.course_id)} className={`w-full rounded-lg border p-3 text-left ${selectedCourseId === c.course_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}>
                <p className="font-semibold text-[#2f241d]">{c.disease_name}</p>
                <p className="text-xs text-[#666]">{c.course_id} · patient={c.patient_id}</p>
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-bold text-[#2a2a2a]">新增诊疗记录</h3>
        <p className="mt-1 text-sm text-[#666]">当前病程：{selectedCourseId || "未选择"}</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <input value={consultationType} onChange={(e) => setConsultationType(e.target.value)} placeholder="诊疗类型（initial/follow_up）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
          <input value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="主诉" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
        </div>
        <button type="button" onClick={() => createConsultationMutation.mutate()} disabled={!selectedCourseId.trim()} className="mt-3 h-10 rounded-md bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">提交诊疗记录</button>

        <div className="mt-4 space-y-2 text-sm text-[#666]">
          {(consultationsQuery.data ?? []).map((con: ConsultationItem) => (
            <p key={con.consultation_id}>{`${con.consultation_id} · ${con.consultation_type} · ${con.consultation_time}`}</p>
          ))}
          {selectedCourseId && consultationsQuery.data?.length === 0 ? <p>当前病程暂无诊疗记录</p> : null}
        </div>
      </section>
    </div>
  )
}

import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createDoctorConsultationApi, listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

export default function DoctorDiagnosisPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [consultationType, setConsultationType] = useState("follow_up")
  const [chiefComplaint, setChiefComplaint] = useState("")
  const [presentIllness, setPresentIllness] = useState("")
  const [syndrome, setSyndrome] = useState("")
  const [method, setMethod] = useState("")
  const [treatmentPrinciple, setTreatmentPrinciple] = useState("")
  const [doctorNotes, setDoctorNotes] = useState("")

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "diagnosis", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["doctor-v2", "diagnosis", "consultations", authUserId, selectedCourseId],
    enabled: selectedCourseId.trim().length > 0,
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((item) => item.course_id === selectedCourseId),
    [coursesQuery.data, selectedCourseId]
  )

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedCourseId.trim()) {
        throw new Error("请先选择病程")
      }
      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: selectedCourseId,
        consultation_type: consultationType,
        chief_complaint: chiefComplaint || undefined,
        present_illness: presentIllness || undefined,
        syndrome: syndrome || undefined,
        method: method || undefined,
        treatment_principle: treatmentPrinciple || undefined,
        doctor_notes: doctorNotes || undefined,
      })
    },
    onSuccess: (row) => {
      toast.success("诊疗记录创建成功")
      setDoctorWorkflowContext({
        courseId: row.course_id,
        consultationId: row.consultation_id,
        patientId: row.patient_id,
      })
      qc.invalidateQueries({
        queryKey: ["doctor-v2", "diagnosis", "consultations", authUserId, selectedCourseId],
      })
      setChiefComplaint("")
      setPresentIllness("")
      setSyndrome("")
      setMethod("")
      setTreatmentPrinciple("")
      setDoctorNotes("")
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff7ed_0%,#fff 45%,#fef3c7 100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-[#1f2937]">诊断分析工作台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">按病程创建问诊记录，并衔接到扶阳派综合诊断流程。</p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={selectedCourseId}
            onChange={(e) => {
              const next = e.target.value
              setSelectedCourseId(next)
              setDoctorWorkflowContext({ courseId: next })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((item) => (
              <option key={item.course_id} value={item.course_id}>{`${item.course_id} / ${item.patient_id} / ${item.disease_name}`}</option>
            ))}
          </select>
        </div>
      </section>

      {selectedCourse ? (
        <section className="rounded-2xl bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] p-6 text-white shadow-xl">
          <h3 className="text-xl font-bold">扶阳派看病五个进程</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-5">
            {[
              ["1", "切脉", "脉诊辨虚实"],
              ["2", "辨证", "四诊合参"],
              ["3", "立法", "选择治法"],
              ["4", "遣药", "选择方药"],
              ["5", "处方", "形成方案"],
            ].map(([no, title, desc]) => (
              <article key={title} className="rounded-xl bg-white/15 p-3 text-center backdrop-blur-sm">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-base font-bold text-[#4f46e5]">{no}</div>
                <p className="mt-2 font-semibold">{title}</p>
                <p className="mt-1 text-xs text-indigo-100">{desc}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">新建诊疗记录</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <select value={consultationType} onChange={(e) => setConsultationType(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
              <option value="initial">初诊</option>
              <option value="follow_up">复诊</option>
            </select>
            <input value={syndrome} onChange={(e) => setSyndrome(e.target.value)} placeholder="证型（syndrome）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={method} onChange={(e) => setMethod(e.target.value)} placeholder="治法（method）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={treatmentPrinciple} onChange={(e) => setTreatmentPrinciple(e.target.value)} placeholder="治疗原则（请填写扶阳治则）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          </div>
          <textarea value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} rows={2} placeholder="主诉（请填写患者主要不适）" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />
          <textarea value={presentIllness} onChange={(e) => setPresentIllness(e.target.value)} rows={3} placeholder="现病史（包含起病、变化与诱因）" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />
          <textarea value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} rows={3} placeholder="医生备注（用于随访与复诊）" className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => createMutation.mutate()} disabled={!selectedCourseId || createMutation.isPending} className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">保存诊疗记录</button>
            <button type="button" onClick={() => navigate("/yisheng/diagnosis")} disabled={!selectedCourseId} className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm text-white disabled:opacity-60">进入综合诊断页</button>
            <button type="button" onClick={() => navigate("/yisheng/prescription")} disabled={!selectedCourseId} className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm text-white disabled:opacity-60">进入处方页</button>
          </div>
        </article>

        <article className="rounded-2xl border border-[#f3dfcc] bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">病程摘要</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            <p>病程ID：{selectedCourse?.course_id || "-"}</p>
            <p>患者ID：{selectedCourse?.patient_id || "-"}</p>
            <p>疾病：{selectedCourse?.disease_name || "-"}</p>
            <p>模式：{selectedCourse?.mode || "-"}</p>
            <p>状态：{selectedCourse?.status || "-"}</p>
          </div>
          <p className="mt-3 rounded-lg bg-[#fff7ed] p-3 text-sm text-[#6b7280]">初始主诉：{selectedCourse?.initial_symptoms || "未填写"}</p>

          <h4 className="mt-4 text-sm font-semibold text-[#374151]">历史诊疗记录</h4>
          <div className="mt-2 max-h-72 space-y-2 overflow-auto text-sm text-[#4b5563]">
            {(consultationsQuery.data ?? []).map((item) => (
              <article key={item.consultation_id} className="rounded-lg border border-[#ece7db] bg-[#faf8f4] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#1f2937]">{item.consultation_type === "initial" ? "初诊" : "复诊"}</p>
                  <span className="text-xs text-[#6b7280]">{item.consultation_time || item.created_at}</span>
                </div>
                <p className="mt-1 text-xs">ID：{item.consultation_id}</p>
                <p className="mt-1 text-xs">主诉：{item.chief_complaint || "-"}</p>
                <p className="mt-1 text-xs">证型：{item.syndrome || "-"}</p>
              </article>
            ))}
            {selectedCourseId.trim() === "" ? <p>请先选择病程</p> : null}
            {selectedCourseId.trim() !== "" && consultationsQuery.data?.length === 0 ? <p>暂无记录</p> : null}
          </div>
        </article>
      </section>
    </div>
  )
}

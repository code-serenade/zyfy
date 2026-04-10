import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import {
  listCourseConsultationsApi,
  listDoctorCoursesApi,
  listTongueImagesApi,
  listWellPointsApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

export default function YishengDiagnosisPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")
  const [selectedMethod, setSelectedMethod] = useState("pulse_priority")
  const [syndrome, setSyndrome] = useState("")
  const [treatmentPrinciple, setTreatmentPrinciple] = useState("")
  const [diagnosisNotes, setDiagnosisNotes] = useState("")
  const [suitable, setSuitable] = useState<"yes" | "combined" | "no">("yes")
  const [unsuitableAdvice, setUnsuitableAdvice] = useState("")

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "diagnosis-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "diagnosis-v2", "consultations", authUserId, courseId],
    enabled: Boolean(courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (!consultationId && (consultationsQuery.data?.length ?? 0) > 0) {
      const first = consultationsQuery.data![0].consultation_id
      setConsultationId(first)
      setDoctorWorkflowContext({ courseId, consultationId: first })
    }
  }, [consultationsQuery.data, consultationId, courseId])

  const tongueQuery = useQuery({
    queryKey: ["yisheng", "diagnosis-v2", "tongue", authUserId, consultationId],
    enabled: Boolean(consultationId.trim()),
    queryFn: () => listTongueImagesApi(consultationId, { auth_user_id: authUserId }),
  })

  const wellPointsQuery = useQuery({
    queryKey: ["yisheng", "diagnosis-v2", "well-points", authUserId, consultationId],
    enabled: Boolean(consultationId.trim()),
    queryFn: () => listWellPointsApi(consultationId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((row) => row.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const selectedConsultation = useMemo(
    () => (consultationsQuery.data ?? []).find((row) => row.consultation_id === consultationId),
    [consultationsQuery.data, consultationId]
  )

  const diagnosisStats = useMemo(() => {
    const consultationCount = consultationsQuery.data?.length ?? 0
    const tongueCount = tongueQuery.data?.length ?? 0
    const wellCount = wellPointsQuery.data?.length ?? 0
    const filled = [syndrome, treatmentPrinciple, diagnosisNotes].filter((item) => item.trim()).length
    return {
      consultationCount,
      tongueCount,
      wellCount,
      completion: Math.round((filled / 3) * 100),
    }
  }, [consultationsQuery.data?.length, tongueQuery.data?.length, wellPointsQuery.data?.length, syndrome, treatmentPrinciple, diagnosisNotes])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fffbeb_0%,#fff_45%,#fed7aa_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#1f2937]">综合诊断分析</h2>
            <p className="mt-1 text-sm text-[#6b7280]">流程第 5/6 步：汇总问诊/舌诊/井穴或脉诊，完成辨证立法与去向判断</p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/yisheng/pulse-diagnosis")}
            className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]"
          >
            上一步：脉诊
          </button>
        </div>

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

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {WORKFLOW_STEPS.map((name, idx) => (
            <span
              key={name}
              className={`rounded-full border px-3 py-1 ${
                idx < 4
                  ? "border-[#86efac]/40 bg-[#f0fdf4] text-[#166534]"
                  : idx === 4
                    ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {name}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/pulse-diagnosis")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            上一步：脉诊
          </button>
          <button type="button" onClick={() => navigate("/yisheng/prescription")} className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm text-white">
            下一步：处方页
          </button>
          <button type="button" onClick={() => navigate("/yisheng/complete-diagnosis")} className="h-10 rounded-lg bg-[#dc2626] px-4 text-sm text-white">
            下一步：完成归档
          </button>
        </div>
      </section>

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
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-base font-bold text-[#4f46e5]">
                {no}
              </div>
              <p className="mt-2 font-semibold">{title}</p>
              <p className="mt-1 text-xs text-indigo-100">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">问诊记录</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{diagnosisStats.consultationCount}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">舌图证据</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{diagnosisStats.tongueCount}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">井穴/脉诊点</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{diagnosisStats.wellCount}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">结论完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{diagnosisStats.completion}%</p>
        </article>
      </section>

      {selectedCourse ? (
        <section className="rounded-2xl bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">患者信息总览</h3>
          <div className="mt-3 grid gap-2 text-sm text-[#4b5563] md:grid-cols-2 lg:grid-cols-4">
            <p>病程：{selectedCourse.course_id}</p>
            <p>患者：{selectedCourse.patient_id}</p>
            <p>疾病：{selectedCourse.disease_name}</p>
            <p>状态：{selectedCourse.status}</p>
          </div>
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">问诊信息</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            {selectedConsultation ? (
              <div className="rounded-lg border border-[#e5e7eb] p-3">
                <p className="font-semibold">{selectedConsultation.consultation_type}</p>
                <p className="mt-1">主诉：{selectedConsultation.chief_complaint || "-"}</p>
                <p className="mt-1">现病史：{selectedConsultation.present_illness || "-"}</p>
              </div>
            ) : null}

            {(consultationsQuery.data ?? []).slice(0, 3).map((row) => (
              <button
                key={row.consultation_id}
                type="button"
                onClick={() => {
                  setConsultationId(row.consultation_id)
                  setDoctorWorkflowContext({ courseId, consultationId: row.consultation_id })
                }}
                className="block w-full rounded-lg border border-[#e5e7eb] p-3 text-left hover:bg-[#f9fafb]"
              >
                <p className="font-semibold">{row.consultation_type}</p>
                <p className="line-clamp-2">{row.chief_complaint || row.present_illness || "-"}</p>
              </button>
            ))}

            {!courseId ? <p>请选择病程</p> : null}
            {courseId && consultationsQuery.data?.length === 0 ? <p>暂无问诊记录</p> : null}
          </div>
        </article>

        <article className="rounded-2xl bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">舌诊信息</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            {(tongueQuery.data ?? []).map((row) => (
              <div key={row.image_id} className="rounded-lg border border-[#e5e7eb] p-3">
                <p>部位：{row.shot_part || "-"}</p>
                <a href={row.image_url} target="_blank" rel="noreferrer" className="text-[#2563eb] underline">
                  查看舌图
                </a>
              </div>
            ))}
            {!consultationId ? <p>请选择诊疗记录</p> : null}
            {consultationId && tongueQuery.data?.length === 0 ? <p>暂无舌诊图像</p> : null}
          </div>
        </article>

        <article className="rounded-2xl bg-white p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-[#1f2937]">井穴/脉诊信息</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            {(wellPointsQuery.data ?? []).slice(0, 12).map((row) => (
              <p key={row.measurement_id} className="rounded-md bg-[#f8fafc] px-2 py-1">{`${row.point_name} / ${row.side || "-"} / ${row.score}`}</p>
            ))}
            {!consultationId ? <p>请选择诊疗记录</p> : null}
            {consultationId && wellPointsQuery.data?.length === 0 ? <p>暂无井穴数据</p> : null}
          </div>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          ["pulse_priority", "脉象优先法", "先看脉后看症，强调阳虚寒证识别"],
          ["symptom_priority", "症状优先法", "先抓主诉核心，再回看四诊证据"],
          ["comprehensive", "四诊综合法", "问诊-舌诊-井穴/脉诊联合权衡"],
        ].map(([key, title, desc]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedMethod(key)}
            className={`rounded-2xl border p-4 text-left shadow-sm transition ${selectedMethod === key ? "border-[#d97706] bg-[linear-gradient(135deg,#fef3c7_0%,#fde68a_100%)]" : "border-[#e5e7eb] bg-white hover:border-[#f59e0b]/40"}`}
          >
            <p className="text-base font-semibold text-[#1f2937]">{title}</p>
            <p className="mt-1 text-sm text-[#6b7280]">{desc}</p>
          </button>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-[#1f2937]">辨证与治法</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <input
            value={syndrome}
            onChange={(e) => setSyndrome(e.target.value)}
            placeholder="证型（例：脾肾阳虚）"
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          />
          <input
            value={treatmentPrinciple}
            onChange={(e) => setTreatmentPrinciple(e.target.value)}
            placeholder="治法（例：温补脾肾、回阳固摄）"
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          />
        </div>
        <textarea
          value={diagnosisNotes}
          onChange={(e) => setDiagnosisNotes(e.target.value)}
          rows={3}
          placeholder="诊断说明"
          className="mt-3 w-full rounded-lg border border-[#e5e7eb] p-3 text-sm"
        />

        <div className="mt-3 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
          <p className="text-sm font-semibold text-[#7c2d12]">是否适合扶阳派治疗</p>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-[#4b5563]">
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="suitable" checked={suitable === "yes"} onChange={() => setSuitable("yes")} /> 适合
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="suitable" checked={suitable === "combined"} onChange={() => setSuitable("combined")} /> 需联合治疗
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="suitable" checked={suitable === "no"} onChange={() => setSuitable("no")} /> 不适合
            </label>
          </div>

          {suitable === "no" ? (
            <textarea
              value={unsuitableAdvice}
              onChange={(e) => setUnsuitableAdvice(e.target.value)}
              rows={2}
              placeholder="不适合扶阳派治疗时，请填写转诊或替代建议"
              className="mt-3 w-full rounded-lg border border-[#fecaca] bg-[#fff1f2] p-3 text-sm"
            />
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
        <p className="text-sm font-semibold text-[#92400e]">诊断结论预览</p>
        <p className="mt-2 text-sm text-[#78350f]">证型：{syndrome || "未填写"}</p>
        <p className="mt-1 text-sm text-[#78350f]">治法：{treatmentPrinciple || "未填写"}</p>
        <p className="mt-1 text-sm text-[#78350f]">治疗适配：{suitable === "yes" ? "适合扶阳派" : suitable === "combined" ? "需联合治疗" : "不适合扶阳派"}</p>
      </section>

      <section className="rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-4">
        <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
        <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先确认证型与治法，再进入处方页。</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/pulse-diagnosis")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            上一步：脉诊
          </button>
          <button type="button" onClick={() => navigate("/yisheng/complete-diagnosis")} className="h-10 rounded-lg border border-[#fecaca] bg-white px-4 text-sm text-[#b91c1c]">
            辅助：直接完成归档
          </button>
          <button type="button" onClick={() => navigate("/yisheng/prescription")} className="ml-auto h-10 rounded-lg bg-[#ff6633] px-5 text-sm font-semibold text-white">
            主流程下一步：处方页
          </button>
        </div>
      </section>
    </div>
  )
}

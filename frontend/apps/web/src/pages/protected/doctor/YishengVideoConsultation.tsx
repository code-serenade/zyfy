import { useEffect, useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { createDoctorConsultationApi, listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

type Option = { value: string; label: string }

type ConsultationMode = "online" | "offline"

const QUICK_SYMPTOMS = ["畏寒怕冷", "乏力", "手足冰冷", "腰膝酸软", "面色苍白", "夜尿频多", "食欲不振", "大便溏泻"]

const SLEEP_OPTIONS: Option[] = [
  { value: "", label: "请选择睡眠" },
  { value: "insomnia", label: "失眠难入睡" },
  { value: "light_sleep", label: "睡眠浅、易醒" },
  { value: "dream", label: "多梦" },
  { value: "normal", label: "睡眠正常" },
]

const APPETITE_OPTIONS: Option[] = [
  { value: "", label: "请选择胃口" },
  { value: "poor", label: "食欲不振" },
  { value: "normal", label: "正常" },
  { value: "good", label: "食欲良好" },
]

const WATER_OPTIONS: Option[] = [
  { value: "", label: "请选择饮水" },
  { value: "little", label: "饮水少、不渴" },
  { value: "normal", label: "正常" },
  { value: "much", label: "口渴多饮" },
  { value: "warm", label: "喜温饮" },
  { value: "cold", label: "喜冷饮" },
]

const LIMBS_OPTIONS: Option[] = [
  { value: "", label: "请选择手脚温度" },
  { value: "cold", label: "手脚冰冷" },
  { value: "cool", label: "手脚偏凉" },
  { value: "normal", label: "正常" },
  { value: "warm", label: "温暖" },
]

const SPIRIT_OPTIONS: Option[] = [
  { value: "", label: "请选择精气神" },
  { value: "weak", label: "精神萎靡、乏力" },
  { value: "normal", label: "一般" },
  { value: "good", label: "精神良好" },
]

const SWEAT_OPTIONS: Option[] = [
  { value: "", label: "请选择汗出情况" },
  { value: "none", label: "无汗或少汗" },
  { value: "normal", label: "正常" },
  { value: "day", label: "日间自汗" },
  { value: "night", label: "夜间盗汗" },
  { value: "both", label: "自汗+盗汗" },
]

const TEMPERATURE_OPTIONS: Option[] = [
  { value: "", label: "请选择寒热情况" },
  { value: "cold", label: "畏寒怕冷" },
  { value: "hot", label: "怕热易汗" },
  { value: "normal", label: "正常" },
  { value: "mixed", label: "寒热往来" },
]

export default function YishengVideoConsultationPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [mainProblem, setMainProblem] = useState("")
  const [sleep, setSleep] = useState("")
  const [appetite, setAppetite] = useState("")
  const [water, setWater] = useState("")
  const [foodPreference, setFoodPreference] = useState("")
  const [bowel, setBowel] = useState("")
  const [urine, setUrine] = useState("")
  const [limbs, setLimbs] = useState("")
  const [spirit, setSpirit] = useState("")
  const [sweatStatus, setSweatStatus] = useState("")
  const [sweatDetail, setSweatDetail] = useState("")
  const [temperature, setTemperature] = useState("")
  const [observation, setObservation] = useState("")
  const [otherNotes, setOtherNotes] = useState("")
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [connected, setConnected] = useState(false)
  const [mode, setMode] = useState<ConsultationMode>("online")
  const [latestConsultationId, setLatestConsultationId] = useState("")

  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setLatestConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "video-consultation", "courses", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "video-consultation", "consultations", authUserId, courseId],
    enabled: Boolean(authUserId.trim() && courseId.trim()),
    queryFn: () => listCourseConsultationsApi(courseId, { auth_user_id: authUserId }),
  })

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((row) => row.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const consultStats = useMemo(() => {
    const rows = consultationsQuery.data ?? []
    return {
      total: rows.length,
      initial: rows.filter((r) => r.consultation_type === "initial").length,
      followUp: rows.filter((r) => r.consultation_type === "follow_up").length,
      hasLatest: latestConsultationId ? 1 : 0,
    }
  }, [consultationsQuery.data, latestConsultationId])

  const createMutation = useMutation({
    mutationFn: () => {
      if (!courseId.trim()) {
        throw new Error("请先选择病程")
      }

      const dailyStatus = [
        `睡眠:${sleep || "未填写"}`,
        `胃口:${appetite || "未填写"}`,
        foodPreference ? `饮食偏好:${foodPreference}` : "",
        `饮水:${water || "未填写"}`,
        `大便:${bowel || "未填写"}`,
        `小便:${urine || "未填写"}`,
        `手脚温度:${limbs || "未填写"}`,
        `精气神:${spirit || "未填写"}`,
        `寒热:${temperature || "未填写"}`,
      ]
        .filter(Boolean)
        .join("；")

      const doctorNotes = [
        `模式:${mode === "online" ? "线上视频" : "线下问诊"}`,
        sweatStatus ? `汗多与否:${sweatStatus}` : "",
        sweatDetail ? `汗出详情:${sweatDetail}` : "",
        observation ? `望诊要点:${observation}` : "",
        otherNotes ? `其他记录:${otherNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n")

      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: courseId,
        consultation_type: mode === "online" ? "initial" : "follow_up",
        chief_complaint: mainProblem || undefined,
        present_illness: dailyStatus,
        doctor_notes: doctorNotes || undefined,
      })
    },
    onSuccess: (data) => {
      setLatestConsultationId(data.consultation_id)
      setDoctorWorkflowContext({
        courseId,
        consultationId: data.consultation_id,
        patientId: data.patient_id,
        appointmentId: data.appointment_id || undefined,
      })

      toast.success("问诊记录已保存，可继续舌诊/脉诊")
      qc.invalidateQueries({ queryKey: ["yisheng", "video-consultation", "consultations", authUserId, courseId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const appendQuickSymptom = (symptom: string) => {
    setOtherNotes((prev) => (prev.trim() ? `${prev}、${symptom}` : symptom))
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fffbeb_0%,#fff_50%,#fed7aa_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f4d7bc] bg-white p-5 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#7c2d12]">{mode === "online" ? "视频问诊" : "现场问诊"}</h2>
            <p className="mt-1 text-sm text-[#6b7280]">流程第 3/6 步：三句话问诊法 + 望诊要点记录</p>
          </div>
          <div className="inline-flex overflow-hidden rounded-full border border-[#f59e0b]/40 bg-[#fffbeb] text-xs">
            <button
              type="button"
              onClick={() => setMode("online")}
              className={`px-4 py-1.5 ${mode === "online" ? "bg-[#f59e0b] text-white" : "text-[#92400e]"}`}
            >
              线上模式
            </button>
            <button
              type="button"
              onClick={() => setMode("offline")}
              className={`px-4 py-1.5 ${mode === "offline" ? "bg-[#059669] text-white" : "text-[#92400e]"}`}
            >
              线下模式
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select
            value={courseId}
            onChange={(e) => {
              const nextCourseId = e.target.value
              setCourseId(nextCourseId)
              setDoctorWorkflowContext({ courseId: nextCourseId })
            }}
            className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
          >
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.patient_id}`}</option>
            ))}
          </select>
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">
            {selectedCourse ? `患者 ${selectedCourse.patient_id} · ${selectedCourse.disease_name}` : "请选择病程开始问诊"}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {[
            "申请列表",
            "患者信息",
            mode === "online" ? "视频问诊" : "现场问诊",
            "舌/脉诊",
            "诊断处方",
            "完成归档",
          ].map((name, idx) => (
            <span
              key={name}
              className={`rounded-full border px-3 py-1 ${
                idx < 2
                  ? "border-[#f59e0b]/40 bg-[#fff3dc] text-[#92400e]"
                  : idx === 2
                    ? "border-[#ea580c]/40 bg-[#fff0e5] text-[#9a3412]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {name}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/patient-info")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
            上一步：患者信息
          </button>
          <button
            type="button"
            onClick={() => {
              const pick = latestConsultationId || consultationsQuery.data?.[0]?.consultation_id
              if (pick) {
                setDoctorWorkflowContext({ courseId, consultationId: pick })
              }
              navigate("/yisheng/tongue-diagnosis")
            }}
            className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm font-semibold text-white"
          >
            主流程下一步：舌诊
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <article className="rounded-lg border border-[#dbeafe] bg-[#eff6ff] px-3 py-2">
            <p className="text-xs text-[#1d4ed8]">当前病程记录</p>
            <p className="mt-1 text-2xl font-semibold text-[#2563eb]">{consultStats.total}</p>
          </article>
          <article className="rounded-lg border border-[#ffedd5] bg-[#fff7ed] px-3 py-2">
            <p className="text-xs text-[#c2410c]">首诊记录</p>
            <p className="mt-1 text-2xl font-semibold text-[#c2410c]">{consultStats.initial}</p>
          </article>
          <article className="rounded-lg border border-[#dcfce7] bg-[#f0fdf4] px-3 py-2">
            <p className="text-xs text-[#166534]">复诊记录</p>
            <p className="mt-1 text-2xl font-semibold text-[#15803d]">{consultStats.followUp}</p>
          </article>
          <article className="rounded-lg border border-[#fee2e2] bg-[#fff1f2] px-3 py-2">
            <p className="text-xs text-[#be123c]">已保存当前问诊</p>
            <p className="mt-1 text-2xl font-semibold text-[#be123c]">{consultStats.hasLatest}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {mode === "online" ? (
          <div className="space-y-6 lg:col-span-2">
            <article className="rounded-2xl bg-gradient-to-r from-[#f59e0b] to-[#ea580c] p-6 text-white shadow-lg">
              <h3 className="text-xl font-bold">三句话问诊法（扶阳派核心）</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>第一句：你想解决什么问题？</li>
                <li>第二句：吃喝拉撒睡（基础生理功能）</li>
                <li>第三句：汗多与否（阳气固摄能力）</li>
              </ul>
            </article>

            <article className="rounded-2xl bg-white p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-[#1f2937]">视频通话区（模拟）</h3>
              <div className="mt-4 aspect-video rounded-xl bg-gradient-to-br from-[#1e3a8a] to-[#1d4ed8] text-white">
                <div className="flex h-full items-center justify-center text-center">
                  {connected ? (
                    <div>
                      <p className="text-lg font-semibold">{selectedCourse?.patient_id || "患者"}</p>
                      <p className="mt-1 text-sm text-blue-100">视频通话中...</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-lg font-semibold">等待患者接入...</p>
                      <p className="mt-1 text-sm text-blue-100">请确认摄像头与麦克风状态</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  className={`h-10 rounded-full px-4 text-sm text-white ${micOn ? "bg-[#374151]" : "bg-[#ef4444]"}`}
                >
                  {micOn ? "麦克风开" : "麦克风关"}
                </button>
                <button
                  type="button"
                  onClick={() => setCameraOn((v) => !v)}
                  className={`h-10 rounded-full px-4 text-sm text-white ${cameraOn ? "bg-[#374151]" : "bg-[#ef4444]"}`}
                >
                  {cameraOn ? "摄像头开" : "摄像头关"}
                </button>
                <button
                  type="button"
                  onClick={() => setConnected((v) => !v)}
                  className="h-10 rounded-full bg-[#16a34a] px-4 text-sm text-white"
                >
                  {connected ? "断开连接" : "模拟连接患者"}
                </button>
                <button type="button" className="h-10 rounded-full bg-[#ef4444] px-4 text-sm text-white">
                  结束问诊
                </button>
              </div>
            </article>
          </div>
        ) : (
          <article className="rounded-2xl border border-[#bbf7d0] bg-gradient-to-br from-[#ecfdf5] to-white p-6 shadow-lg lg:col-span-2">
            <h3 className="text-lg font-semibold text-[#065f46]">线下模式提示</h3>
            <p className="mt-2 text-sm text-[#166534]">
              当前为现场问诊模式，已隐藏视频区域。请在右侧按三句话问诊法记录，完成后直接进入舌诊与脉诊流程。
            </p>
          </article>
        )}

        <aside className="space-y-6 lg:col-span-1">
          <article className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-[#1f2937]">问诊记录（按三句话）</h3>
            <div className="mt-4 space-y-3">
              <textarea
                value={mainProblem}
                onChange={(e) => setMainProblem(e.target.value)}
                rows={3}
                placeholder="第一句：你想解决什么问题？"
                className="w-full rounded-lg border border-[#fcd34d] bg-[#fffbeb] p-3 text-sm"
              />

              <div className="rounded-lg border border-[#bfdbfe] bg-[#eff6ff] p-3">
                <p className="mb-2 text-xs font-semibold text-[#1d4ed8]">第二句：吃喝拉撒睡</p>
                <div className="grid gap-2">
                  <select value={sleep} onChange={(e) => setSleep(e.target.value)} className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm">{SLEEP_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                  <select value={appetite} onChange={(e) => setAppetite(e.target.value)} className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm">{APPETITE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                  <input value={foodPreference} onChange={(e) => setFoodPreference(e.target.value)} placeholder="喜食冷热？喜食何物？" className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm" />
                  <select value={water} onChange={(e) => setWater(e.target.value)} className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm">{WATER_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                  <input value={bowel} onChange={(e) => setBowel(e.target.value)} placeholder="大便情况（次数/形态）" className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm" />
                  <input value={urine} onChange={(e) => setUrine(e.target.value)} placeholder="小便情况（颜色/量）" className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm" />
                  <select value={limbs} onChange={(e) => setLimbs(e.target.value)} className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm">{LIMBS_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                  <select value={spirit} onChange={(e) => setSpirit(e.target.value)} className="h-9 rounded-md border border-[#dbeafe] px-2 text-sm">{SPIRIT_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                </div>
              </div>

              <div className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] p-3">
                <p className="mb-2 text-xs font-semibold text-[#166534]">第三句：汗多与否</p>
                <select value={sweatStatus} onChange={(e) => setSweatStatus(e.target.value)} className="h-9 w-full rounded-md border border-[#bbf7d0] px-2 text-sm">
                  {SWEAT_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
                <textarea value={sweatDetail} onChange={(e) => setSweatDetail(e.target.value)} rows={2} placeholder="汗出细节（如稍动即汗、夜汗）" className="mt-2 w-full rounded-md border border-[#bbf7d0] p-2 text-sm" />
              </div>

              <select value={temperature} onChange={(e) => setTemperature(e.target.value)} className="h-9 w-full rounded-md border border-[#e5e7eb] px-2 text-sm">
                {TEMPERATURE_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>

              <textarea
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                rows={2}
                placeholder="望诊要点（精气神、面色、舌象、步态）"
                className="w-full rounded-lg border border-[#d1d5db] p-3 text-sm"
              />
              <textarea
                value={otherNotes}
                onChange={(e) => setOtherNotes(e.target.value)}
                rows={3}
                placeholder="其他症状及详细记录"
                className="w-full rounded-lg border border-[#d1d5db] p-3 text-sm"
              />

              <div className="flex flex-wrap gap-2 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-2">
                {QUICK_SYMPTOMS.map((item) => (
                  <button key={item} type="button" onClick={() => appendQuickSymptom(item)} className="rounded-full border border-[#fcd34d] bg-white px-2 py-1 text-xs text-[#92400e] hover:bg-[#fef3c7]">
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
              <p className="mb-1 text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
              <p className="mb-2 text-xs text-[#7c4a2f]">建议顺序：先保存问诊记录，再进入舌诊。</p>
              <button
                type="button"
                disabled={!courseId.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate()}
                className="h-10 w-full rounded-lg bg-[#f59e0b] text-sm font-semibold text-white disabled:opacity-60"
              >
                保存问诊记录
              </button>
              <button
                type="button"
                onClick={() => {
                  const pick = latestConsultationId || consultationsQuery.data?.[0]?.consultation_id
                  if (pick) {
                    setDoctorWorkflowContext({ courseId, consultationId: pick })
                  }
                  navigate("/yisheng/tongue-diagnosis")
                }}
                className="mt-2 h-10 w-full rounded-lg bg-[#7c3aed] text-sm font-semibold text-white"
              >
                主流程下一步：舌诊
              </button>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => navigate("/yisheng/pulse-diagnosis")} className="h-10 rounded-lg border border-[#8b1a1a] bg-white text-sm text-[#8b1a1a]">辅助：进入脉诊</button>
              <button type="button" onClick={() => navigate("/yisheng/diagnosis")} className="h-10 rounded-lg border border-[#d1d5db] bg-white text-sm text-[#374151]">辅助：查看综合诊断</button>
            </div>
            {latestConsultationId ? <p className="mt-2 text-xs text-[#6b7280]">当前诊疗记录：{latestConsultationId}</p> : null}
          </article>

          <article className="rounded-2xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-[#1f2937]">当前病程问诊记录</h3>
            <div className="mt-3 space-y-2 text-sm text-[#6b7280]">
              {(consultationsQuery.data ?? []).map((row) => (
                <button
                  key={row.consultation_id}
                  type="button"
                  onClick={() => {
                    setLatestConsultationId(row.consultation_id)
                    setDoctorWorkflowContext({ consultationId: row.consultation_id, courseId })
                  }}
                  className="block w-full rounded-md border border-[#ececec] px-2 py-1 text-left hover:bg-[#f9fafb]"
                >
                  {`${row.consultation_id} / ${row.consultation_type}`}
                </button>
              ))}
              {!courseId ? <p>请选择病程后查看</p> : null}
              {courseId && consultationsQuery.data?.length === 0 ? <p>暂无问诊记录</p> : null}
            </div>
          </article>
        </aside>
      </section>

      <section className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => navigate("/yisheng/patient-info")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">
          上一步：患者信息
        </button>
        <button
          type="button"
          onClick={() => {
            const pick = latestConsultationId || consultationsQuery.data?.[0]?.consultation_id
            if (pick) {
              setDoctorWorkflowContext({ courseId, consultationId: pick })
            }
            navigate("/yisheng/tongue-diagnosis")
          }}
          className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm text-white"
        >
          下一步：舌诊
        </button>
      </section>
    </div>
  )
}


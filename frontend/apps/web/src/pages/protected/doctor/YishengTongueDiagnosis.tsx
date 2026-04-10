import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createDoctorConsultationApi,
  listCourseConsultationsApi,
  listDoctorCoursesApi,
  listTongueImagesApi,
  uploadTongueImageApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"
import { toast } from "@workspace/ui-components/stable/toast"

const tongueShapeOptions = [
  "三角舌", "菱形舌", "长条舌", "布袋舌", "苹果舌", "舌上舌", "方形舌", "棍形舌", "歪斜舌", "地图舌", "勺形舌", "草莓舌", "裂纹舌",
]

const WORKFLOW_STEPS = ["申请列表", "患者信息", "视频问诊", "舌/脉诊", "诊断处方", "完成归档"] as const

export default function YishengTongueDiagnosisPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")
  const [tongueBackUrl, setTongueBackUrl] = useState("")
  const [tongueBellyUrl, setTongueBellyUrl] = useState("")
  const [tongueColor, setTongueColor] = useState("")
  const [coatingColor, setCoatingColor] = useState("")
  const [coatingThickness, setCoatingThickness] = useState("")
  const [coatingMoisture, setCoatingMoisture] = useState("")
  const [tongueState, setTongueState] = useState("")
  const [sublingual, setSublingual] = useState("")
  const [tongueShapes, setTongueShapes] = useState<string[]>([])
  const [tongueExamText, setTongueExamText] = useState("")

  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "tongue-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "tongue-v2", "consultations", authUserId, courseId],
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

  const imagesQuery = useQuery({
    queryKey: ["yisheng", "tongue-v2", "images", authUserId, consultationId],
    enabled: Boolean(consultationId.trim()),
    queryFn: () => listTongueImagesApi(consultationId, { auth_user_id: authUserId }),
  })

  const groupedImages = useMemo(() => {
    const rows = imagesQuery.data ?? []
    return {
      back: rows.filter((row) => row.shot_part === "tongue-back"),
      belly: rows.filter((row) => row.shot_part === "tongue-belly"),
    }
  }, [imagesQuery.data])

  const formCompletion = useMemo(() => {
    const fields = [tongueColor, coatingColor, coatingThickness, coatingMoisture, tongueState, sublingual, tongueExamText]
    const filled = fields.filter((field) => field.trim()).length
    const percent = Math.round((filled / fields.length) * 100)
    return { filled, total: fields.length, percent }
  }, [tongueColor, coatingColor, coatingThickness, coatingMoisture, tongueState, sublingual, tongueExamText])

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!consultationId.trim()) throw new Error("请先选择诊疗记录")
      const tasks: Promise<unknown>[] = []
      if (tongueBackUrl.trim()) {
        tasks.push(uploadTongueImageApi(consultationId, { auth_user_id: authUserId, image_url: tongueBackUrl, shot_part: "tongue-back" }))
      }
      if (tongueBellyUrl.trim()) {
        tasks.push(uploadTongueImageApi(consultationId, { auth_user_id: authUserId, image_url: tongueBellyUrl, shot_part: "tongue-belly" }))
      }
      if (tasks.length === 0) throw new Error("请至少填写一张舌图 URL")
      await Promise.all(tasks)
    },
    onSuccess: () => {
      setDoctorWorkflowContext({ courseId, consultationId })
      toast.success("舌图上传成功")
      qc.invalidateQueries({ queryKey: ["yisheng", "tongue-v2", "images", authUserId, consultationId] })
      setTongueBackUrl("")
      setTongueBellyUrl("")
    },
    onError: (e) => showGlobalError(e),
  })

  const saveTextMutation = useMutation({
    mutationFn: () => {
      if (!courseId.trim()) throw new Error("请先选择病程")
      const summary = [
        tongueColor && `舌质:${tongueColor}`,
        coatingColor && `苔色:${coatingColor}`,
        coatingThickness && `苔厚薄:${coatingThickness}`,
        coatingMoisture && `苔润燥:${coatingMoisture}`,
        tongueState && `舌态:${tongueState}`,
        sublingual && `舌下络脉:${sublingual}`,
        tongueShapes.length > 0 && `舌形:${tongueShapes.join("/")}`,
        tongueExamText && `综合描述:${tongueExamText}`,
      ].filter(Boolean).join("；")

      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: courseId,
        consultation_type: "follow_up",
        tongue_exam_text: summary,
      })
    },
    onSuccess: (data) => {
      setConsultationId(data.consultation_id)
      setDoctorWorkflowContext({ courseId, consultationId: data.consultation_id, patientId: data.patient_id })
      toast.success("舌诊记录已保存")
      qc.invalidateQueries({ queryKey: ["yisheng", "tongue-v2", "consultations", authUserId, courseId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff8e8_0%,#fff_40%,#f8e8ef_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d8c1b7] bg-[linear-gradient(132deg,#5e1111_0%,#8b1a1a_45%,#c26b2d_100%)] p-6 text-white md:p-8">
        <h2 className="text-3xl font-semibold md:text-4xl">舌诊（七要素拍舌法）</h2>
        <p className="mt-2 text-sm text-white/90">流程第 4/6 步：舌背/舌腹双面采集 + 结构化舌象记录。</p>
        <div className="mt-4 grid gap-2 text-xs md:grid-cols-2">
          <p>1. 打开手机闪光灯，关闭美颜</p>
          <p>2. 舌体显示清晰，必须拍到舌根</p>
          <p>3. 鼻尖与下巴尽量在同一直线</p>
          <p>4. 舌背（阳面）与舌腹（阴面）缺一不可</p>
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
                    : "border-white/35 bg-transparent text-white/85"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate("/yisheng/video-consultation")} className="h-10 rounded-lg border border-white/35 bg-transparent px-4 text-sm text-white">
            上一步：视频问诊
          </button>
          <button type="button" onClick={() => navigate("/yisheng/pulse-diagnosis")} className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-[#8b1a1a]">
            下一步：脉诊
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-[#edd9cf] bg-white p-6 shadow-sm">
        <div className="grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
            <option value="">请选择病程</option>
            {(coursesQuery.data ?? []).map((row) => (
              <option key={row.course_id} value={row.course_id}>{`${row.course_id} / ${row.patient_id}`}</option>
            ))}
          </select>
          <select value={consultationId} onChange={(e) => setConsultationId(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" disabled={!courseId}>
            <option value="">请选择诊疗记录</option>
            {(consultationsQuery.data ?? []).map((row) => (
              <option key={row.consultation_id} value={row.consultation_id}>{`${row.consultation_id} / ${row.consultation_type}`}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        <article className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">舌背图</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">{groupedImages.back.length}</p>
        </article>
        <article className="rounded-xl border border-[#dcfce7] bg-[#f0fdf4] p-4">
          <p className="text-xs text-[#166534]">舌腹图</p>
          <p className="mt-1 text-2xl font-bold text-[#15803d]">{groupedImages.belly.length}</p>
        </article>
        <article className="rounded-xl border border-[#ffedd5] bg-[#fff7ed] p-4">
          <p className="text-xs text-[#c2410c]">舌形已选</p>
          <p className="mt-1 text-2xl font-bold text-[#c2410c]">{tongueShapes.length}</p>
        </article>
        <article className="rounded-xl border border-[#fee2e2] bg-[#fff1f2] p-4">
          <p className="text-xs text-[#be123c]">记录完成度</p>
          <p className="mt-1 text-2xl font-bold text-[#be123c]">{formCompletion.percent}%</p>
          <p className="mt-1 text-xs text-[#be123c]/80">{formCompletion.filled}/{formCompletion.total} 项</p>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <article className="space-y-6 rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
          <div>
            <h3 className="text-lg font-semibold text-[#8b1a1a]">舌图采集</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <input value={tongueBackUrl} onChange={(e) => setTongueBackUrl(e.target.value)} placeholder="舌背图 URL" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
              <input value={tongueBellyUrl} onChange={(e) => setTongueBellyUrl(e.target.value)} placeholder="舌腹图 URL" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            </div>
            <button type="button" disabled={!consultationId || uploadMutation.isPending} onClick={() => uploadMutation.mutate()} className="mt-3 h-10 rounded-lg bg-[#7c3aed] px-4 text-sm text-white disabled:opacity-60">
              保存舌图
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#eee2cb] bg-[#fffdfa] p-4">
              <p className="mb-2 text-sm font-semibold text-[#2f2f2f]">舌背历史</p>
              <div className="space-y-1 text-xs text-[#6a604d]">
                {groupedImages.back.map((img) => (
                  <a key={img.image_id} href={img.image_url} target="_blank" rel="noreferrer" className="block text-[#2563eb] underline">
                    {img.image_id}
                  </a>
                ))}
                {groupedImages.back.length === 0 ? <p>暂无舌背图</p> : null}
              </div>
            </div>
            <div className="rounded-xl border border-[#eee2cb] bg-[#fffdfa] p-4">
              <p className="mb-2 text-sm font-semibold text-[#2f2f2f]">舌腹历史</p>
              <div className="space-y-1 text-xs text-[#6a604d]">
                {groupedImages.belly.map((img) => (
                  <a key={img.image_id} href={img.image_url} target="_blank" rel="noreferrer" className="block text-[#2563eb] underline">
                    {img.image_id}
                  </a>
                ))}
                {groupedImages.belly.length === 0 ? <p>暂无舌腹图</p> : null}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
            <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先保存舌图与舌象，再进入脉诊。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate("/yisheng/video-consultation")} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]">上一步：视频问诊</button>
              <button type="button" onClick={() => navigate("/yisheng/diagnosis")} className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-4 text-sm text-[#334155]">辅助：综合诊断</button>
              <button type="button" onClick={() => navigate("/yisheng/pulse-diagnosis")} className="ml-auto h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-semibold text-white">主流程下一步：脉诊</button>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#ecdcb8] bg-white/95 p-6 shadow-[0_10px_22px_rgba(68,51,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#8b1a1a]">舌象记录</h3>
          <div className="mt-3 space-y-3 text-sm">
            <select value={tongueColor} onChange={(e) => setTongueColor(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌质颜色</option>
              <option value="淡白">淡白</option><option value="淡红">淡红</option><option value="红">红</option><option value="绛">绛</option><option value="紫">紫</option>
            </select>
            <select value={coatingColor} onChange={(e) => setCoatingColor(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌苔颜色</option><option value="白">白</option><option value="黄">黄</option><option value="灰">灰</option><option value="黑">黑</option>
            </select>
            <select value={coatingThickness} onChange={(e) => setCoatingThickness(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌苔厚薄</option><option value="薄">薄</option><option value="厚">厚</option><option value="厚腻">厚腻</option><option value="无苔">无苔</option>
            </select>
            <select value={coatingMoisture} onChange={(e) => setCoatingMoisture(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌苔润燥</option><option value="润">润</option><option value="燥">燥</option><option value="腻">腻</option>
            </select>
            <select value={tongueState} onChange={(e) => setTongueState(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌态</option><option value="正常">正常</option><option value="强硬">强硬</option><option value="痿软">痿软</option><option value="震颤">震颤</option><option value="歪斜">歪斜</option>
            </select>
            <select value={sublingual} onChange={(e) => setSublingual(e.target.value)} className="h-10 w-full rounded-lg border border-[#e5e7eb] px-3">
              <option value="">舌下络脉</option><option value="正常">正常</option><option value="怒张">怒张</option><option value="曲张">曲张</option><option value="色紫暗">色紫暗</option>
            </select>
            <div className="rounded-lg border border-[#eee2cb] bg-[#fffdfa] p-3">
              <p className="mb-2 text-xs text-[#7b715e]">舌形（可多选）</p>
              <div className="grid max-h-40 grid-cols-2 gap-2 overflow-auto text-xs text-[#5e5445]">
                {tongueShapeOptions.map((shape) => {
                  const active = tongueShapes.includes(shape)
                  return (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setTongueShapes((prev) => (active ? prev.filter((x) => x !== shape) : [...prev, shape]))}
                      className={`rounded border px-2 py-1 text-left ${active ? "border-[#d4af37] bg-[#fff2d8]" : "border-[#e8dcc1] bg-white"}`}
                    >
                      {shape}
                    </button>
                  )
                })}
              </div>
            </div>
            <textarea value={tongueExamText} onChange={(e) => setTongueExamText(e.target.value)} rows={5} placeholder="舌象综合描述" className="w-full rounded-lg border border-[#e5e7eb] p-3 text-sm" />
            <button
              type="button"
              disabled={!courseId || saveTextMutation.isPending}
              onClick={() => saveTextMutation.mutate()}
              className="h-10 w-full rounded-lg bg-[#f59e0b] px-4 text-sm text-white disabled:opacity-60"
            >
              保存舌诊记录
            </button>
            <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3 text-xs text-[#92400e]">
              建议顺序：先完成舌背/舌腹采集，再录入七要素，最后进入脉诊与综合诊断。
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}

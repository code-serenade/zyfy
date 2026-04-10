import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  listCourseConsultationsApi,
  listDoctorCoursesApi,
  listWellPointsApi,
  submitWellPointsApi,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { getDoctorWorkflowContext, setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

type SideScore = {
  left: string
  right: string
}

type PointDefinition = {
  key: string
  meridianCode: string
  meridianName: string
  pointName: string
  position: string
  region: "hand" | "foot"
}

const POINTS: PointDefinition[] = [
  { key: "shaoshang", meridianCode: "LUNG", meridianName: "手太阴肺经", pointName: "少商", position: "拇指末节桡侧，指甲角旁0.1寸", region: "hand" },
  { key: "shangyang", meridianCode: "LI", meridianName: "手阳明大肠经", pointName: "商阳", position: "食指末节桡侧，指甲角旁0.1寸", region: "hand" },
  { key: "zhongchong", meridianCode: "PC", meridianName: "手厥阴心包经", pointName: "中冲", position: "中指末节尖端中央", region: "hand" },
  { key: "guanchong", meridianCode: "SJ", meridianName: "手少阳三焦经", pointName: "关冲", position: "无名指末节尺侧，指甲角旁0.1寸", region: "hand" },
  { key: "shaochong", meridianCode: "HT", meridianName: "手少阴心经", pointName: "少冲", position: "小指末节桡侧，指甲角旁0.1寸", region: "hand" },
  { key: "shaoze", meridianCode: "SI", meridianName: "手太阳小肠经", pointName: "少泽", position: "小指末节尺侧，指甲角旁0.1寸", region: "hand" },
  { key: "yinbai", meridianCode: "SP", meridianName: "足太阴脾经", pointName: "隐白", position: "足大趾末节内侧，趾甲角旁0.1寸", region: "foot" },
  { key: "dadun", meridianCode: "LR", meridianName: "足厥阴肝经", pointName: "大敦", position: "足大趾末节外侧，趾甲角旁0.1寸", region: "foot" },
  { key: "lidui", meridianCode: "ST", meridianName: "足阳明胃经", pointName: "厉兑", position: "足第二趾末节外侧，趾甲角旁0.1寸", region: "foot" },
  { key: "zuqiaoyin", meridianCode: "GB", meridianName: "足少阳胆经", pointName: "足窍阴", position: "足第四趾末节外侧，趾甲角旁0.1寸", region: "foot" },
  { key: "neizhiyin", meridianCode: "KI", meridianName: "足少阴肾经", pointName: "内至阴", position: "足小趾内侧，距趾甲角0.1寸", region: "foot" },
  { key: "waizhiyin", meridianCode: "BL", meridianName: "足太阳膀胱经", pointName: "外至阴", position: "足小趾外侧，距趾甲角0.1寸", region: "foot" },
]

const POINT_INDEX = new Map(POINTS.map((item) => [item.pointName, item]))

function createInitialScores(): Record<string, SideScore> {
  return POINTS.reduce<Record<string, SideScore>>((acc, point) => {
    acc[point.key] = { left: "", right: "" }
    return acc
  }, {})
}

function classifyValue(value: number | null): "high" | "normal" | "low" | "empty" {
  if (value === null || Number.isNaN(value)) return "empty"
  if (value > 8) return "high"
  if (value < 3) return "low"
  return "normal"
}

function classifyRatio(ratio: number | null): "heavy" | "medium" | "light" | "ok" | "empty" {
  if (ratio === null || Number.isNaN(ratio)) return "empty"
  if (ratio > 2) return "heavy"
  if (ratio > 1.5) return "medium"
  if (ratio > 1.2) return "light"
  return "ok"
}

function toPositiveNumber(value: string): number | null {
  if (!value.trim()) return null
  const parsed = Number(value)
  if (Number.isNaN(parsed) || parsed <= 0) return null
  return parsed
}

export default function YishengWellPointsPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [consultationId, setConsultationId] = useState("")
  const [scores, setScores] = useState<Record<string, SideScore>>(() => createInitialScores())

  useEffect(() => {
    const ctx = getDoctorWorkflowContext()
    if (ctx.courseId) setCourseId(ctx.courseId)
    if (ctx.consultationId) setConsultationId(ctx.consultationId)
  }, [])

  const coursesQuery = useQuery({
    queryKey: ["yisheng", "well-points-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["yisheng", "well-points-v2", "consultations", authUserId, courseId],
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

  const listQuery = useQuery({
    queryKey: ["yisheng", "well-points-v2", "list", authUserId, consultationId],
    enabled: consultationId.trim().length > 0,
    queryFn: () => listWellPointsApi(consultationId, { auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (!consultationId || !listQuery.data) {
      setScores(createInitialScores())
      return
    }

    const mapped = createInitialScores()
    for (const row of listQuery.data) {
      const point = POINT_INDEX.get(row.point_name)
      const side = row.side === "right" ? "right" : "left"
      if (!point) continue
      mapped[point.key][side] = String(row.score)
    }
    setScores(mapped)
  }, [consultationId, listQuery.data])

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!consultationId.trim()) {
        throw new Error("请先选择诊疗记录")
      }

      const measurements = POINTS.flatMap((point) => {
        const left = toPositiveNumber(scores[point.key]?.left ?? "")
        const right = toPositiveNumber(scores[point.key]?.right ?? "")

        const rows = []
        if (left !== null) {
          rows.push({
            meridian_code: point.meridianCode,
            point_name: point.pointName,
            side: "left",
            score: left,
          })
        }
        if (right !== null) {
          rows.push({
            meridian_code: point.meridianCode,
            point_name: point.pointName,
            side: "right",
            score: right,
          })
        }
        return rows
      })

      if (measurements.length === 0) {
        throw new Error("请至少填写一个井穴分数")
      }

      return submitWellPointsApi(consultationId, {
        auth_user_id: authUserId,
        measurements,
      })
    },
    onSuccess: () => {
      toast.success("井穴数据提交成功")
      listQuery.refetch()
    },
    onError: (e) => showGlobalError(e),
  })

  const summary = useMemo(() => {
    const leftValues: number[] = []
    const rightValues: number[] = []
    let diffHighCount = 0
    let abnormalCount = 0

    POINTS.forEach((point) => {
      const left = toPositiveNumber(scores[point.key].left)
      const right = toPositiveNumber(scores[point.key].right)

      if (left !== null) {
        leftValues.push(left)
        if (left > 8 || left < 3) abnormalCount += 1
      }
      if (right !== null) {
        rightValues.push(right)
        if (right > 8 || right < 3) abnormalCount += 1
      }

      if (left !== null && right !== null) {
        const ratio = Math.max(left, right) / Math.min(left, right)
        if (ratio > 1.5) diffHighCount += 1
      }
    })

    const avg = (values: number[]) => {
      if (values.length === 0) return "-"
      return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
    }

    return {
      leftAvg: avg(leftValues),
      rightAvg: avg(rightValues),
      diffHighCount,
      abnormalCount,
    }
  }, [scores])

  const workflowNotes = useMemo(
    () => [
      "主流程：完成井穴双侧测量并提交，再进入综合诊断。",
      `异常点 ${summary.abnormalCount}，高差异经络 ${summary.diffHighCount}。`,
      `左均值 ${summary.leftAvg} / 右均值 ${summary.rightAvg}。`,
    ],
    [summary.abnormalCount, summary.diffHighCount, summary.leftAvg, summary.rightAvg]
  )

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((row) => row.course_id === courseId),
    [coursesQuery.data, courseId]
  )

  const handRows = useMemo(() => POINTS.filter((p) => p.region === "hand"), [])
  const footRows = useMemo(() => POINTS.filter((p) => p.region === "foot"), [])

  const setPointScore = (key: string, side: "left" | "right", value: string) => {
    setScores((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [side]: value,
      },
    }))
  }

  const renderTable = (title: string, rows: PointDefinition[]) => {
    return (
      <section className="rounded-2xl border border-[#f0dcc0] bg-white p-5 shadow-[0_12px_24px_rgba(76,29,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#7c2d12]">{title}</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#fff7ed] text-[#7c2d12]">
                <th className="border border-[#f3e3cd] px-3 py-2 text-left">经络</th>
                <th className="border border-[#f3e3cd] px-3 py-2 text-left">井穴</th>
                <th className="border border-[#f3e3cd] px-3 py-2 text-left">位置</th>
                <th className="border border-[#f3e3cd] px-3 py-2 text-center">左侧（秒）</th>
                <th className="border border-[#f3e3cd] px-3 py-2 text-center">右侧（秒）</th>
                <th className="border border-[#f3e3cd] px-3 py-2 text-center">左右倍数</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const left = toPositiveNumber(scores[row.key].left)
                const right = toPositiveNumber(scores[row.key].right)
                const ratio = left !== null && right !== null ? Math.max(left, right) / Math.min(left, right) : null
                const ratioClass = classifyRatio(ratio)
                const ratioStyle =
                  ratioClass === "heavy"
                    ? "bg-[#fee2e2] text-[#991b1b]"
                    : ratioClass === "medium"
                      ? "bg-[#ffedd5] text-[#9a3412]"
                      : ratioClass === "light"
                        ? "bg-[#fef3c7] text-[#92400e]"
                        : ratioClass === "ok"
                          ? "bg-[#dcfce7] text-[#166534]"
                          : "bg-[#f3f4f6] text-[#6b7280]"

                const leftClass = classifyValue(left)
                const rightClass = classifyValue(right)
                const inputColor = (valueClass: ReturnType<typeof classifyValue>) => {
                  if (valueClass === "high") return "border-[#3b82f6] bg-[#eff6ff] text-[#1e3a8a]"
                  if (valueClass === "normal") return "border-[#10b981] bg-[#ecfdf5] text-[#065f46]"
                  if (valueClass === "low") return "border-[#f59e0b] bg-[#fffbeb] text-[#92400e]"
                  return "border-[#d1d5db] bg-white text-[#1f2937]"
                }

                return (
                  <tr key={row.key} className="hover:bg-[#fffbf5]">
                    <td className="border border-[#f3e3cd] px-3 py-2 text-[#4b5563]">{row.meridianName}</td>
                    <td className="border border-[#f3e3cd] px-3 py-2 font-semibold text-[#1f2937]">{row.pointName}</td>
                    <td className="border border-[#f3e3cd] px-3 py-2 text-[#6b7280]">{row.position}</td>
                    <td className="border border-[#f3e3cd] px-3 py-2 text-center">
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={scores[row.key].left}
                        onChange={(e) => setPointScore(row.key, "left", e.target.value)}
                        className={`h-10 w-24 rounded-md border px-2 text-center font-semibold ${inputColor(leftClass)}`}
                      />
                    </td>
                    <td className="border border-[#f3e3cd] px-3 py-2 text-center">
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={scores[row.key].right}
                        onChange={(e) => setPointScore(row.key, "right", e.target.value)}
                        className={`h-10 w-24 rounded-md border px-2 text-center font-semibold ${inputColor(rightClass)}`}
                      />
                    </td>
                    <td className="border border-[#f3e3cd] px-3 py-2 text-center">
                      <span className={`rounded px-2 py-1 text-xs font-semibold ${ratioStyle}`}>
                        {ratio === null ? "-" : `${ratio.toFixed(2)} 倍`}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fff7ed_0%,#fff_45%,#fef3c7_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f0cf98] bg-[linear-gradient(128deg,#78350f_0%,#c2410c_45%,#f59e0b_100%)] p-6 text-white shadow-xl md:p-8">
        <h2 className="text-3xl font-semibold md:text-4xl">12井穴阴阳数字测量</h2>
        <p className="mt-2 text-sm text-white/90">流程第 4 步：记录双侧热感时间，完成经络虚实对比。</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {[
            "1. 患者信息",
            "2. 视频问诊",
            "3. 舌诊",
            "4. 12井穴",
            "5. 诊断处方",
          ].map((item, idx) => (
            <span
              key={item}
              className={`rounded-full border px-3 py-1 ${idx === 3 ? "border-white/80 bg-white text-[#9a3412]" : "border-white/30 bg-white/15 text-white"}`}
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-[#f0dcc0] bg-white p-5 shadow-[0_12px_24px_rgba(76,29,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#7c2d12]">测量设置</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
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
              disabled={!courseId}
              className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm"
            >
              <option value="">请选择诊疗记录</option>
              {(consultationsQuery.data ?? []).map((row) => (
                <option key={row.consultation_id} value={row.consultation_id}>{`${row.consultation_id} / ${row.consultation_type}`}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid gap-3 text-xs md:grid-cols-3">
            <div className="rounded-xl bg-[#eff6ff] p-3 text-[#1e3a8a]">
              <p className="font-semibold">数值高于 8 秒</p>
              <p className="mt-1 text-[#1d4ed8]">该经阳气偏虚，偏寒象</p>
            </div>
            <div className="rounded-xl bg-[#ecfdf5] p-3 text-[#065f46]">
              <p className="font-semibold">数值 3~8 秒</p>
              <p className="mt-1 text-[#047857]">阴阳相对平衡</p>
            </div>
            <div className="rounded-xl bg-[#fff7ed] p-3 text-[#9a3412]">
              <p className="font-semibold">数值低于 3 秒</p>
              <p className="mt-1 text-[#c2410c]">阳郁或热感过敏</p>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#f0dcc0] bg-white p-5 shadow-[0_12px_24px_rgba(76,29,15,0.08)]">
          <h3 className="text-lg font-semibold text-[#7c2d12]">病程摘要</h3>
          <div className="mt-3 space-y-2 text-sm text-[#4b5563]">
            <p>病程ID：{selectedCourse?.course_id || "-"}</p>
            <p>患者ID：{selectedCourse?.patient_id || "-"}</p>
            <p>疾病：{selectedCourse?.disease_name || "-"}</p>
            <p>模式：{selectedCourse?.mode || "-"}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-[#fff7ed] p-3 text-center">
              <p className="text-xs text-[#9a3412]">左侧均值</p>
              <p className="mt-1 text-xl font-bold text-[#7c2d12]">{summary.leftAvg}</p>
            </div>
            <div className="rounded-lg bg-[#fff7ed] p-3 text-center">
              <p className="text-xs text-[#9a3412]">右侧均值</p>
              <p className="mt-1 text-xl font-bold text-[#7c2d12]">{summary.rightAvg}</p>
            </div>
            <div className="rounded-lg bg-[#fef2f2] p-3 text-center">
              <p className="text-xs text-[#b91c1c]">异常点数</p>
              <p className="mt-1 text-xl font-bold text-[#991b1b]">{summary.abnormalCount}</p>
            </div>
            <div className="rounded-lg bg-[#eff6ff] p-3 text-center">
              <p className="text-xs text-[#1d4ed8]">高差异经络</p>
              <p className="mt-1 text-xl font-bold text-[#1e40af]">{summary.diffHighCount}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setScores(createInitialScores())
              toast.success("已清空本页输入")
            }}
            className="mt-4 h-10 w-full rounded-lg border border-[#d1d5db] bg-white text-sm text-[#374151]"
          >
            清空录入
          </button>
        </article>
      </section>

      {renderTable("手部六井穴测量记录", handRows)}
      {renderTable("足部六井穴测量记录", footRows)}

      <section className="rounded-2xl border border-[#f0dcc0] bg-white p-5 shadow-[0_12px_24px_rgba(76,29,15,0.08)]">
        <h3 className="text-lg font-semibold text-[#7c2d12]">历史记录</h3>
        <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
          {(listQuery.data ?? []).map((item) => (
            <p key={item.measurement_id} className="rounded-md bg-[#fffbf5] px-3 py-2 text-[#4b5563]">
              {`${item.point_name} / ${item.side === "right" ? "右" : "左"} / ${item.score} 秒`}
            </p>
          ))}
          {consultationId.trim() === "" ? <p className="text-[#888]">请选择诊疗记录后查看历史</p> : null}
          {consultationId.trim() !== "" && listQuery.data?.length === 0 ? <p className="text-[#888]">暂无井穴记录</p> : null}
        </div>
      </section>

      <section className="rounded-2xl border border-[#f0dcc0] bg-white p-5 shadow-[0_12px_24px_rgba(76,29,15,0.08)]">
        <p className="text-sm font-semibold text-[#7c2d12]">主流程动作</p>
        <div className="mt-2 grid gap-2 md:grid-cols-3">
          {workflowNotes.map((tip) => (
            <p key={tip} className="rounded-lg border border-[#f3e3cd] bg-[#fffbf5] px-3 py-2 text-xs text-[#7c2d12]">
              {tip}
            </p>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate("/yisheng/tongue-diagnosis")}
            className="h-10 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]"
          >
            上一步：舌诊
          </button>
          <button
            type="button"
            disabled={!consultationId.trim() || submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
            className="h-10 rounded-lg bg-[#f59e0b] px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            提交井穴数据
          </button>
          <button
            type="button"
            onClick={() => navigate("/yisheng/diagnosis")}
            className="h-10 rounded-lg bg-[#b45309] px-4 text-sm font-semibold text-white"
          >
            主流程下一步：综合诊断
          </button>
        </div>
      </section>
    </div>
  )
}

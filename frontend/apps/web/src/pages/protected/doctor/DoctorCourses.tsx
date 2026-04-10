import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createDoctorCourseApi, listDoctorCoursesApi, type MedicalCourseItem } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

function statusLabel(status: string) {
  if (status === "active") return "诊疗中"
  if (status === "completed") return "已结束"
  if (status === "closed") return "已关闭"
  return status
}

function statusStyle(status: string) {
  if (status === "active") return "bg-[#fff7ed] text-[#9a3412]"
  if (status === "completed" || status === "closed") return "bg-[#dcfce7] text-[#166534]"
  return "bg-[#f3f4f6] text-[#374151]"
}

function modeLabel(mode: string) {
  if (mode === "online") return "线上"
  if (mode === "offline") return "线下"
  return mode
}

export default function DoctorCoursesPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [patientId, setPatientId] = useState("")
  const [diseaseName, setDiseaseName] = useState("")
  const [mode, setMode] = useState("online")
  const [initialSymptoms, setInitialSymptoms] = useState("")
  const [keyword, setKeyword] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const listQuery = useQuery({
    queryKey: ["doctor-v2", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!patientId.trim() || !diseaseName.trim()) {
        throw new Error("patient_id 与 disease_name 必填")
      }
      return createDoctorCourseApi({
        auth_user_id: authUserId,
        patient_id: patientId,
        disease_name: diseaseName,
        mode,
        initial_symptoms: initialSymptoms || undefined,
      })
    },
    onSuccess: (row) => {
      toast.success("病程创建成功")
      setDoctorWorkflowContext({ patientId: row.patient_id, courseId: row.course_id })
      setDiseaseName("")
      setInitialSymptoms("")
      qc.invalidateQueries({ queryKey: ["doctor-v2", "courses", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const filtered = useMemo(() => {
    const rows = listQuery.data ?? []
    const query = keyword.trim().toLowerCase()
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false
      if (!query) return true
      const content = `${row.course_id} ${row.patient_id} ${row.disease_name}`.toLowerCase()
      return content.includes(query)
    })
  }, [listQuery.data, keyword, statusFilter])

  const stats = useMemo(() => {
    const rows = listQuery.data ?? []
    return {
      total: rows.length,
      active: rows.filter((row) => row.status === "active").length,
      completed: rows.filter((row) => row.status === "completed" || row.status === "closed").length,
    }
  }, [listQuery.data])

  const openDiagnosis = (row: MedicalCourseItem) => {
    setDoctorWorkflowContext({ patientId: row.patient_id, courseId: row.course_id })
    navigate("/yisheng/diagnosis")
  }

  const openTimeline = (row: MedicalCourseItem) => {
    setDoctorWorkflowContext({ patientId: row.patient_id, courseId: row.course_id })
    navigate("/yisheng/patient-timeline")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">病程管理</h2>
        <p className="mt-1 text-sm text-[#6b7280]">创建病程并联动到诊断、时间轴和完整病历。</p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索：病程ID/患者ID/疾病" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-xl">
          <h3 className="text-lg font-semibold text-[#7c2d12]">新建病程</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <input value={patientId} onChange={(e) => setPatientId(e.target.value)} placeholder="患者编号" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <input value={diseaseName} onChange={(e) => setDiseaseName(e.target.value)} placeholder="疾病名称" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
            <select value={mode} onChange={(e) => setMode(e.target.value)} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
              <option value="online">线上</option>
              <option value="offline">线下</option>
            </select>
            <input value={initialSymptoms} onChange={(e) => setInitialSymptoms(e.target.value)} placeholder="初诊症状描述" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          </div>
          <button type="button" onClick={() => createMutation.mutate()} disabled={!patientId.trim() || !diseaseName.trim() || createMutation.isPending} className="mt-4 h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60">创建病程</button>
        </article>

        <article className="grid gap-4 md:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-2xl border border-[#dfcda8] bg-white/95 p-4 shadow-lg"><p className="text-xs text-[#6b7280]">病程总数</p><p className="mt-2 text-3xl font-black text-[#1d4ed8]">{stats.total}</p></div>
          <div className="rounded-2xl border border-[#dfcda8] bg-white/95 p-4 shadow-lg"><p className="text-xs text-[#6b7280]">诊疗中</p><p className="mt-2 text-3xl font-black text-[#d97706]">{stats.active}</p></div>
          <div className="rounded-2xl border border-[#dfcda8] bg-white/95 p-4 shadow-lg"><p className="text-xs text-[#6b7280]">已结束</p><p className="mt-2 text-3xl font-black text-[#16a34a]">{stats.completed}</p></div>
        </article>
      </section>

      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-[#1f2937]">病程列表</h3>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-lg border border-[#e5e7eb] px-3 text-sm">
            <option value="all">全部状态</option>
            <option value="active">诊疗中</option>
            <option value="completed">已结束</option>
            <option value="closed">已关闭</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((c) => (
            <article key={c.course_id} className="rounded-xl border border-[#ece7db] bg-[#faf8f4] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#1f2937]">{c.disease_name}</p>
                    <span className={`rounded-full px-2 py-1 text-xs ${statusStyle(c.status)}`}>{statusLabel(c.status)}</span>
                    <span className="rounded-full bg-[#f3f4f6] px-2 py-1 text-xs text-[#374151]">{modeLabel(c.mode)}</span>
                  </div>
                  <div className="mt-2 grid gap-1 text-sm text-[#4b5563] md:grid-cols-2 lg:grid-cols-4">
                    <p>病程ID：{c.course_id}</p>
                    <p>患者ID：{c.patient_id}</p>
                    <p>开始：{c.start_date}</p>
                    <p>结束：{c.end_date || "-"}</p>
                  </div>
                  <p className="mt-1 text-sm text-[#6b7280]">初始主诉：{c.initial_symptoms || "未填写"}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => openDiagnosis(c)} className="h-9 rounded-lg bg-[#8b1a1a] px-3 text-xs text-white">进入诊断</button>
                  <button type="button" onClick={() => openTimeline(c)} className="h-9 rounded-lg bg-[#2563eb] px-3 text-xs text-white">患者时间轴</button>
                </div>
              </div>
            </article>
          ))}
          {filtered.length === 0 ? <p className="py-10 text-center text-sm text-[#8b8b8b]">暂无病程记录</p> : null}
        </div>
      </section>
    </div>
  )
}

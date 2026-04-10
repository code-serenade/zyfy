import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { createDoctorConsultationApi, listCourseConsultationsApi, listDoctorCoursesApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

function courseStatusLabel(status: string) {
  if (status === "active") return "治疗中"
  if (status === "completed") return "已治愈"
  if (status === "closed") return "已结案"
  return status || "-"
}

function courseStatusStyle(status: string) {
  if (status === "active") return "bg-[#fff7ed] text-[#9a3412]"
  if (status === "completed") return "bg-[#dcfce7] text-[#166534]"
  if (status === "closed") return "bg-[#f3f4f6] text-[#374151]"
  return "bg-[#f3f4f6] text-[#374151]"
}

export default function YishengFollowUpPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [authUserId] = useState(getAuthUserId())
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [chiefComplaint, setChiefComplaint] = useState("")
  const [keyword, setKeyword] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "closed">("all")

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "followup", "courses", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const consultationsQuery = useQuery({
    queryKey: ["doctor-v2", "followup", "consultations", authUserId, selectedCourseId],
    enabled: Boolean(authUserId.trim() && selectedCourseId.trim()),
    queryFn: () => listCourseConsultationsApi(selectedCourseId, { auth_user_id: authUserId }),
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedCourseId.trim()) throw new Error("请先选择病程")
      return createDoctorConsultationApi({
        auth_user_id: authUserId,
        course_id: selectedCourseId,
        consultation_type: "follow_up",
        chief_complaint: chiefComplaint || undefined,
      })
    },
    onSuccess: (row) => {
      setDoctorWorkflowContext({
        courseId: row.course_id,
        consultationId: row.consultation_id,
        patientId: row.patient_id,
      })
      toast.success("复诊记录创建成功")
      qc.invalidateQueries({ queryKey: ["doctor-v2", "followup", "consultations", authUserId, selectedCourseId] })
      setChiefComplaint("")
    },
    onError: (e) => showGlobalError(e),
  })

  const filteredCourses = useMemo(() => {
    const list = coursesQuery.data ?? []
    const normalized = keyword.trim().toLowerCase()
    return list.filter((item) => {
      const hitKeyword = !normalized || `${item.course_id} ${item.patient_id} ${item.disease_name}`.toLowerCase().includes(normalized)
      const hitStatus = statusFilter === "all" || item.status === statusFilter
      return hitKeyword && hitStatus
    })
  }, [coursesQuery.data, keyword, statusFilter])

  const followupRecords = useMemo(
    () => (consultationsQuery.data ?? []).filter((item) => item.consultation_type === "follow_up"),
    [consultationsQuery.data]
  )

  const selectedCourse = useMemo(
    () => (coursesQuery.data ?? []).find((item) => item.course_id === selectedCourseId),
    [coursesQuery.data, selectedCourseId]
  )

  const stats = useMemo(() => {
    const rows = coursesQuery.data ?? []
    return {
      active: rows.filter((item) => item.status === "active").length,
      completed: rows.filter((item) => item.status === "completed").length,
      closed: rows.filter((item) => item.status === "closed").length,
      monthlyFollowups: followupRecords.length,
    }
  }, [coursesQuery.data, followupRecords.length])

  const startFollowUpWorkflow = () => {
    if (!selectedCourseId.trim() || !selectedCourse) {
      toast.error("请先选择病程")
      return
    }
    setDoctorWorkflowContext({
      patientId: selectedCourse.patient_id,
      courseId: selectedCourseId,
    })
    navigate("/yisheng/video-consultation")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#fffbeb_0%,#fff_45%,#fed7aa_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-[#1f2937]">复诊工作台</h2>
        <p className="mt-1 text-sm text-[#6b7280]">对齐医生端原型：筛选病程、发起复诊、接续诊断链路。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-4 text-white shadow"><p className="text-xs text-amber-100">治疗中</p><p className="mt-1 text-2xl font-bold">{stats.active}</p></div>
        <div className="rounded-xl bg-gradient-to-br from-green-500 to-green-600 p-4 text-white shadow"><p className="text-xs text-green-100">已治愈</p><p className="mt-1 text-2xl font-bold">{stats.completed}</p></div>
        <div className="rounded-xl bg-gradient-to-br from-slate-500 to-slate-600 p-4 text-white shadow"><p className="text-xs text-slate-100">已结案</p><p className="mt-1 text-2xl font-bold">{stats.closed}</p></div>
        <div className="rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 p-4 text-white shadow"><p className="text-xs text-purple-100">当前病程复诊数</p><p className="mt-1 text-2xl font-bold">{stats.monthlyFollowups}</p></div>
      </section>

      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h3 className="mb-3 text-lg font-semibold">筛选与建档</h3>
        <div className="grid gap-3 md:grid-cols-3">
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索病程ID/患者ID/病名" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "completed" | "closed")} className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm">
            <option value="all">全部状态</option>
            <option value="active">治疗中</option>
            <option value="completed">已治愈</option>
            <option value="closed">已结案</option>
          </select>
          <input value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="复诊主诉（可选）" className="h-10 rounded-lg border border-[#e5e7eb] px-3 text-sm" />
        </div>

        <div className="mt-4 space-y-2 text-sm">
          {filteredCourses.map((item) => {
            const active = selectedCourseId === item.course_id
            return (
              <div key={item.course_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ececec] p-3">
                <div>
                  <p className="font-medium text-[#1f2937]">{`${item.course_id} / ${item.patient_id}`}</p>
                  <p className="text-xs text-[#6b7280]">{item.disease_name}</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-1 text-xs ${courseStatusStyle(item.status)}`}>{courseStatusLabel(item.status)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setSelectedCourseId(item.course_id)} className={`h-9 rounded-lg px-3 text-xs ${active ? "bg-[#8b1a1a] text-white" : "border border-[#d1d5db] bg-white text-[#374151]"}`}>
                    {active ? "已选择" : "选择"}
                  </button>
                  <button type="button" onClick={startFollowUpWorkflow} className="h-9 rounded-lg bg-[#2563eb] px-3 text-xs text-white">
                    去问诊
                  </button>
                </div>
              </div>
            )
          })}
          {filteredCourses.length === 0 ? <p className="text-[#6b7280]">暂无匹配病程</p> : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => createMutation.mutate()} disabled={!selectedCourseId.trim() || createMutation.isPending} className="h-10 rounded-lg bg-[#ea580c] px-4 text-sm text-white disabled:opacity-60">
            创建复诊任务
          </button>
          <button type="button" disabled={!selectedCourseId.trim()} onClick={() => navigate("/yisheng/diagnosis")} className="h-10 rounded-lg bg-[#4b5563] px-4 text-sm text-white disabled:opacity-60">
            进入综合诊断
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[#f3dfcc] bg-white p-6 shadow-lg">
        <h3 className="mb-3 text-lg font-semibold">复诊记录列表</h3>
        <div className="space-y-2 text-sm text-[#4b5563]">
          {followupRecords.map((item) => (
            <article key={item.consultation_id} className="rounded-lg border border-[#e5e7eb] bg-[#faf8f4] p-3">
              <p className="font-semibold">{item.consultation_id}</p>
              <p className="text-xs">时间：{item.consultation_time || item.created_at}</p>
              <p className="text-xs">主诉：{item.chief_complaint || "无主诉"}</p>
            </article>
          ))}
          {selectedCourseId.trim() === "" ? <p>请先选择病程</p> : null}
          {selectedCourseId.trim() !== "" && followupRecords.length === 0 ? <p>当前病程暂无复诊记录</p> : null}
        </div>
      </section>
    </div>
  )
}

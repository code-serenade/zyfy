import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { listDoctorAppointmentsApi, listDoctorCoursesApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { setDoctorWorkflowContext } from "@/utils/doctorWorkflow"

type PatientStatus = "active" | "completed"

type PatientRow = {
  patientId: string
  name: string
  status: PatientStatus
  mode: string
  appointments: number
  courseCount: number
  latestDate: string
  courses: Array<{
    courseId: string
    diseaseName: string
    status: string
    startDate: string
  }>
}

function toTimeNumber(input: string) {
  const parsed = Date.parse(input)
  return Number.isNaN(parsed) ? 0 : parsed
}

function statusLabel(status: string) {
  if (status === "completed") return "已结束"
  if (status === "active") return "诊疗中"
  if (status === "closed") return "已结束"
  return "诊疗中"
}

function courseStatusLabel(status: string) {
  if (status === "completed" || status === "closed") return { text: "已完结", color: "text-[#166534]" }
  if (status === "active") return { text: "诊疗中", color: "text-[#9a3412]" }
  return { text: status || "进行中", color: "text-[#374151]" }
}

function modeLabel(mode: string) {
  if (mode === "online") return { text: "线上", color: "text-[#6d28d9]", bg: "bg-[#f3e8ff]" }
  if (mode === "offline") return { text: "线下", color: "text-[#9a3412]", bg: "bg-[#fff7ed]" }
  return { text: mode || "未知", color: "text-[#374151]", bg: "bg-[#f3f4f6]" }
}

function pseudoName(patientId: string) {
  if (!patientId) return "患者"
  return `患者 ${patientId.slice(-4)}`
}

export default function YishengPatientsListPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [filter, setFilter] = useState<"all" | PatientStatus>("all")

  const appointmentsQuery = useQuery({
    queryKey: ["doctor-v2", "patients-list", "appointments", authUserId],
    queryFn: () => listDoctorAppointmentsApi({ auth_user_id: authUserId }),
  })

  const coursesQuery = useQuery({
    queryKey: ["doctor-v2", "patients-list", "courses", authUserId],
    queryFn: () => listDoctorCoursesApi({ auth_user_id: authUserId }),
  })

  const patientRows = useMemo<PatientRow[]>(() => {
    const map = new Map<string, PatientRow>()

    for (const course of coursesQuery.data ?? []) {
      const prev = map.get(course.patient_id) ?? {
        patientId: course.patient_id,
        name: pseudoName(course.patient_id),
        status: "completed" as PatientStatus,
        mode: course.mode || "online",
        appointments: 0,
        courseCount: 0,
        latestDate: course.updated_at || course.start_date || "",
        courses: [],
      }

      const isActive = course.status === "active"
      const latestDate = toTimeNumber(prev.latestDate) > toTimeNumber(course.updated_at) ? prev.latestDate : course.updated_at

      map.set(course.patient_id, {
        ...prev,
        status: isActive ? "active" : prev.status,
        mode: course.mode || prev.mode,
        courseCount: prev.courseCount + 1,
        latestDate,
        courses: [
          ...prev.courses,
          {
            courseId: course.course_id,
            diseaseName: course.disease_name,
            status: course.status,
            startDate: course.start_date,
          },
        ],
      })
    }

    for (const item of appointmentsQuery.data ?? []) {
      const prev = map.get(item.patient_id) ?? {
        patientId: item.patient_id,
        name: pseudoName(item.patient_id),
        status: item.status === "completed" || item.status === "cancelled" ? "completed" : "active",
        mode: item.mode || "online",
        appointments: 0,
        courseCount: 0,
        latestDate: item.updated_at || item.created_at || "",
        courses: [],
      }

      const latestDate = toTimeNumber(prev.latestDate) > toTimeNumber(item.updated_at) ? prev.latestDate : item.updated_at

      map.set(item.patient_id, {
        ...prev,
        appointments: prev.appointments + 1,
        latestDate,
      })
    }

    return [...map.values()].sort((a, b) => toTimeNumber(b.latestDate) - toTimeNumber(a.latestDate))
  }, [appointmentsQuery.data, coursesQuery.data])

  const filteredRows = useMemo(() => {
    if (filter === "all") return patientRows
    return patientRows.filter((row) => row.status === filter)
  }, [patientRows, filter])

  const counters = useMemo(() => {
    const total = patientRows.length
    const active = patientRows.filter((row) => row.status === "active").length
    const completed = patientRows.filter((row) => row.status === "completed").length
    return { total, active, completed }
  }, [patientRows])

  const enterDetail = (row: PatientRow) => {
    const firstCourse = row.courses[0]
    setDoctorWorkflowContext({
      patientId: row.patientId,
      courseId: firstCourse?.courseId,
    })
    navigate("/yisheng/patient-detail")
  }

  const enterTimeline = (row: PatientRow) => {
    const firstCourse = row.courses[0]
    setDoctorWorkflowContext({
      patientId: row.patientId,
      courseId: firstCourse?.courseId,
    })
    navigate("/yisheng/patient-timeline")
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#dfcda8] bg-white/95 p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#8b1a1a]">医生工作台 · 患者总览</h2>
            <p className="mt-1 text-sm text-[#6b7280]">对齐医生端原型，按患者聚合诊疗状态并快速进入问诊链路。</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {([
              ["all", "全部"],
              ["active", "诊疗中"],
              ["completed", "已结束"],
            ] as Array<["all" | PatientStatus, string]>).map(([key, label]) => {
              const active = filter === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`h-9 rounded-lg px-4 ${active ? "bg-[#8b1a1a] text-white" : "bg-[#f3f4f6] text-[#4b5563]"}`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
          <p className="text-sm text-[#6b7280]">总患者数</p>
          <p className="mt-2 text-3xl font-black text-[#2563eb]">{counters.total}</p>
        </article>
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
          <p className="text-sm text-[#6b7280]">诊疗中</p>
          <p className="mt-2 text-3xl font-black text-[#d97706]">{counters.active}</p>
        </article>
        <article className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg">
          <p className="text-sm text-[#6b7280]">已结束</p>
          <p className="mt-2 text-3xl font-black text-[#16a34a]">{counters.completed}</p>
        </article>
      </section>

      <section className="space-y-4">
        {filteredRows.map((row) => {
          const mode = modeLabel(row.mode)
          return (
            <article
              key={row.patientId}
              className="rounded-2xl border border-[#dfcda8] bg-white/95 p-5 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#d4af37_0%,#b45309_100%)] text-xl font-bold text-white">
                    {row.name.slice(-1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#1f2937]">{row.name}</h3>
                      <span className={`rounded-full px-2 py-1 text-xs ${row.status === "active" ? "bg-[#ffedd5] text-[#9a3412]" : "bg-[#dcfce7] text-[#166534]"}`}>
                        {statusLabel(row.status)}
                      </span>
                      <span className={`rounded-full px-2 py-1 text-xs ${mode.bg} ${mode.color}`}>{mode.text}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#6b7280]">
                      <span>患者ID：{row.patientId}</span>
                      <span>预约数：{row.appointments}</span>
                      <span>病程数：{row.courseCount}</span>
                    </div>

                    <div className="mt-3 grid gap-2 md:grid-cols-2">
                      {row.courses.slice(0, 4).map((course) => {
                        const status = courseStatusLabel(course.status)
                        return (
                          <div key={course.courseId} className="rounded-lg border border-[#ece7db] bg-[#faf8f4] px-3 py-2 text-sm">
                            <p className="font-semibold text-[#374151]">{course.diseaseName || "未命名病程"}</p>
                            <p className="mt-1 text-xs text-[#6b7280]">病程：{course.courseId}</p>
                            <p className="text-xs text-[#6b7280]">开始：{course.startDate || "-"}</p>
                            <p className={`mt-1 text-xs font-semibold ${status.color}`}>{status.text}</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => enterTimeline(row)}
                    className="h-9 rounded-lg bg-[linear-gradient(135deg,#7c3aed_0%,#2563eb_100%)] px-4 text-sm text-white"
                  >
                    时间轴
                  </button>
                  <button
                    type="button"
                    onClick={() => enterDetail(row)}
                    className="h-9 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white"
                  >
                    查看档案
                  </button>
                </div>
              </div>
            </article>
          )
        })}

        {filteredRows.length === 0 ? (
          <article className="rounded-2xl border border-dashed border-[#d6c6a8] bg-white/80 px-6 py-12 text-center text-sm text-[#8b8b8b]">
            暂无可管理患者
          </article>
        ) : null}
      </section>
    </div>
  )
}

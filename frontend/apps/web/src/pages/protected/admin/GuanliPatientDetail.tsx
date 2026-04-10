import { useMemo, useState } from "react"
import { Link, useLocation, useParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { getAdminPatientDetailApi, listAdminRecordsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

const ADMIN_FLOW_STEPS = ["医生管理", "患者管理", "病案管理", "机构管理", "订阅套餐", "批量导入"] as const

function courseStatusText(status: string) {
  if (status === "ongoing") return "诊疗中"
  if (status === "healed") return "已治愈"
  if (status === "stopped") return "已停药"
  return "进行中"
}

function courseStatusClass(status: string) {
  if (status === "ongoing") return "bg-amber-500"
  if (status === "healed") return "bg-emerald-500"
  if (status === "stopped") return "bg-slate-500"
  return "bg-blue-500"
}

export default function GuanliPatientDetailPage() {
  const [authUserId] = useState(getAuthUserId())
  const { patientId = "" } = useParams()
  const location = useLocation()
  const isGuanliRoute = location.pathname.startsWith("/guanli/")
  const patientListPath = isGuanliRoute ? "/guanli/admin-patients" : "/admin/patients"
  const recordDetailBasePath = isGuanliRoute ? "/guanli/admin-record-detail" : "/admin/records"
  const nextPath = isGuanliRoute ? "/guanli/admin-records" : "/admin/records"

  const patientDetailQuery = useQuery({
    queryKey: ["admin-page", "patient-detail-page", authUserId, patientId],
    enabled: Boolean(patientId),
    queryFn: () => getAdminPatientDetailApi(patientId, { auth_user_id: authUserId }),
  })

  const recordsQuery = useQuery({
    queryKey: ["admin-page", "patient-records", authUserId, patientId],
    enabled: Boolean(patientId),
    queryFn: () => listAdminRecordsApi({ auth_user_id: authUserId }),
  })

  const patientRecords = useMemo(
    () => (recordsQuery.data ?? []).filter((r) => r.patient_id === patientId),
    [recordsQuery.data, patientId]
  )

  const totalConsultations = patientRecords.reduce((sum, item) => sum + item.consultation_count, 0)
  const totalPrescriptions = patientRecords.reduce((sum, item) => sum + item.prescription_count, 0)
  const activeCourses = patientRecords.filter((item) => item.status === "ongoing").length

  const detail = patientDetailQuery.data
  const genderText = detail?.gender === "female" ? "女" : detail?.gender === "male" ? "男" : "未填写"
  const workflowNotes = useMemo(
    () => [
      "主流程：患者列表筛选 -> 查看患者详情 -> 流转到病案管理。",
      `当前患者：${patientId || "未指定"}。`,
      `病程 ${patientRecords.length} 条，累计就诊 ${totalConsultations} 次。`,
    ],
    [patientId, patientRecords.length, totalConsultations]
  )

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="overflow-hidden rounded-3xl border border-[#e6dccf] bg-gradient-to-r from-[#fff7ed] via-[#fffbf5] to-[#f7efe7] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#a16207]">ADMIN PATIENT DETAIL WORKBENCH</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#7c2d12]">患者详情管理</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#9a3412]">流程第 2/6 步详情页：核验患者基础信息与病程结构，进入病案管理继续处理。</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">患者ID：{patientId || "-"}</span>
          <span className="rounded-full border border-[#f3e8d7] bg-white px-3 py-1 text-[#7c2d12]">病程数：{patientRecords.length}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {ADMIN_FLOW_STEPS.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${
                idx < 1
                  ? "border-[#15803d]/25 bg-[#ecfdf3] text-[#166534]"
                  : idx === 1
                    ? "border-[#8b1a1a]/25 bg-[#fff1ec] text-[#8b1a1a]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280]"
              }`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-[#f3e8d7] bg-white/90 p-4">
          <p className="text-sm font-semibold text-[#7c2d12]">主流程动作</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {workflowNotes.map((tip) => (
              <p key={tip} className="rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 py-2 text-xs text-[#7c2d12]">
                {tip}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#374151]" to={patientListPath}>
              上一步：患者列表
            </Link>
            <Link className="inline-flex h-10 items-center rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white" to={nextPath}>
              主流程下一步：病案管理
            </Link>
          </div>
        </div>
      </section>

      {detail ? (
        <>
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-3xl font-bold text-white">
                  {detail.display_name.slice(0, 1)}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-[#2a2a2a]">{detail.display_name}</h2>
                  <p className="mt-1 text-sm text-[#666]">{genderText} · {detail.real_name || "未登记实名"}</p>
                  <p className="mt-2 text-sm text-[#666]">手机号：{detail.phone || "未登记"}</p>
                  <p className="mt-1 text-sm text-[#666]">患者ID：{detail.patient_id}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">
              <div className="rounded-xl bg-[#f7f8fc] p-4 text-center">
                <p className="text-3xl font-black text-[#2563eb]">{patientRecords.length}</p>
                <p className="text-xs text-[#666]">病程总数</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] p-4 text-center">
                <p className="text-3xl font-black text-[#16a34a]">{activeCourses}</p>
                <p className="text-xs text-[#666]">诊疗中病程</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] p-4 text-center">
                <p className="text-3xl font-black text-[#8b1a1a]">{totalConsultations}</p>
                <p className="text-xs text-[#666]">累计就诊次数</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] p-4 text-center">
                <p className="text-3xl font-black text-[#7c3aed]">{totalPrescriptions}</p>
                <p className="text-xs text-[#666]">累计处方数量</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg backdrop-blur">
            <h3 className="text-xl font-bold text-[#2a2a2a]">管理端 · 患者病程明细</h3>
            <div className="mt-4 space-y-4">
              {patientRecords.map((course) => (
                <article key={course.course_id} className="rounded-xl border border-[#eadfc3] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-[#2a2a2a]">{course.disease_name || "未命名病程"}</p>
                      <p className="mt-1 text-sm text-[#666]">开始日期：{course.start_date || "-"}</p>
                      <p className="text-sm text-[#666]">医生ID：{course.doctor_id || "-"}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs text-white ${courseStatusClass(course.status)}`}>
                      {courseStatusText(course.status)}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                    <div className="rounded-lg bg-blue-50 p-3 text-center">
                      <p className="text-2xl font-black text-blue-600">{course.consultation_count}</p>
                      <p className="text-xs text-[#666]">就诊次数</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-3 text-center">
                      <p className="text-2xl font-black text-emerald-600">{course.prescription_count}</p>
                      <p className="text-xs text-[#666]">处方数量</p>
                    </div>
                    <div className="rounded-lg bg-amber-50 p-3 text-center">
                      <p className="text-2xl font-black text-amber-600">{Math.max(1, course.consultation_count + course.prescription_count)}</p>
                      <p className="text-xs text-[#666]">沟通次数</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link
                      to={`${recordDetailBasePath}/${course.course_id}`}
                      className="inline-flex h-9 items-center rounded-lg bg-gradient-to-r from-[#d4af37] to-[#b8860b] px-4 text-sm font-semibold text-white"
                    >
                      查看病案时间轴
                    </Link>
                  </div>
                </article>
              ))}
              {!patientRecords.length && <p className="text-sm text-[#888]">暂无病程数据</p>}
            </div>
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-[#ecdcb8] bg-white p-8 text-sm text-[#777] shadow">未找到该患者或暂无权限访问</section>
      )}
    </div>
  )
}


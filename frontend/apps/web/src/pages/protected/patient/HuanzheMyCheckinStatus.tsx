import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { listPatientAppointmentsApi, type AppointmentItem } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

function toDisplayTime(date: string, time: string) {
  return `${date} ${time}`
}

export default function HuanzheMyCheckinStatusPage() {
  const [authUserId] = useState(getAuthUserId())

  const appointmentsQuery = useQuery({
    queryKey: ["patient-page", "checkin-status", authUserId],
    queryFn: () => listPatientAppointmentsApi({ auth_user_id: authUserId }),
  })

  const waitingAppointments = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    return rows
      .filter((item) => item.status === "pending" || item.status === "confirmed")
      .sort((a, b) => `${a.appointment_date} ${a.appointment_time}`.localeCompare(`${b.appointment_date} ${b.appointment_time}`))
  }, [appointmentsQuery.data])

  const current = waitingAppointments[0]
  const waitingBefore = current ? Math.max(waitingAppointments.indexOf(current), 0) : 0

  const latestCompleted = useMemo(() => {
    const rows = appointmentsQuery.data ?? []
    return [...rows]
      .filter((item) => item.status === "completed")
      .sort((a, b) => `${b.appointment_date} ${b.appointment_time}`.localeCompare(`${a.appointment_date} ${a.appointment_time}`))[0]
  }, [appointmentsQuery.data])

  return (
    <div className="min-h-full bg-[linear-gradient(135deg,#667eea_0%,#764ba2_100%)] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="text-center text-white">
          <h2 className="text-3xl font-bold">签到状态（患者）</h2>
          <p className="mt-2 text-sm text-white/85">请在等候区等待叫号，系统将实时更新排队进度</p>
          <p className="mt-3 inline-flex rounded-full bg-white/20 px-4 py-1 text-xs">当前账号：{authUserId}</p>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_rgba(35,32,88,0.28)] md:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#eafaf0] text-[#2c9852] shadow-inner">
              <span className="text-5xl">✓</span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold text-[#2f2f2f]">签到成功</h3>
            <p className="mt-1 text-sm text-[#6d6d6d]">已记录您的队列信息，请留意叫号广播</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-[#c9dcff] bg-[linear-gradient(135deg,#eef5ff_0%,#f6faff_100%)] p-5">
              <p className="text-xs text-[#57709a]">当前排位</p>
              <p className="mt-2 text-4xl font-bold text-[#285fbd]">{current ? `第 1 位` : "暂无"}</p>
            </article>
            <article className="rounded-2xl border border-[#f0d6a9] bg-[linear-gradient(135deg,#fff6e8_0%,#fffaf1_100%)] p-5">
              <p className="text-xs text-[#8b6e35]">前方等待人数</p>
              <p className="mt-2 text-4xl font-bold text-[#d28b1f]">{waitingBefore}</p>
            </article>
            <article className="rounded-2xl border border-[#d4e8db] bg-[linear-gradient(135deg,#edf8f1_0%,#f4fbf7_100%)] p-5">
              <p className="text-xs text-[#56836a]">今日待接诊总数</p>
              <p className="mt-2 text-4xl font-bold text-[#2f9154]">{waitingAppointments.length}</p>
            </article>
          </div>

          <div className="mt-5 rounded-2xl border border-[#d9c8ff] bg-[linear-gradient(135deg,#f7f0ff_0%,#faf5ff_100%)] p-5">
            <p className="text-sm font-semibold text-[#5d3da1]">温馨提示</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#6e5a96]">
              <li>请保持手机畅通，避免错过系统提醒。</li>
              <li>轮到您时请携带既往检查资料进入诊室。</li>
              <li>如需调整时段，请返回预约管理重新安排。</li>
            </ul>
          </div>
        </section>

        <section className="rounded-3xl bg-white/95 p-6 shadow-[0_16px_40px_rgba(35,32,88,0.2)]">
          <h3 className="text-lg font-semibold text-[#2f2f2f]">最近记录</h3>
          <div className="mt-4 space-y-3">
            {(appointmentsQuery.data ?? []).slice(0, 6).map((item: AppointmentItem) => (
              <article key={item.appointment_id} className="rounded-xl border border-[#ece7f7] bg-white px-4 py-3">
                <p className="text-sm font-semibold text-[#37334f]">{item.appointment_id}</p>
                <p className="mt-1 text-xs text-[#6d6a81]">就诊时间：{toDisplayTime(item.appointment_date, item.appointment_time)}</p>
                <p className="text-xs text-[#6d6a81]">状态：{item.status}</p>
              </article>
            ))}
            {(appointmentsQuery.data ?? []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/70 bg-white/60 px-4 py-8 text-center text-sm text-[#645f80]">
                当前没有预约记录。
              </div>
            ) : null}
          </div>

          {latestCompleted ? (
            <div className="mt-5 rounded-xl border border-[#dbeadf] bg-[#f1faf4] p-4 text-sm text-[#2f6f46]">
              最近完成问诊：{toDisplayTime(latestCompleted.appointment_date, latestCompleted.appointment_time)}，可前往“问诊进度”查看后续处方状态。
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.assign("/huanzhe/my-consultation-status")}
              className="inline-flex h-10 items-center rounded-full bg-[#4f46e5] px-5 text-sm font-medium text-white hover:brightness-105"
            >
              查看问诊进度
            </button>
            <button
              type="button"
              onClick={() => window.location.assign("/huanzhe/my-appointments")}
              className="inline-flex h-10 items-center rounded-full border border-[#d7d2ee] px-5 text-sm font-medium text-[#5a5482] hover:bg-[#f5f3ff]"
            >
              返回预约管理
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

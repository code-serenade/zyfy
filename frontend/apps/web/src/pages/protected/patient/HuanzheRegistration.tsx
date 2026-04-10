import { useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createPatientAppointmentApi, listDoctorsApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const timeSlots = ["08:30", "09:30", "10:30", "14:30", "15:30", "16:30"]

export default function HuanzheRegistrationPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [doctorId, setDoctorId] = useState("")
  const [visitDate, setVisitDate] = useState("")
  const [visitTime, setVisitTime] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"wechat" | "alipay" | "">("")
  const [reason, setReason] = useState("复诊咨询")

  const qc = useQueryClient()

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "registration", "doctors", authUserId],
    queryFn: () => listDoctorsApi({ status: "active" }),
  })

  const selectedDoctor = useMemo(
    () => (doctorsQuery.data ?? []).find((doctor) => doctor.doctor_id === doctorId),
    [doctorId, doctorsQuery.data]
  )

  const upcomingDates = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const date = new Date()
      date.setDate(date.getDate() + index)
      return {
        value: date.toISOString().slice(0, 10),
        label: `${date.getMonth() + 1}/${date.getDate()}`,
      }
    })
  }, [])

  const registerMutation = useMutation({
    mutationFn: () => {
      if (!doctorId.trim()) throw new Error("请先选择医生")
      if (!visitDate) throw new Error("请先选择就诊日期")
      if (!visitTime) throw new Error("请先选择就诊时间")
      if (!paymentMethod) throw new Error("请先选择支付方式")
      return createPatientAppointmentApi({
        auth_user_id: authUserId,
        doctor_id: doctorId,
        mode: "offline",
        appointment_date: visitDate,
        appointment_time: visitTime,
        reason: `${reason}（${paymentMethod === "wechat" ? "微信" : "支付宝"}支付）`,
      })
    },
    onSuccess: () => {
      toast.success("挂号成功，已生成预约")
      qc.invalidateQueries({ queryKey: ["huanzhe", "my-appointments", "records", authUserId] })
      setStep(3)
    },
    onError: (error) => showGlobalError(error),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_100%)] p-4 md:p-6">
      <section className="rounded-2xl bg-white p-6 text-center shadow-xl">
        <p className="text-xs tracking-[0.2em] text-[#8f6f2f]">REGISTRATION</p>
        <h2 className="mt-2 text-3xl font-bold text-[#2a2a2a]">预约挂号</h2>
        <p className="mt-1 text-sm text-[#666]">患者独立挂号入口：医生选择、时间确认、支付确认。</p>
        <p className="mt-4 flex h-10 items-center justify-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">
          当前账号：{authUserId}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          {["选择医生", "确认支付", "挂号完成"].map((name, index) => (
            <span
              key={name}
              className={`rounded-full border px-3 py-1 ${
                step >= index + 1
                  ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]"
                  : "border-[#ddd] bg-white text-[#777]"
              }`}
            >
              {index + 1}. {name}
            </span>
          ))}
        </div>
      </section>

      {step === 1 ? (
        <section className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第一步：选择医生和就诊时间</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(doctorsQuery.data ?? []).map((doctor) => {
              const active = doctorId === doctor.doctor_id
              return (
                <button
                  key={doctor.doctor_id}
                  type="button"
                  onClick={() => setDoctorId(doctor.doctor_id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    active ? "border-[#8b1a1a] bg-[#fff3ed]" : "border-[#e4d9ce] bg-white hover:bg-[#fffaf7]"
                  }`}
                >
                  <p className="text-base font-semibold text-[#2f241d]">{doctor.display_name}</p>
                  <p className="mt-1 text-xs text-[#7b6a5f]">{doctor.title || "医师"}</p>
                  <p className="text-xs text-[#7b6a5f]">{doctor.specialty || "中医全科"}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-[#5b4a3f]">就诊日期</p>
              <div className="flex flex-wrap gap-2">
                {upcomingDates.map((date) => (
                  <button
                    key={date.value}
                    type="button"
                    onClick={() => setVisitDate(date.value)}
                    className={`rounded-md border px-3 py-1 text-xs ${
                      visitDate === date.value
                        ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]"
                        : "border-[#ddd] bg-white text-[#666]"
                    }`}
                  >
                    {date.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#5b4a3f]">就诊时间</p>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setVisitTime(slot)}
                    className={`rounded-md border px-3 py-1 text-xs ${
                      visitTime === slot
                        ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]"
                        : "border-[#ddd] bg-white text-[#666]"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <input
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="mt-4 h-10 w-full rounded-lg border border-[#ddd] px-3 text-sm"
            placeholder="就诊说明"
          />

          <button
            type="button"
            disabled={!doctorId || !visitDate || !visitTime}
            onClick={() => setStep(2)}
            className="mt-6 h-11 rounded-lg bg-[#8b1a1a] px-6 text-sm font-semibold text-white disabled:opacity-60"
          >
            下一步：确认支付
          </button>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第二步：确认支付并提交挂号</h3>
          <div className="mt-4 rounded-xl border border-[#ead9cb] bg-[#fff9f3] p-4 text-sm text-[#5f5147]">
            <p>医生：{selectedDoctor?.display_name || "未选择"}</p>
            <p>时间：{visitDate} {visitTime}</p>
            <p>说明：{reason || "未填写"}</p>
            <p className="mt-2 text-base font-semibold text-[#8b1a1a]">挂号费：¥100</p>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("wechat")}
              className={`rounded-xl border p-4 text-left ${
                paymentMethod === "wechat" ? "border-green-500 bg-green-50" : "border-[#ddd] bg-white"
              }`}
            >
              <p className="font-semibold text-[#2a2a2a]">微信支付</p>
              <p className="text-xs text-[#666]">推荐使用微信完成支付</p>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("alipay")}
              className={`rounded-xl border p-4 text-left ${
                paymentMethod === "alipay" ? "border-blue-500 bg-blue-50" : "border-[#ddd] bg-white"
              }`}
            >
              <p className="font-semibold text-[#2a2a2a]">支付宝</p>
              <p className="text-xs text-[#666]">使用支付宝完成支付</p>
            </button>
          </div>

          <div className="mt-6 flex gap-2">
            <button type="button" onClick={() => setStep(1)} className="h-10 rounded-lg bg-[#999] px-4 text-sm text-white">
              返回上一步
            </button>
            <button
              type="button"
              disabled={!paymentMethod || registerMutation.isPending}
              onClick={() => registerMutation.mutate()}
              className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60"
            >
              {registerMutation.isPending ? "提交中..." : "确认挂号"}
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="rounded-2xl bg-white p-6 text-center shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第三步：挂号完成</h3>
          <p className="mt-3 text-sm text-[#666]">挂号已提交成功，可以直接进入预约管理或医患沟通。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/huanzhe/my-appointments")}
              className="h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm text-white"
            >
              去我的预约
            </button>
            <button
              type="button"
              onClick={() => navigate("/huanzhe/patient-chat")}
              className="h-10 rounded-lg bg-[#2563eb] px-5 text-sm text-white"
            >
              去医患沟通
            </button>
          </div>
        </section>
      ) : null}
    </div>
  )
}

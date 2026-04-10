import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { listDoctorsApi } from "@/api"
import { getAuthUserId } from "@/utils/authUser"

export default function HuanzheRegistrationPaymentPage() {
  const [authUserId] = useState(getAuthUserId())
  const [doctorId, setDoctorId] = useState("")
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [paymentMethod, setPaymentMethod] = useState<"wechat" | "alipay" | "">("")
  const [visitDate, setVisitDate] = useState("")
  const [visitSlot, setVisitSlot] = useState<"morning" | "afternoon" | "">("")

  const doctorsQuery = useQuery({
    queryKey: ["huanzhe", "registration", "doctors", authUserId],
    queryFn: () => listDoctorsApi({ status: "active" }),
  })

  const doctors = doctorsQuery.data ?? []
  const selectedDoctor = doctors.find((d) => d.doctor_id === doctorId)

  const upcomingDates = useMemo(() => {
    return Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date()
      d.setDate(d.getDate() + idx)
      const text = `${d.getMonth() + 1}/${d.getDate()}`
      const value = d.toISOString().slice(0, 10)
      return { text, value }
    })
  }, [])

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_100%)] p-4 md:p-6">
      <section className="rounded-2xl bg-white p-6 text-center shadow-xl">
        <h2 className="text-3xl font-bold text-[#2a2a2a]">挂号付费</h2>
        <p className="mt-1 text-sm text-[#666]">中原火神门线上诊疗服务</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          {["选择医生", "挂号付费", "问诊申请", "医患沟通", "处方确认"].map((name, idx) => (
            <span key={name} className={`rounded-full border px-3 py-1 ${idx < 2 || (idx === 1 && step >= 2) ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#777]"}`}>
              {idx + 1}. {name}
            </span>
          ))}
        </div>
      </section>

      {step === 1 && (
        <section className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第一步：选择医生与时间</h3>
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="mt-4 h-11 w-full rounded-lg border border-[#ddd] px-3 text-sm">
            <option value="">请选择医生</option>
            {doctors.map((d) => (
              <option key={d.doctor_id} value={d.doctor_id}>{d.display_name} / {d.title || "医师"}</option>
            ))}
          </select>

          {selectedDoctor ? (
            <div className="mt-4 rounded-xl border border-[#edd9b3] bg-[#fff8e8] p-4">
              <p className="text-lg font-bold text-[#2a2a2a]">{selectedDoctor.display_name}</p>
              <p className="text-sm text-[#666]">{selectedDoctor.title || "职称未设置"}</p>
              <p className="text-sm text-[#666]">{selectedDoctor.specialty || "擅长信息待补充"}</p>
              <p className="mt-3 text-4xl font-black text-[#8b1a1a]">¥100</p>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-[#777]">就诊日期</p>
                  <div className="flex flex-wrap gap-2">
                    {upcomingDates.map((d) => (
                      <button key={d.value} type="button" onClick={() => setVisitDate(d.value)} className={`rounded-md border px-3 py-1 text-xs ${visitDate === d.value ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#666]"}`}>
                        {d.text}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-xs text-[#777]">就诊时段</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setVisitSlot("morning")} className={`h-9 flex-1 rounded-md border text-xs ${visitSlot === "morning" ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#666]"}`}>上午</button>
                    <button type="button" onClick={() => setVisitSlot("afternoon")} className={`h-9 flex-1 rounded-md border text-xs ${visitSlot === "afternoon" ? "border-[#8b1a1a] bg-[#fff0ea] text-[#8b1a1a]" : "border-[#ddd] bg-white text-[#666]"}`}>下午</button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <button type="button" disabled={!doctorId || !visitDate || !visitSlot} onClick={() => setStep(2)} className="mt-6 h-11 rounded-lg bg-[#8b1a1a] px-6 text-sm font-semibold text-white disabled:opacity-60">
            主流程下一步：选择支付方式
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl bg-white p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第二步：支付方式</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <button type="button" onClick={() => setPaymentMethod("wechat")} className={`rounded-xl border p-5 text-left transition ${paymentMethod === "wechat" ? "border-green-500 bg-green-50" : "border-[#ddd] bg-white"}`}>
              <p className="text-lg font-semibold text-[#2a2a2a]">微信支付</p>
              <p className="text-sm text-[#666]">安全快捷</p>
            </button>
            <button type="button" onClick={() => setPaymentMethod("alipay")} className={`rounded-xl border p-5 text-left transition ${paymentMethod === "alipay" ? "border-blue-500 bg-blue-50" : "border-[#ddd] bg-white"}`}>
              <p className="text-lg font-semibold text-[#2a2a2a]">支付宝</p>
              <p className="text-sm text-[#666]">便捷支付</p>
            </button>
          </div>
          <div className="mt-6 rounded-xl border border-[#f3e8d7] bg-[#fff9f3] p-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#9a7b65]">主流程动作</p>
            <p className="mt-1 text-xs text-[#7c4a2f]">建议顺序：先选支付方式，再进入扫码支付。</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => setStep(1)} className="h-10 rounded-lg bg-[#999] px-4 text-sm text-white">上一步：医生与时段</button>
              <button type="button" disabled={!paymentMethod} onClick={() => setStep(3)} className="ml-auto h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm font-semibold text-white disabled:opacity-60">主流程下一步：去支付</button>
            </div>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="rounded-2xl bg-white p-6 text-center shadow-lg">
          <h3 className="text-xl font-semibold text-[#2a2a2a]">第三步：扫码支付</h3>
          <div className="mx-auto mt-5 flex h-64 w-64 items-center justify-center rounded-xl border-2 border-dashed border-[#ccc] bg-[#fafafa]">
            <div>
              <p className="text-5xl">▣</p>
              <p className="mt-2 text-sm text-[#666]">模拟支付二维码</p>
            </div>
          </div>
          <p className="mt-4 text-4xl font-black text-[#8b1a1a]">¥100</p>
          <p className="mt-2 text-sm text-[#666]">请使用{paymentMethod === "wechat" ? "微信" : "支付宝"}扫码支付</p>
          <p className="mt-1 text-xs text-[#999]">就诊时间：{visitDate} {visitSlot === "morning" ? "上午" : "下午"}</p>
          <button type="button" onClick={() => { setStep(1); setPaymentMethod("") }} className="mt-6 h-10 rounded-lg bg-[#16a34a] px-5 text-sm text-white">主流程下一步：模拟支付成功</button>
        </section>
      )}
    </div>
  )
}

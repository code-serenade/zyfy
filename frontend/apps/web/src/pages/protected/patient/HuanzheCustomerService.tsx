import { useMemo, useState } from "react"

type Message = { role: "user" | "assistant"; content: string; time: string }

const QUICK = {
  "病理知识": ["什么是扶阳派中医", "服药期间注意什么", "阳虚体质如何调理"],
  "平台使用": ["如何预约挂号", "如何查看处方", "如何设置用药提醒"],
  "情绪疏导": ["我有些焦虑", "最近压力大", "怎么保持积极心态"],
} as const

function nowTime() {
  return new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
}

function answerByType(type: keyof typeof QUICK, q: string) {
  if (type === "病理知识") return `已收到你的问题：${q}。建议结合医生问诊结果，从作息、饮食和服药节律三个维度持续调理。`
  if (type === "平台使用") return `已收到你的问题：${q}。可在“我的预约 / 处方记录 / 用药提醒”三个入口完成对应操作。`
  return `已收到你的问题：${q}。你的感受很重要，先慢下来，保证休息，我们也建议和医生保持规律沟通。`
}

export default function HuanzheCustomerServicePage() {
  const [serviceType, setServiceType] = useState<keyof typeof QUICK>("病理知识")
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "你好，我是在线客服，请先选择咨询类型，然后告诉我你的问题。", time: nowTime() },
  ])
  const [input, setInput] = useState("")

  const quickButtons = useMemo(() => QUICK[serviceType], [serviceType])

  const send = (text: string) => {
    const value = text.trim()
    if (!value) return
    setMessages((prev) => [...prev, { role: "user", content: value, time: nowTime() }])
    setInput("")
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: answerByType(serviceType, value), time: nowTime() },
      ])
    }, 200)
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-[#1e5e8b]">在线客服</h2>
        <p className="mt-1 text-sm text-[#666]">我们随时为您服务</p>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-[#2a2a2a]">请选择咨询类型</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {(Object.keys(QUICK) as Array<keyof typeof QUICK>).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setServiceType(type)}
              className={`rounded-xl border p-4 text-left ${serviceType === type ? "border-[#d4af37] bg-[#fff6de]" : "border-[#ddd] bg-white"}`}
            >
              <p className="font-semibold text-[#2a2a2a]">{type}</p>
              <p className="mt-1 text-xs text-[#777]">点击后可使用快捷咨询</p>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 shadow-lg">
        <div className="border-b border-[#eee] p-4 text-sm text-[#555]">当前类型：{serviceType}</div>
        <div className="h-80 space-y-3 overflow-auto bg-[#f8f8f8] p-4">
          {messages.map((m, i) => (
            <div key={`${m.time}-${i}`} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-xl px-4 py-2 text-sm ${m.role === "user" ? "bg-[#d4af37] text-white" : "bg-white text-[#333]"}`}>
                <p>{m.content}</p>
                <p className={`mt-1 text-xs ${m.role === "user" ? "text-[#fff2cc]" : "text-[#999]"}`}>{m.time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-[#eee] p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {quickButtons.map((q) => (
              <button key={q} type="button" onClick={() => send(q)} className="rounded-lg border border-[#ddd] bg-white px-3 py-1 text-xs text-[#555]">
                {q}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={2}
              placeholder="请输入您的问题..."
              className="flex-1 rounded-lg border border-[#ddd] p-2 text-sm"
            />
            <button type="button" onClick={() => send(input)} className="h-10 rounded-lg bg-[#1e5e8b] px-4 text-sm text-white">
              发送
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

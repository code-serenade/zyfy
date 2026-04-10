import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"

const STAGES = [
  { id: "video", label: "视频问诊中" },
  { id: "tongue", label: "准备进入舌诊" },
] as const

function fmt(second: number) {
  const m = String(Math.floor(second / 60)).padStart(2, "0")
  const s = String(second % 60).padStart(2, "0")
  return `${m}:${s}`
}

export default function HuanzheVideoConsultationPage() {
  const navigate = useNavigate()
  const [seconds, setSeconds] = useState(0)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [connected, setConnected] = useState(false)
  const [stage, setStage] = useState<(typeof STAGES)[number]["id"]>("video")

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    const connectTimer = setTimeout(() => setConnected(true), 1200)
    return () => {
      clearInterval(timer)
      clearTimeout(connectTimer)
    }
  }, [])

  const stageLabel = useMemo(() => STAGES.find((s) => s.id === stage)?.label || "视频问诊中", [stage])

  const endCall = () => {
    setStage("tongue")
    navigate("/huanzhe/tongue-upload")
  }

  return (
    <div className="relative h-[calc(100vh-88px)] overflow-hidden bg-black">
      <section className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#1a1a2e_0%,#16213e_100%)] text-white">
        <div className="text-center">
          <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] text-7xl shadow-2xl">👨‍⚕️</div>
          <h2 className="mt-4 text-3xl font-bold">医生视频窗口</h2>
          <p className={`mt-2 text-sm ${connected ? "text-emerald-300" : "text-[#ccc]"}`}>{connected ? "连接成功，请按医生引导完成问诊" : "视频连接中..."}</p>
        </div>
      </section>

      <aside className="absolute right-5 top-5 flex h-36 w-52 items-center justify-center rounded-xl border-2 border-[#d4af37] bg-[linear-gradient(135deg,#0f3460_0%,#16213e_100%)] text-5xl text-[#d4af37] shadow-2xl">
        🙂
      </aside>

      <div className="absolute left-5 top-5 rounded-full bg-black/70 px-5 py-3 text-sm text-white backdrop-blur">
        <span className="mr-3">{stageLabel}</span>
        <span>{fmt(seconds)}</span>
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-4">
        <button type="button" onClick={() => setMicOn((v) => !v)} className={`flex h-14 w-14 items-center justify-center rounded-full text-xl text-white shadow-lg ${micOn ? "bg-slate-700" : "bg-red-600"}`} title={micOn ? "关闭麦克风" : "开启麦克风"}>
          {micOn ? "🎤" : "🔇"}
        </button>
        <button type="button" onClick={() => setCameraOn((v) => !v)} className={`flex h-14 w-14 items-center justify-center rounded-full text-xl text-white shadow-lg ${cameraOn ? "bg-slate-700" : "bg-red-600"}`} title={cameraOn ? "关闭摄像头" : "开启摄像头"}>
          {cameraOn ? "📷" : "🚫"}
        </button>
        <button type="button" onClick={endCall} className="flex h-14 w-14 items-center justify-center rounded-full bg-red-700 text-xl text-white shadow-lg" title="结束通话并进入舌诊">
          📞
        </button>
        <button type="button" onClick={() => navigate("/huanzhe/tongue-upload")} className="flex h-14 w-14 items-center justify-center rounded-full bg-[#d4af37] text-xl text-white shadow-lg" title="下一步：舌诊">
          ➜
        </button>
      </div>
    </div>
  )
}

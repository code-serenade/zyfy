import { useMemo, useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { listWellPointsApi, submitWellPointsApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const MERIDIAN_OPTIONS = ["LUNG", "HEART", "LIVER", "SPLEEN", "KIDNEY", "STOMACH"]

export default function HuanzheWellPointsSelfTestPage() {
  const [authUserId] = useState(getAuthUserId())
  const [consultationId, setConsultationId] = useState("")
  const [meridianCode, setMeridianCode] = useState("LUNG")
  const [pointName, setPointName] = useState("太渊")
  const [side, setSide] = useState("left")
  const [score, setScore] = useState("75")

  const listQuery = useQuery({
    queryKey: ["patient-page", "well-points", authUserId, consultationId],
    enabled: consultationId.trim().length > 0,
    queryFn: () => listWellPointsApi(consultationId, { auth_user_id: authUserId }),
  })

  const stats = useMemo(() => {
    const rows = listQuery.data ?? []
    const avg = rows.length === 0 ? 0 : Math.round(rows.reduce((sum, x) => sum + x.score, 0) / rows.length)
    return { count: rows.length, avg }
  }, [listQuery.data])

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!consultationId.trim()) {
        throw new Error("请先填写 consultation_id")
      }
      return submitWellPointsApi(consultationId, {
        auth_user_id: authUserId,
        measurements: [
          {
            meridian_code: meridianCode,
            point_name: pointName,
            side: side || undefined,
            score: Number(score),
          },
        ],
      })
    },
    onSuccess: () => {
      toast.success("井穴自测（患者）提交成功")
      listQuery.refetch()
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">井穴自测</h2>
        <p className="mt-1 text-sm text-[#666]">提交井穴测量并查看问诊下的历史记录。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">测量次数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{stats.count}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">平均评分</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{stats.avg}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">当前问诊</p><p className="mt-1 text-sm font-semibold text-[#1f2937] break-all">{consultationId || "未输入"}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">提交测量</h3>
          <div className="mt-3 grid gap-3">
            <input value={consultationId} onChange={(e) => setConsultationId(e.target.value)} placeholder="诊疗记录ID" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <select value={meridianCode} onChange={(e) => setMeridianCode(e.target.value)} className="h-10 rounded-md border border-[#ddd] px-3 text-sm">
              {MERIDIAN_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input value={pointName} onChange={(e) => setPointName(e.target.value)} placeholder="穴位名称" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={side} onChange={(e) => setSide(e.target.value)} placeholder="左右侧（left/right）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={score} onChange={(e) => setScore(e.target.value)} placeholder="测量分值" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <button type="button" onClick={() => submitMutation.mutate()} disabled={!consultationId.trim()} className="h-10 rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">提交自测</button>
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">历史记录</h3>
          <div className="mt-4 space-y-3 text-sm text-[#666]">
            {(listQuery.data ?? []).map((item) => (
              <article key={item.measurement_id} className="rounded-xl border border-[#ece6da] bg-white p-4">
                <p className="font-semibold text-[#2f241d]">{item.meridian_code} · {item.point_name}</p>
                <p className="text-xs">侧别：{item.side || "-"} · 分数：{item.score}</p>
              </article>
            ))}
            {consultationId.trim() === "" ? <p className="text-[#888]">请输入 consultation_id 后查询</p> : null}
            {consultationId.trim() !== "" && listQuery.data?.length === 0 ? <p className="text-[#888]">暂无自测记录</p> : null}
          </div>
        </article>
      </section>
    </div>
  )
}

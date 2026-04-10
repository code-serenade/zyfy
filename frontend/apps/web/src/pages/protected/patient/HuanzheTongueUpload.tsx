import { useMemo, useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { listTongueImagesApi, uploadTongueImageApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const SHOT_PARTS = [
  { value: "tongue_body", label: "舌体" },
  { value: "tongue_coating", label: "舌苔" },
  { value: "tongue_tip", label: "舌尖" },
  { value: "tongue_root", label: "舌根" },
]

export default function HuanzheTongueUploadPage() {
  const [authUserId] = useState(getAuthUserId())
  const [consultationId, setConsultationId] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [shotPart, setShotPart] = useState("tongue_body")

  const imagesQuery = useQuery({
    queryKey: ["patient-page", "tongue-images", authUserId, consultationId],
    enabled: consultationId.trim().length > 0,
    queryFn: () => listTongueImagesApi(consultationId, { auth_user_id: authUserId }),
  })

  const summary = useMemo(() => {
    const rows = imagesQuery.data ?? []
    return {
      total: rows.length,
      body: rows.filter((i) => i.shot_part === "tongue_body").length,
      coating: rows.filter((i) => i.shot_part === "tongue_coating").length,
    }
  }, [imagesQuery.data])

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!consultationId.trim() || !imageUrl.trim()) {
        throw new Error("请先填写 consultation_id 和 image_url")
      }
      return uploadTongueImageApi(consultationId, {
        auth_user_id: authUserId,
        image_url: imageUrl,
        shot_part: shotPart || undefined,
      })
    },
    onSuccess: () => {
      toast.success("舌象上传（患者）成功")
      setImageUrl("")
      imagesQuery.refetch()
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">舌象上传</h2>
        <p className="mt-1 text-sm text-[#666]">按问诊记录上传舌象图片，支持分部位归档与回看。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">上传总数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.total}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">舌体图</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.body}</p></article>
        <article className="rounded-xl border border-[#eadfcd] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">舌苔图</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{summary.coating}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">上传舌象</h3>
          <div className="mt-3 grid gap-3">
            <input value={consultationId} onChange={(e) => setConsultationId(e.target.value)} placeholder="诊疗记录ID" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="图像地址（URL）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
            <select value={shotPart} onChange={(e) => setShotPart(e.target.value)} className="h-10 rounded-md border border-[#ddd] px-3 text-sm">
              {SHOT_PARTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <button type="button" onClick={() => uploadMutation.mutate()} disabled={!consultationId.trim() || !imageUrl.trim()} className="h-10 rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60">上传舌象</button>
          </div>
          <div className="mt-4 rounded-lg bg-[#fffbf3] p-3 text-xs text-[#7a6b52]">
            建议在自然光下拍摄，保持舌面居中并避免模糊；一次问诊可上传多个部位。
          </div>
        </article>

        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">上传记录</h3>
          <div className="mt-4 space-y-3 text-sm">
            {(imagesQuery.data ?? []).map((item) => (
              <article key={item.image_id} className="rounded-xl border border-[#ece6da] bg-white p-4">
                <p className="font-semibold text-[#2f241d]">{item.image_id}</p>
                <p className="text-xs text-[#666]">部位：{item.shot_part || "-"}</p>
                <p className="mt-1 break-all text-xs text-[#666]">{item.image_url}</p>
              </article>
            ))}
            {consultationId.trim() === "" ? <p className="text-[#888]">请输入 consultation_id 后查询</p> : null}
            {consultationId.trim() !== "" && imagesQuery.data?.length === 0 ? <p className="text-[#888]">暂无上传记录</p> : null}
          </div>
        </article>
      </section>
    </div>
  )
}

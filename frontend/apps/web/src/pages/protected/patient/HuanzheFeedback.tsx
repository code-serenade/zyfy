import { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { createFeedbackApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { getPatientWorkflowContext } from "@/utils/patientWorkflow"
import { toast } from "@workspace/ui-components/stable/toast"

const TYPES = ["功能建议", "界面优化", "流程改进", "内容修改", "Bug反馈", "其他"]

const SCORE_LABELS: Record<number, string> = {
  1: "很不满意",
  2: "不太满意",
  3: "一般",
  4: "满意",
  5: "非常满意",
}

export default function HuanzheFeedbackPage() {
  const [authUserId] = useState(getAuthUserId())
  const [feedbackType, setFeedbackType] = useState(TYPES[0])
  const [content, setContent] = useState("")
  const [contact, setContact] = useState("")
  const [rating, setRating] = useState(0)

  const workflowSummary = useMemo(() => getPatientWorkflowContext(), [])

  const mutation = useMutation({
    mutationFn: () =>
      createFeedbackApi({
        auth_user_id: authUserId,
        source_module: `huanzhe-${feedbackType}`,
        content,
        contact: contact || undefined,
      }),
    onSuccess: () => {
      toast.success("反馈已提交，感谢你的建议")
      setContent("")
      setContact("")
      setRating(0)
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">PATIENT FEEDBACK</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">意见反馈</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">步骤 5/5：提交你的就医体验反馈，帮助我们持续优化流程。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.4fr]">
        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">本次反馈关联</h3>
          <div className="mt-3 space-y-2 text-sm text-[#6b5a4f]">
            <p>预约ID：{workflowSummary.appointmentId || "-"}</p>
            <p>病程会话ID：{workflowSummary.conversationId || "-"}</p>
            <p>处方ID：{workflowSummary.prescriptionId || "-"}</p>
            <p>配送订单ID：{workflowSummary.deliveryOrderId || "-"}</p>
          </div>

          <div className="mt-4 rounded-lg bg-[#fff8f3] p-3 text-sm text-[#6b5a4f]">
            建议尽量描述具体页面、具体按钮与期望行为，便于快速修复。
          </div>
        </article>

        <article className="rounded-xl border border-[#f0e3d5] bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[#2f241d]">提交你的建议</h3>

          <div className="mt-4 grid gap-2 md:grid-cols-3">
            {TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFeedbackType(type)}
                className={`rounded-lg border px-3 py-2 text-sm transition ${
                  feedbackType === type
                    ? "border-[#8b1a1a] bg-[#fff5ee] text-[#8b1a1a]"
                    : "border-[#eaded3] bg-white text-[#5f5147] hover:bg-[#fffaf7]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={7}
            placeholder="请详细描述你的建议或问题（例如：在哪个页面、点击哪个按钮后出现了什么问题）"
            className="mt-4 w-full rounded-lg border border-[#e7d8c8] p-3 text-sm outline-none focus:border-[#d58f67]"
          />

          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="联系方式（选填）"
            className="mt-3 h-10 w-full rounded-lg border border-[#e7d8c8] px-3 text-sm"
          />

          <div className="mt-4 flex items-center gap-2">
            <span className="text-sm text-[#6b5a4f]">满意度：</span>
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setRating(v)}
                className={`text-2xl ${rating >= v ? "text-[#d4af37]" : "text-[#ccc]"}`}
              >
                ★
              </button>
            ))}
            <span className="ml-2 text-sm text-[#8d7c70]">{rating ? SCORE_LABELS[rating] : "未评分"}</span>
          </div>

          <button
            type="button"
            disabled={!content.trim() || mutation.isPending}
            onClick={() => mutation.mutate()}
            className="mt-5 h-11 rounded-lg bg-[#8b1a1a] px-6 text-sm font-semibold text-white disabled:opacity-60"
          >
            提交反馈
          </button>
        </article>
      </section>
    </div>
  )
}

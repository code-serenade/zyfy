import { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { createFeedbackApi } from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const TYPES = ["功能建议", "界面优化", "流程改进", "内容修改", "Bug反馈", "其他"]

const FAQ_LIST = [
  {
    q: "如何预约线上问诊？",
    a: "在患者端首页进入线上问诊，选择医生和时段后提交预约，医生确认后即可开始视频问诊。",
  },
  {
    q: "药品配送通常需要多久？",
    a: "药房/药店订单会进入煎制或配药流程，常见时效为 1-2 个工作日出库，省内 2-3 天送达。",
  },
  {
    q: "如何查看历史处方？",
    a: "可在患者端我的处方或患者时间轴中查看历史处方、配送状态和用药计划。",
  },
]

function ratingLabel(value: number) {
  if (value <= 1) return "不满意"
  if (value === 2) return "一般"
  if (value === 3) return "还可以"
  if (value === 4) return "满意"
  if (value >= 5) return "非常满意"
  return "未评分"
}

export default function YishengFeedbackPage() {
  const [authUserId] = useState(getAuthUserId())
  const [feedbackType, setFeedbackType] = useState(TYPES[0])
  const [content, setContent] = useState("")
  const [contact, setContact] = useState("")
  const [rating, setRating] = useState(0)
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(0)
  const [uploads, setUploads] = useState<string[]>([])

  const contentLen = useMemo(() => content.trim().length, [content])

  const mutation = useMutation({
    mutationFn: () =>
      createFeedbackApi({
        auth_user_id: authUserId,
        source_module: `yisheng-${feedbackType}-${rating || 0}star`,
        content,
        contact: contact || undefined,
      }),
    onSuccess: () => {
      toast.success("反馈已提交，感谢你的建议")
      setContent("")
      setContact("")
      setRating(0)
      setUploads([])
    },
    onError: (e) => showGlobalError(e),
  })

  const handleUploadChange = (files: FileList | null) => {
    if (!files) return
    const next = Array.from(files)
      .slice(0, 5)
      .map((f) => URL.createObjectURL(f))
    setUploads(next)
  }

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1e5e8b]">意见反馈</h2>
            <p className="mt-1 text-sm text-[#666]">您的建议是我们改进产品和诊疗体验的重要依据。</p>
          </div>
          <div className="rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] px-4 py-2 text-sm font-semibold text-white">反馈中心</div>
        </div>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] border-l-4 border-l-[#d4af37] bg-white/95 p-6 shadow-lg">
        <div className="flex items-start gap-4">
          <div className="mt-1 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-yellow-600 text-white">❤</div>
          <div>
            <h3 className="text-lg font-bold text-[#2a2a2a]">感谢你的反馈</h3>
            <p className="mt-1 text-sm leading-6 text-[#555]">
              我们会认真处理每一条建议，优先修复影响流程和诊疗效率的问题。若填写联系方式，产品团队会在需要时和你进一步确认细节。
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-xl font-semibold text-[#2a2a2a]">提交您的建议</h3>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFeedbackType(type)}
              className={`rounded-lg border px-3 py-2 text-sm ${feedbackType === type ? "border-[#d4af37] bg-[#fff5d9] text-[#1e5e8b]" : "border-[#ddd] bg-white text-[#555]"}`}
            >
              {type}
            </button>
          ))}
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={7}
          placeholder="请详细描述建议或遇到的问题，例如操作路径、预期行为、实际结果。"
          className="mt-4 w-full rounded-lg border border-[#ddd] p-3 text-sm outline-none focus:border-[#d4af37]"
        />
        <p className="mt-1 text-xs text-[#888]">已输入 {contentLen} 字，建议 20-300 字便于定位问题。</p>

        <div className="mt-4">
          <label className="block text-sm font-medium text-[#555]">上传截图（选填，最多 5 张）</label>
          <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#d7cab0] bg-[#fffbf2] px-4 py-6 text-center text-sm text-[#666] hover:border-[#d4af37]">
            <span className="text-3xl">☁</span>
            <span className="mt-1">点击选择截图文件</span>
            <span className="text-xs text-[#999]">支持 JPG/PNG/GIF</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUploadChange(e.target.files)} />
          </label>
          {uploads.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
              {uploads.map((url) => (
                <img key={url} src={url} alt="feedback-upload" className="h-24 w-full rounded-lg border border-[#ddd] object-cover" />
              ))}
            </div>
          ) : null}
        </div>

        <input
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="联系方式（选填，手机号或微信号）"
          className="mt-4 h-10 w-full rounded-lg border border-[#ddd] px-3 text-sm"
        />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-[#666]">整体满意度：</span>
          {[1, 2, 3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setRating(v)}
              className={`text-2xl leading-none ${rating >= v ? "text-[#d4af37]" : "text-[#ccc]"}`}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-sm text-[#666]">{ratingLabel(rating)}</span>
        </div>

        <button
          type="button"
          disabled={!content.trim() || mutation.isPending}
          onClick={() => mutation.mutate()}
          className="mt-5 h-11 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#b8860b] px-6 text-sm font-semibold text-white disabled:opacity-60"
        >
          提交反馈
        </button>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-xl font-semibold text-[#2a2a2a]">常见问题</h3>
        <div className="mt-4 space-y-3">
          {FAQ_LIST.map((faq, index) => {
            const opened = faqOpenIndex == index
            return (
              <article key={faq.q} className="rounded-xl border border-[#ece7db] bg-[#faf8f4] p-4">
                <button type="button" onClick={() => setFaqOpenIndex(opened ? null : index)} className="flex w-full items-center justify-between gap-4 text-left">
                  <span className="font-medium text-[#2f241d]">{faq.q}</span>
                  <span className="text-sm text-[#666]">{opened ? "收起" : "展开"}</span>
                </button>
                {opened ? <p className="mt-3 text-sm leading-6 text-[#555]">{faq.a}</p> : null}
              </article>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-lg">
        <h3 className="text-xl font-semibold text-[#2a2a2a]">联系我们</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <article className="rounded-lg bg-blue-50 p-4 text-center"><p className="text-sm font-semibold text-[#1d4ed8]">客服电话</p><p className="mt-1 text-sm text-[#555]">400-8888-8888</p></article>
          <article className="rounded-lg bg-green-50 p-4 text-center"><p className="text-sm font-semibold text-[#15803d]">微信公众号</p><p className="mt-1 text-sm text-[#555]">中原火神门</p></article>
          <article className="rounded-lg bg-amber-50 p-4 text-center"><p className="text-sm font-semibold text-[#b45309]">联系邮箱</p><p className="mt-1 text-sm text-[#555]">service@zyfy.com</p></article>
        </div>
      </section>
    </div>
  )
}

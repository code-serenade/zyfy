import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createFeedbackApi,
  listSiteMessagesApi,
  markSiteMessageReadApi,
  type UserMessageItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const FEEDBACK_TYPES = ["patient", "doctor", "admin", "learning", "engagement"]

export default function EngagementMessagesFeedbackPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedMessageId, setSelectedMessageId] = useState("")
  const [sourceModule, setSourceModule] = useState("patient")
  const [contact, setContact] = useState("")
  const [content, setContent] = useState("")
  const qc = useQueryClient()

  const messagesQuery = useQuery({
    queryKey: ["engagement-page", "messages", authUserId],
    queryFn: () => listSiteMessagesApi({ auth_user_id: authUserId }),
  })

  const selectedMessage = useMemo(
    () => (messagesQuery.data ?? []).find((m) => m.message_id === selectedMessageId),
    [messagesQuery.data, selectedMessageId],
  )

  const unreadCount = useMemo(
    () => (messagesQuery.data ?? []).filter((m) => !m.is_read).length,
    [messagesQuery.data],
  )

  const markReadMutation = useMutation({
    mutationFn: () => {
      if (!selectedMessageId.trim()) throw new Error("请先选择消息")
      return markSiteMessageReadApi(selectedMessageId, { auth_user_id: authUserId })
    },
    onSuccess: () => {
      toast.success("消息已标记为已读")
      qc.invalidateQueries({ queryKey: ["engagement-page", "messages", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const feedbackMutation = useMutation({
    mutationFn: () =>
      createFeedbackApi({
        auth_user_id: authUserId,
        source_module: sourceModule,
        content,
        contact: contact || undefined,
      }),
    onSuccess: () => {
      toast.success("反馈已提交")
      setContent("")
      setContact("")
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">消息与反馈中心</h2>
        <p className="mt-1 text-sm text-[#666]">统一处理站内通知、已读状态与问题反馈。</p>
        <p className="mt-3 flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">消息总数</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{messagesQuery.data?.length ?? 0}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">未读消息</p><p className="mt-1 text-2xl font-black text-[#1f2937]">{unreadCount}</p></article>
        <article className="rounded-xl border border-[#e6dbc5] bg-white/95 p-4 shadow"><p className="text-xs text-[#777]">当前选择</p><p className="mt-1 text-sm font-bold text-[#1f2937]">{selectedMessageId || "未选择"}</p></article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <article className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
          <h3 className="text-lg font-bold text-[#2a2a2a]">站内消息</h3>
          <div className="mt-4 space-y-3">
            {(messagesQuery.data ?? []).map((m: UserMessageItem) => (
              <button
                key={m.message_id}
                type="button"
                onClick={() => setSelectedMessageId(m.message_id)}
                className={`w-full rounded-xl border p-4 text-left ${selectedMessageId === m.message_id ? "border-[#8b1a1a] bg-[#fff5ee]" : "border-[#ece6da] bg-white"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#2f241d]">{m.title}</p>
                  <span className={`rounded-full px-2 py-1 text-xs ${m.is_read ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-700"}`}>{m.is_read ? "已读" : "未读"}</span>
                </div>
                <p className="mt-1 text-xs text-[#6b7280]">{m.message_type} · {m.created_at}</p>
                <p className="mt-2 text-sm text-[#666] line-clamp-2">{m.content}</p>
              </button>
            ))}
            {messagesQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无站内消息</p> : null}
          </div>
        </article>

        <article className="space-y-6">
          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">消息操作</h3>
            <p className="mt-2 text-sm text-[#666]">当前消息：{selectedMessageId || "未选择"}</p>
            <button
              type="button"
              onClick={() => markReadMutation.mutate()}
              disabled={!selectedMessageId.trim() || Boolean(selectedMessage?.is_read)}
              className="mt-3 h-10 w-full rounded-md bg-[#8b1a1a] px-3 text-sm text-white disabled:opacity-60"
            >
              标记已读
            </button>
          </section>

          <section className="rounded-2xl border border-[#d4af3733] bg-white/95 p-5 shadow-lg">
            <h3 className="text-lg font-bold text-[#2a2a2a]">提交反馈</h3>
            <div className="mt-3 grid gap-3">
              <select value={sourceModule} onChange={(e) => setSourceModule(e.target.value)} className="h-10 rounded-md border border-[#ddd] px-3 text-sm">
                {FEEDBACK_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="联系方式（手机号/微信）" className="h-10 rounded-md border border-[#ddd] px-3 text-sm" />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="请输入反馈内容" rows={4} className="w-full rounded-md border border-[#ddd] p-3 text-sm" />
              <button type="button" onClick={() => feedbackMutation.mutate()} disabled={!content.trim()} className="h-10 rounded-md bg-[#2563eb] px-3 text-sm text-white disabled:opacity-60">提交反馈</button>
            </div>
          </section>
        </article>
      </section>
    </div>
  )
}

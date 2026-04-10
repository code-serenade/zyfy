import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listChatMessagesApi,
  markChatMessageReadApi,
  sendChatMessageApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import {
  getPatientWorkflowContext,
  setPatientWorkflowContext,
} from "@/utils/patientWorkflow"
import { showGlobalError } from "@/components/system/showGlobalError"

const MAX_RENDER_MESSAGES = 120

const flowActions = [
  { label: "上一步：问诊申请", to: "/huanzhe/consultation-apply", style: "secondary" },
  { label: "主流程下一步：查看处方", to: "/huanzhe/view-prescription", style: "primary" },
]

const flowSteps = ["填写问诊", "医患沟通", "处方确认", "配送追踪", "反馈"]

function ConversationSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-[#eee] bg-white p-3">
          <div className="h-4 w-24 animate-pulse rounded bg-[#f1f1f1]" />
          <div className="mt-2 h-3 w-32 animate-pulse rounded bg-[#f4f4f4]" />
        </div>
      ))}
    </div>
  )
}

function MessageSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
          <div className="w-[70%] rounded-2xl border border-[#eee] bg-white px-4 py-3">
            <div className="h-3 w-full animate-pulse rounded bg-[#f1f1f1]" />
            <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-[#f4f4f4]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function HuanzhePatientChatPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [selectedConversationId, setSelectedConversationId] = useState("")
  const [message, setMessage] = useState("")
  const qc = useQueryClient()

  useEffect(() => {
    const ctx = getPatientWorkflowContext()
    if (ctx.conversationId) {
      setSelectedConversationId(ctx.conversationId)
    }
  }, [])

  const convQuery = useQuery({
    queryKey: ["huanzhe", "chat", "conversations", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedConversationId) return
    const rows = convQuery.data ?? []
    if (rows.length === 0) return

    const ctx = getPatientWorkflowContext()
    const matched = ctx.conversationId
      ? rows.find((c) => c.conversation_id === ctx.conversationId)
      : undefined
    const selected = matched ?? rows[0]

    setSelectedConversationId(selected.conversation_id)
    setPatientWorkflowContext({
      conversationId: selected.conversation_id,
      courseId: selected.course_id,
      doctorId: selected.doctor_id,
    })
  }, [convQuery.data, selectedConversationId])

  const msgQuery = useQuery({
    queryKey: ["huanzhe", "chat", "messages", authUserId, selectedConversationId],
    enabled: Boolean(authUserId.trim() && selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const selectedConv = useMemo(
    () => (convQuery.data ?? []).find((c) => c.conversation_id === selectedConversationId),
    [convQuery.data, selectedConversationId]
  )

  const visibleMessages = useMemo(() => {
    const rows = msgQuery.data ?? []
    if (rows.length <= MAX_RENDER_MESSAGES) return rows
    return rows.slice(rows.length - MAX_RENDER_MESSAGES)
  }, [msgQuery.data])

  const hasTrimmedMessages =
    (msgQuery.data?.length ?? 0) > visibleMessages.length

  const chatStats = useMemo(() => {
    const messages = msgQuery.data ?? []
    const unread = messages.filter((m) => m.sender_role !== "patient" && !m.read_at).length
    return {
      conversations: (convQuery.data ?? []).length,
      totalMessages: messages.length,
      unread,
    }
  }, [convQuery.data, msgQuery.data])

  const sendMutation = useMutation({
    mutationFn: () =>
      sendChatMessageApi(selectedConversationId, {
        auth_user_id: authUserId,
        message_type: "text",
        content: message,
      }),
    onSuccess: () => {
      setMessage("")
      qc.invalidateQueries({
        queryKey: [
          "huanzhe",
          "chat",
          "messages",
          authUserId,
          selectedConversationId,
        ],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const readMutation = useMutation({
    mutationFn: (messageId: string) =>
      markChatMessageReadApi(messageId, { auth_user_id: authUserId }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: [
          "huanzhe",
          "chat",
          "messages",
          authUserId,
          selectedConversationId,
        ],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#f0d8c7] bg-[linear-gradient(132deg,#8b1a1a_0%,#c2452f_45%,#e3b35a_100%)] p-6 text-white md:p-8">
        <p className="text-xs tracking-[0.2em] text-white/90">PATIENT CHAT</p>
        <h2 className="mt-2 text-3xl font-semibold md:text-4xl">医患沟通</h2>
        <p className="mt-2 text-sm text-white/90 md:text-base">步骤 2/5：按病程会话查看沟通记录并发送消息。</p>
        <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>

        <div className="mt-3 rounded-lg border border-white/25 bg-white/10 p-3">
          <p className="text-[11px] tracking-[0.12em] text-white/90">主流程动作</p>
          <p className="mt-1 text-xs text-white/85">建议顺序：先完成医患沟通，再进入处方确认。</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {flowActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => navigate(action.to)}
                className={`h-9 rounded-lg px-4 text-xs font-medium ${action.style === "primary" ? "ml-auto bg-white text-[#8b1a1a]" : "border border-white/40 bg-white/10 text-white"}`}
              >
                {action.style === "primary" ? `主流程：${action.label}` : action.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {flowSteps.map((step, idx) => (
            <span
              key={step}
              className={`rounded-full border px-3 py-1 ${idx === 1 ? "border-white/40 bg-white/20" : "border-white/25 bg-white/10"}`}
            >
              {idx + 1}. {step}
            </span>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2">
            <p className="text-xs text-white/85">病程会话</p>
            <p className="mt-1 text-2xl font-semibold">{chatStats.conversations}</p>
          </article>
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2">
            <p className="text-xs text-white/85">消息总数</p>
            <p className="mt-1 text-2xl font-semibold">{chatStats.totalMessages}</p>
          </article>
          <article className="rounded-lg border border-white/30 bg-white/10 px-3 py-2">
            <p className="text-xs text-white/85">未读医生消息</p>
            <p className="mt-1 text-2xl font-semibold">{chatStats.unread}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <aside className="xl:col-span-3 rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-[#2f241d]">病程会话</h3>
          {convQuery.isLoading ? <ConversationSkeleton /> : null}
          {!convQuery.isLoading ? (
            <div className="space-y-2">
              {(convQuery.data ?? []).map((c) => (
                <button
                  key={c.conversation_id}
                  type="button"
                  onClick={() => {
                    setSelectedConversationId(c.conversation_id)
                    setPatientWorkflowContext({
                      conversationId: c.conversation_id,
                      courseId: c.course_id,
                      doctorId: c.doctor_id,
                    })
                  }}
                  className={`w-full rounded-lg border p-3 text-left text-sm transition ${
                    selectedConversationId === c.conversation_id
                      ? "border-[#8b1a1a] bg-[#fff5ee]"
                      : "border-[#eaded3] bg-white hover:bg-[#fffaf7]"
                  }`}
                >
                  <p className="font-medium text-[#3f3128]">病程 {c.course_id.slice(0, 8)}</p>
                  <p className="mt-1 text-xs text-[#7a675b]">会话：{c.conversation_id.slice(0, 12)}</p>
                </button>
              ))}
              {convQuery.data?.length === 0 ? (
                <p className="text-sm text-[#888]">暂无会话</p>
              ) : null}
            </div>
          ) : null}
        </aside>

        <main className="xl:col-span-6 rounded-xl border border-[#f0e3d5] bg-white shadow-sm">
          <div className="border-b border-[#eee3d9] px-4 py-3 text-sm text-[#6b5a4f]">
            {selectedConv
              ? `当前病程：${selectedConv.course_id}`
              : "请选择病程查看沟通"}
          </div>
          <div className="h-[460px] space-y-3 overflow-auto bg-[#fffaf7] p-4">
            {msgQuery.isLoading ? <MessageSkeleton /> : null}
            {!msgQuery.isLoading ? (
              <>
                {hasTrimmedMessages ? (
                  <p className="text-xs text-[#999]">
                    仅展示最近 {MAX_RENDER_MESSAGES} 条消息
                  </p>
                ) : null}
                {visibleMessages.map((m) => {
                  const isMine = m.sender_role === "patient"
                  return (
                    <div
                      key={m.message_id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2 text-sm ${
                          isMine
                            ? "bg-[#2563eb] text-white"
                            : "border border-[#e8d8b6] bg-[#fff4df] text-[#3a3129]"
                        }`}
                      >
                        <p>{m.content || ""}</p>
                        <div
                          className={`mt-1 flex items-center gap-2 text-xs ${
                            isMine ? "text-[#dbeafe]" : "text-[#8d7a6d]"
                          }`}
                        >
                          <span>{m.sent_at}</span>
                          {!isMine && !m.read_at ? (
                            <button
                              type="button"
                              onClick={() => readMutation.mutate(m.message_id)}
                              className="text-[#8b1a1a]"
                            >
                              标记已读
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  )
                })}
                {selectedConversationId && visibleMessages.length === 0 ? (
                  <p className="text-sm text-[#8d7c70]">暂无沟通记录</p>
                ) : null}
              </>
            ) : null}
          </div>

          <div className="border-t border-[#eee3d9] p-4">
            <div className="mb-2 flex flex-wrap gap-2">
              {["请问复诊时间如何安排？", "已按处方服药，症状有缓解。", "请确认本次处方的用药时段。"].map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => setMessage(tpl)}
                  className="rounded-full border border-[#e7d8c8] bg-[#fff8f3] px-3 py-1 text-xs text-[#7c4a2f] hover:bg-[#fff1e7]"
                >
                  {tpl}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="输入消息..."
                className="h-10 flex-1 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
              />
              <button
                type="button"
                disabled={!selectedConversationId || !message.trim() || sendMutation.isPending}
                onClick={() => sendMutation.mutate()}
                className="h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-medium text-white disabled:opacity-60"
              >
                发送
              </button>
            </div>
          </div>
        </main>

        <aside className="xl:col-span-3 rounded-xl border border-[#f0e3d5] bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-[#2f241d]">病程信息</h3>
          {selectedConv ? (
            <div className="space-y-2 text-sm text-[#6b5a4f]">
              <p>病程ID：{selectedConv.course_id}</p>
              <p>会话ID：{selectedConv.conversation_id}</p>
              <p>状态：{selectedConv.status}</p>
              <p>最后消息：{selectedConv.last_message_at || "-"}</p>
              <button
                type="button"
                onClick={() => navigate("/huanzhe/view-prescription")}
                className="mt-2 h-10 w-full rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white"
              >
                下一步：查看处方
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#8d7c70]">选择病程后显示详情</p>
          )}
        </aside>
      </section>
    </div>
  )
}

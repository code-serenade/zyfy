import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listChatMessagesApi,
  markChatMessageReadApi,
  sendChatMessageApi,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { toast } from "@workspace/ui-components/stable/toast"

const quickReplies = [
  "我今天体温正常，咳嗽减轻。",
  "医生您好，想确认处方服用频次。",
  "我已上传最新舌象，请您查看。",
]

export default function HuanzhePatientChatOldPage() {
  const navigate = useNavigate()
  const [authUserId] = useState(getAuthUserId())
  const [selectedConversationId, setSelectedConversationId] = useState("")
  const [message, setMessage] = useState("")
  const qc = useQueryClient()

  const conversationsQuery = useQuery({
    queryKey: ["huanzhe", "chat-old", "conversations", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedConversationId) return
    const first = (conversationsQuery.data ?? [])[0]
    if (first) setSelectedConversationId(first.conversation_id)
  }, [conversationsQuery.data, selectedConversationId])

  const messagesQuery = useQuery({
    queryKey: ["huanzhe", "chat-old", "messages", authUserId, selectedConversationId],
    enabled: Boolean(authUserId.trim() && selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const selectedConversation = useMemo(
    () => (conversationsQuery.data ?? []).find((item) => item.conversation_id === selectedConversationId),
    [conversationsQuery.data, selectedConversationId]
  )

  const unreadCount = useMemo(() => {
    const rows = messagesQuery.data ?? []
    return rows.filter((row) => row.sender_role !== "patient" && !row.read_at).length
  }, [messagesQuery.data])

  const sendMutation = useMutation({
    mutationFn: () =>
      sendChatMessageApi(selectedConversationId, {
        auth_user_id: authUserId,
        message_type: "text",
        content: message,
      }),
    onSuccess: () => {
      setMessage("")
      toast.success("消息已发送")
      qc.invalidateQueries({
        queryKey: ["huanzhe", "chat-old", "messages", authUserId, selectedConversationId],
      })
    },
    onError: (error) => showGlobalError(error),
  })

  const readMutation = useMutation({
    mutationFn: (messageId: string) => markChatMessageReadApi(messageId, { auth_user_id: authUserId }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["huanzhe", "chat-old", "messages", authUserId, selectedConversationId],
      })
    },
    onError: (error) => showGlobalError(error),
  })

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#ead8cc] bg-[linear-gradient(135deg,#fff8f3_0%,#fff2e8_55%,#fde7da_100%)] p-6">
        <p className="text-xs tracking-[0.2em] text-[#a16246]">CHAT OLD ENTRY</p>
        <h2 className="mt-2 text-3xl font-semibold text-[#3f2e22]">医患沟通（旧版入口）</h2>
        <p className="mt-2 text-sm text-[#6e5849]">保留旧版信息布局，同时接入当前真实会话与消息数据。</p>
        <p className="mt-4 flex h-10 items-center rounded-lg border border-[#edd8c7] bg-white px-3 text-xs text-[#7c2d12]">
          当前账号：{authUserId}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/huanzhe/consultation-apply")}
            className="h-9 rounded-lg border border-[#d9b8a1] bg-white px-4 text-xs font-medium text-[#7a4330]"
          >
            返回问诊申请
          </button>
          <button
            type="button"
            onClick={() => navigate("/huanzhe/view-prescription")}
            className="h-9 rounded-lg bg-[#8b1a1a] px-4 text-xs font-medium text-white"
          >
            下一步：查看处方
          </button>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <aside className="xl:col-span-3 rounded-xl border border-[#ecd9cc] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#3f2e22]">会话列表</h3>
            <span className="rounded-full bg-[#fff4ec] px-2 py-0.5 text-xs text-[#9a5a3d]">
              {(conversationsQuery.data ?? []).length}
            </span>
          </div>
          <div className="space-y-2">
            {(conversationsQuery.data ?? []).map((conversation) => {
              const active = selectedConversationId === conversation.conversation_id
              return (
                <button
                  key={conversation.conversation_id}
                  type="button"
                  onClick={() => setSelectedConversationId(conversation.conversation_id)}
                  className={`w-full rounded-lg border p-3 text-left text-sm ${
                    active
                      ? "border-[#d58f67] bg-[#fff5ee]"
                      : "border-[#eaded3] bg-white hover:bg-[#fffaf7]"
                  }`}
                >
                  <p className="font-medium text-[#3f3128]">病程 {conversation.course_id.slice(0, 8)}</p>
                  <p className="mt-1 text-xs text-[#846f62]">会话：{conversation.conversation_id.slice(0, 12)}</p>
                </button>
              )
            })}
            {conversationsQuery.data?.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#eaded3] bg-[#fffaf7] p-3 text-xs text-[#8d7c70]">
                当前没有沟通会话。
              </p>
            ) : null}
          </div>
        </aside>

        <main className="xl:col-span-6 rounded-xl border border-[#ecd9cc] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#efe3d9] px-4 py-3 text-sm text-[#705b4d]">
            <span>{selectedConversation ? `当前病程：${selectedConversation.course_id}` : "请选择会话"}</span>
            <span className="text-xs text-[#8d7c70]">未读医生消息：{unreadCount}</span>
          </div>

          <div className="h-[460px] space-y-3 overflow-auto bg-[#fffaf7] p-4">
            {(messagesQuery.data ?? []).map((row) => {
              const isMine = row.sender_role === "patient"
              return (
                <div key={row.message_id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2 text-sm ${
                      isMine
                        ? "bg-[#8b1a1a] text-white"
                        : "border border-[#ebd8c8] bg-white text-[#3f2e22]"
                    }`}
                  >
                    <p>{row.content || ""}</p>
                    <div className={`mt-1 flex items-center gap-2 text-xs ${isMine ? "text-[#fce7e7]" : "text-[#8d7c70]"}`}>
                      <span>{row.sent_at}</span>
                      {!isMine && !row.read_at ? (
                        <button
                          type="button"
                          onClick={() => readMutation.mutate(row.message_id)}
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
            {selectedConversationId && (messagesQuery.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[#8d7c70]">暂无消息记录</p>
            ) : null}
          </div>

          <div className="border-t border-[#efe3d9] p-4">
            <div className="mb-2 flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => setMessage(reply)}
                  className="rounded-full border border-[#e6d6c9] bg-[#fff8f2] px-3 py-1 text-xs text-[#7a4330]"
                >
                  {reply}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="输入消息..."
                className="h-10 flex-1 rounded-lg border border-[#e7d8c8] px-3 text-sm outline-none focus:border-[#d58f67]"
              />
              <button
                type="button"
                onClick={() => sendMutation.mutate()}
                disabled={!selectedConversationId || !message.trim() || sendMutation.isPending}
                className="h-10 rounded-lg bg-[#8b1a1a] px-5 text-sm font-medium text-white disabled:opacity-60"
              >
                发送
              </button>
            </div>
          </div>
        </main>

        <aside className="xl:col-span-3 rounded-xl border border-[#ecd9cc] bg-white p-4 shadow-sm">
          <h3 className="text-base font-semibold text-[#3f2e22]">会话摘要</h3>
          {selectedConversation ? (
            <div className="mt-3 space-y-2 text-sm text-[#6e5849]">
              <p>病程 ID：{selectedConversation.course_id}</p>
              <p>会话 ID：{selectedConversation.conversation_id}</p>
              <p>状态：{selectedConversation.status}</p>
              <p>最后消息：{selectedConversation.last_message_at || "-"}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#8d7c70]">选择左侧会话后查看详情。</p>
          )}
        </aside>
      </section>
    </div>
  )
}

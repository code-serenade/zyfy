import { useEffect, useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  listChatConversationsApi,
  listChatMessagesApi,
  markChatMessageReadApi,
  sendChatMessageApi,
} from "@/api"
import { getAuthUserId } from "@/utils/authUser"
import { showGlobalError } from "@/components/system/showGlobalError"

const MAX_RENDER_MESSAGES = 120
const QUICK_TEMPLATES = [
  "请按时服药，注意保暖，3天后反馈变化。",
  "收到，今晚记录睡眠和出汗情况，明早回传。",
  "如果出现明显不适，请立即停药并联系医生。",
]

export default function YishengPatientChatPage() {
  const [authUserId] = useState(getAuthUserId())
  const [selectedConversationId, setSelectedConversationId] = useState("")
  const [message, setMessage] = useState("")
  const qc = useQueryClient()

  const convQuery = useQuery({
    queryKey: ["yisheng", "chat", "conversations", authUserId],
    enabled: Boolean(authUserId.trim()),
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  useEffect(() => {
    if (selectedConversationId) return
    const rows = convQuery.data ?? []
    if (rows.length === 0) return
    setSelectedConversationId(rows[0].conversation_id)
  }, [convQuery.data, selectedConversationId])

  const msgQuery = useQuery({
    queryKey: ["yisheng", "chat", "messages", authUserId, selectedConversationId],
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

  const unreadCount = useMemo(
    () => (msgQuery.data ?? []).filter((m) => m.sender_role !== "doctor" && !m.read_at).length,
    [msgQuery.data]
  )

  const sendMutation = useMutation({
    mutationFn: () =>
      sendChatMessageApi(selectedConversationId, {
        auth_user_id: authUserId,
        message_type: "text",
        content: message,
      }),
    onSuccess: () => {
      setMessage("")
      qc.invalidateQueries({ queryKey: ["yisheng", "chat", "messages", authUserId, selectedConversationId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const readMutation = useMutation({
    mutationFn: (messageId: string) => markChatMessageReadApi(messageId, { auth_user_id: authUserId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["yisheng", "chat", "messages", authUserId, selectedConversationId] })
    },
    onError: (e) => showGlobalError(e),
  })

  return (
    <div className="space-y-6 bg-[linear-gradient(135deg,#f5f1e8_0%,#fff8e7_50%,#f5f1e8_100%)] p-4 md:p-6">
      <section className="rounded-2xl border border-[#d4af3733] bg-white p-5 shadow-lg">
        <h2 className="text-2xl font-bold text-[#8b1a1a]">医患沟通</h2>
        <p className="mt-1 text-sm text-[#666]">按患者病程会话进行沟通、复诊提醒与医嘱回传</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <p className="flex h-10 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">当前账号：{authUserId}</p>
          <p className="flex h-9 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">会话数：{convQuery.data?.length ?? 0}</p>
          <p className="flex h-9 items-center rounded-lg border border-[#f3e8d7] bg-[#fff9f3] px-3 text-xs text-[#7c2d12]">未读消息：{unreadCount}</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <aside className="lg:col-span-3 rounded-2xl border border-[#d4af3733] bg-white p-4 shadow-lg">
          <h3 className="mb-3 text-lg font-semibold text-[#2a2a2a]">患者会话</h3>
          <div className="space-y-2">
            {(convQuery.data ?? []).map((c) => (
              <button
                key={c.conversation_id}
                type="button"
                onClick={() => setSelectedConversationId(c.conversation_id)}
                className={`w-full rounded-lg border p-3 text-left text-sm ${selectedConversationId === c.conversation_id ? "border-[#8b1a1a] bg-[#fff0ea]" : "border-[#e9e9e9] bg-white"}`}
              >
                <p className="font-semibold text-[#333]">患者 {c.patient_id.slice(0, 8)}</p>
                <p className="text-xs text-[#777]">病程：{c.course_id.slice(0, 8)}</p>
                <p className="text-xs text-[#999]">状态：{c.status}</p>
              </button>
            ))}
            {convQuery.data?.length === 0 ? <p className="text-sm text-[#888]">暂无会话</p> : null}
          </div>
        </aside>

        <main className="lg:col-span-6 rounded-2xl border border-[#d4af3733] bg-white shadow-lg">
          <div className="border-b border-[#eee] p-4 text-sm text-[#666]">
            {selectedConv ? `当前患者：${selectedConv.patient_id}（病程 ${selectedConv.course_id}）` : "请选择患者会话查看沟通"}
          </div>

          <div className="h-[460px] space-y-3 overflow-auto bg-[#fafafa] p-4">
            {(msgQuery.data?.length ?? 0) > MAX_RENDER_MESSAGES ? <p className="text-xs text-[#999]">仅展示最近 {MAX_RENDER_MESSAGES} 条消息</p> : null}
            {visibleMessages.map((m) => {
              const isMine = m.sender_role === "doctor"
              return (
                <div key={m.message_id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[78%] rounded-2xl px-4 py-2 text-sm ${isMine ? "bg-[#8b1a1a] text-white" : "border border-[#e8d8b6] bg-[#fff8e8] text-[#333]"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.content || ""}</p>
                    <div className={`mt-1 flex items-center gap-2 text-xs ${isMine ? "text-[#ffe5da]" : "text-[#999]"}`}>
                      <span>{m.sent_at}</span>
                      {!isMine && !m.read_at ? (
                        <button type="button" onClick={() => readMutation.mutate(m.message_id)} className="text-[#8b1a1a]">
                          标记已读
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              )
            })}
            {selectedConversationId && visibleMessages.length === 0 ? <p className="text-sm text-[#888]">暂无沟通记录</p> : null}
          </div>

          <div className="border-t border-[#eee] p-4">
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button key={tpl} type="button" onClick={() => setMessage(tpl)} className="rounded-full border border-[#e5d8bf] bg-[#fff9f1] px-3 py-1 text-xs text-[#7c2d12]">
                  快捷医嘱
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="输入消息..." className="h-10 flex-1 rounded-lg border border-[#ddd] px-3 text-sm" />
              <button
                type="button"
                disabled={!selectedConversationId || !message.trim() || sendMutation.isPending}
                onClick={() => sendMutation.mutate()}
                className="h-10 rounded-lg bg-[#8b1a1a] px-4 text-sm text-white disabled:opacity-60"
              >
                发送
              </button>
            </div>
          </div>
        </main>

        <aside className="lg:col-span-3 rounded-2xl border border-[#d4af3733] bg-white p-4 shadow-lg">
          <h3 className="mb-3 text-lg font-semibold text-[#2a2a2a]">会话详情</h3>
          {selectedConv ? (
            <div className="space-y-2 text-sm text-[#666]">
              <p>患者ID：{selectedConv.patient_id}</p>
              <p>病程ID：{selectedConv.course_id}</p>
              <p>会话状态：{selectedConv.status}</p>
              <p>最后消息：{selectedConv.last_message_at || "-"}</p>
              <p>未读：{unreadCount}</p>
            </div>
          ) : (
            <p className="text-sm text-[#888]">选择会话后显示详情</p>
          )}
        </aside>
      </section>
    </div>
  )
}

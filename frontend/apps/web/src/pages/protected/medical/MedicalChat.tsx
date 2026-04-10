import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createChatConversationApi,
  listChatConversationsApi,
  listChatMessagesApi,
  markChatMessageReadApi,
  sendChatMessageApi,
  type MessageItem,
} from "@/api"
import { showGlobalError } from "@/components/system/showGlobalError"
import { getAuthUserId } from "@/utils/authUser"
import { Button } from "@workspace/ui-components/stable/button"
import { Input } from "@workspace/ui-components/stable/input"
import { toast } from "@workspace/ui-components/stable/toast"

export default function MedicalChatPage() {
  const [authUserId] = useState(getAuthUserId())
  const [courseId, setCourseId] = useState("")
  const [patientId, setPatientId] = useState("")
  const [doctorId, setDoctorId] = useState("")
  const [selectedConversationId, setSelectedConversationId] = useState("")
  const [content, setContent] = useState("")

  const qc = useQueryClient()

  const conversationsQuery = useQuery({
    queryKey: ["medical-page", "chat", "conversations", authUserId],
    queryFn: () => listChatConversationsApi({ auth_user_id: authUserId }),
  })

  const messagesQuery = useQuery({
    queryKey: ["medical-page", "chat", "messages", authUserId, selectedConversationId],
    enabled: Boolean(selectedConversationId),
    queryFn: () => listChatMessagesApi(selectedConversationId, { auth_user_id: authUserId }),
  })

  const createConversationMutation = useMutation({
    mutationFn: () =>
      createChatConversationApi({
        auth_user_id: authUserId,
        course_id: courseId,
        patient_id: patientId,
        doctor_id: doctorId,
      }),
    onSuccess: () => {
      toast.success("会话创建成功")
      qc.invalidateQueries({ queryKey: ["medical-page", "chat", "conversations", authUserId] })
    },
    onError: (e) => showGlobalError(e),
  })

  const sendMutation = useMutation({
    mutationFn: () =>
      sendChatMessageApi(selectedConversationId, {
        auth_user_id: authUserId,
        message_type: "text",
        content,
      }),
    onSuccess: () => {
      setContent("")
      qc.invalidateQueries({
        queryKey: ["medical-page", "chat", "messages", authUserId, selectedConversationId],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const readMutation = useMutation({
    mutationFn: (messageId: string) => markChatMessageReadApi(messageId, { auth_user_id: authUserId }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["medical-page", "chat", "messages", authUserId, selectedConversationId],
      })
    },
    onError: (e) => showGlobalError(e),
  })

  const conversations = conversationsQuery.data ?? []
  const messages = messagesQuery.data ?? []
  const unreadCount = useMemo(() => messages.filter((m) => !m.read_at).length, [messages])

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl border border-[#dbeafe] bg-gradient-to-r from-[#eff6ff] via-[#f8fbff] to-[#eef2ff] p-6 shadow-sm">
        <p className="text-xs font-medium tracking-[0.24em] text-[#1d4ed8]">MEDICAL CHAT CONSOLE</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#1e3a8a]">医患沟通联调台</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#334155]">
          对齐原型沟通链路：创建病程会话、实时发送消息、按需标记已读并回看会话消息状态。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-[#dbeafe] bg-white px-3 py-1 text-[#1e3a8a]">当前账号：{authUserId}</span>
          <span className="rounded-full border border-[#dbeafe] bg-white px-3 py-1 text-[#1e3a8a]">会话数：{conversations.length}</span>
          <span className="rounded-full border border-[#dbeafe] bg-white px-3 py-1 text-[#1e3a8a]">未读消息：{unreadCount}</span>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#dbeafe] bg-[#eff6ff] p-4">
          <p className="text-xs text-[#1d4ed8]">总会话</p>
          <p className="mt-2 text-2xl font-semibold text-[#1d4ed8]">{conversations.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e0e7ff] bg-[#eef2ff] p-4">
          <p className="text-xs text-[#4338ca]">已选会话</p>
          <p className="mt-2 truncate text-lg font-semibold text-[#4338ca]">{selectedConversationId || "未选择"}</p>
        </div>
        <div className="rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-4">
          <p className="text-xs text-[#0f766e]">当前消息条数</p>
          <p className="mt-2 text-2xl font-semibold text-[#0f766e]">{messages.length}</p>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.05fr_1fr_1.2fr]">
        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">创建会话</h3>
          <div className="grid gap-3">
            <div>
              <p className="mb-1 text-sm text-(--app-muted-text)">病程编号</p>
              <Input value={courseId} onValueChange={setCourseId} placeholder="请输入病程编号" />
            </div>
            <div>
              <p className="mb-1 text-sm text-(--app-muted-text)">患者编号</p>
              <Input value={patientId} onValueChange={setPatientId} placeholder="请输入患者编号" />
            </div>
            <div>
              <p className="mb-1 text-sm text-(--app-muted-text)">医生编号</p>
              <Input value={doctorId} onValueChange={setDoctorId} placeholder="请输入医生编号" />
            </div>
          </div>
          <div className="mt-4">
            <Button
              type="button"
              onClick={() => createConversationMutation.mutate()}
              disabled={!courseId.trim() || !patientId.trim() || !doctorId.trim() || createConversationMutation.isPending}
            >
              {createConversationMutation.isPending ? "创建中..." : "创建会话"}
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">会话列表</h3>
          <div className="space-y-2 text-sm">
            {conversations.map((c) => (
              <button
                key={c.conversation_id}
                type="button"
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selectedConversationId === c.conversation_id
                    ? "border-[#6366f1] bg-[#eef2ff]"
                    : "border-[#e5e7eb] bg-[#fcfcfd] hover:border-[#c7d2fe]"
                }`}
                onClick={() => setSelectedConversationId(c.conversation_id)}
              >
                <p className="font-medium text-[#111827]">{c.conversation_id}</p>
                <p className="mt-1 text-xs text-(--app-muted-text)">病程：{c.course_id || "-"}</p>
              </button>
            ))}
            {conversations.length === 0 ? <p className="text-(--app-muted-text)">暂无会话数据</p> : null}
          </div>
        </section>

        <section className="rounded-2xl border border-(--app-border) bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-[#111827]">消息面板</h3>
          <div className="mb-3 flex gap-2">
            <Input value={content} onValueChange={setContent} placeholder="请输入消息内容" />
            <Button
              type="button"
              onClick={() => sendMutation.mutate()}
              disabled={!selectedConversationId.trim() || !content.trim() || sendMutation.isPending}
            >
              {sendMutation.isPending ? "发送中..." : "发送"}
            </Button>
          </div>

          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1 text-sm">
            {messages.map((m: MessageItem) => (
              <div key={m.message_id} className="rounded-xl border border-[#e5e7eb] bg-[#fcfcfd] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-[#111827]">{m.sender_role}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => readMutation.mutate(m.message_id)}
                    disabled={Boolean(m.read_at) || readMutation.isPending}
                  >
                    {m.read_at ? "已读" : "标记已读"}
                  </Button>
                </div>
                <p className="mt-1 text-(--app-muted-text)">{m.content || ""}</p>
              </div>
            ))}
            {selectedConversationId && messages.length === 0 ? (
              <p className="text-(--app-muted-text)">当前会话暂无消息</p>
            ) : null}
            {!selectedConversationId ? <p className="text-(--app-muted-text)">请先选择会话。</p> : null}
          </div>
        </section>
      </section>
    </div>
  )
}

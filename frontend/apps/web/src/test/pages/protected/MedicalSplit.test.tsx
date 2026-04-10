import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import MedicalAppointmentsPage from "@/pages/protected/medical/MedicalAppointments"
import MedicalChatPage from "@/pages/protected/medical/MedicalChat"

const createPatientAppointmentApiMock = vi.hoisted(() => vi.fn(async () => ({})))
const sendChatMessageApiMock = vi.hoisted(() => vi.fn(async () => ({})))

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  listDoctorsApi: vi.fn(async () => [
    {
      doctor_id: "doctor-1",
      user_id: "u1",
      display_name: "张医生",
      title: "主任医师",
      specialty: "内科",
      experience_years: 10,
      online_enabled: true,
      offline_enabled: true,
      status: "active",
    },
  ]),
  getDoctorSchedulesApi: vi.fn(async () => []),
  listPatientAppointmentsApi: vi.fn(async () => []),
  listDoctorAppointmentsApi: vi.fn(async () => []),
  createPatientAppointmentApi: createPatientAppointmentApiMock,
  cancelPatientAppointmentApi: vi.fn(async () => ({})),
  updateDoctorAppointmentStatusApi: vi.fn(async () => ({})),

  listChatConversationsApi: vi.fn(async () => [
    {
      conversation_id: "conv-1",
      course_id: "course-1",
      patient_id: "patient-1",
      doctor_id: "doctor-1",
      status: "active",
      last_message_at: null,
      created_at: "",
    },
  ]),
  listChatMessagesApi: vi.fn(async () => []),
  createChatConversationApi: vi.fn(async () => ({})),
  sendChatMessageApi: sendChatMessageApiMock,
  markChatMessageReadApi: vi.fn(async () => ({})),
}))

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe("Medical Split Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
    createPatientAppointmentApiMock.mockClear()
    sendChatMessageApiMock.mockClear()
  })

  it("medical appointments page can create patient appointment", async () => {
    const user = userEvent.setup()
    renderWithQuery(<MedicalAppointmentsPage />)

    expect(await screen.findByText("就医主链 - 预约联调")).toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "选择医生" }))
    await user.click(await screen.findByRole("button", { name: "创建预约" }))

    expect(createPatientAppointmentApiMock).toHaveBeenCalled()
  })

  it("medical chat page can select conversation and send message", async () => {
    const user = userEvent.setup()
    renderWithQuery(<MedicalChatPage />)

    expect(await screen.findByText("就医主链 - 聊天联调")).toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "选择会话" }))
    const messageInput = await screen.findByPlaceholderText("message")
    await user.type(messageInput, "hello")
    await user.click(await screen.findByRole("button", { name: "发送" }))

    expect(sendChatMessageApiMock).toHaveBeenCalled()
  })
})

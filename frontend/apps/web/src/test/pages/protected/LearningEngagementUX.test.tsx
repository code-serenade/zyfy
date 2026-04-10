import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import LearningActivitiesPage from "@/pages/protected/learning/LearningActivities"
import EngagementMessagesFeedbackPage from "@/pages/protected/engagement/EngagementMessagesFeedback"

const registerActivityApiMock = vi.hoisted(() => vi.fn(async () => ({})))
const markSiteMessageReadApiMock = vi.hoisted(() => vi.fn(async () => ({})))

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  listActivitiesApi: vi.fn(async () => [
    {
      activity_id: "activity-1",
      title: "扶阳讲座",
      status: "open",
      cover_url: null,
      summary: null,
      location: null,
      start_time: null,
      end_time: null,
      capacity: null,
      registered_count: 10,
    },
  ]),
  registerActivityApi: registerActivityApiMock,

  listSiteMessagesApi: vi.fn(async () => [
    {
      message_id: "msg-1",
      message_type: "system",
      title: "系统通知",
      content: "请完善资料",
      is_read: false,
      sent_at: "",
      read_at: null,
    },
  ]),
  markSiteMessageReadApi: markSiteMessageReadApiMock,
  createFeedbackApi: vi.fn(async () => ({})),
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

describe("Learning/Engagement UX", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
    registerActivityApiMock.mockClear()
    markSiteMessageReadApiMock.mockClear()
  })

  it("learning activities page requires selecting activity before register", async () => {
    const user = userEvent.setup()
    renderWithQuery(<LearningActivitiesPage />)

    expect(await screen.findByRole("button", { name: "报名活动" })).toBeDisabled()
    await user.click(await screen.findByRole("button", { name: "选择活动" }))
    await user.click(await screen.findByRole("button", { name: "报名活动" }))

    expect(registerActivityApiMock).toHaveBeenCalledWith("activity-1", {
      auth_user_id: "test-user-001",
    })
  })

  it("engagement messages page requires selecting message before mark-read", async () => {
    const user = userEvent.setup()
    renderWithQuery(<EngagementMessagesFeedbackPage />)

    expect(await screen.findByRole("button", { name: "标记已读" })).toBeDisabled()
    await user.click(await screen.findByRole("button", { name: "选择消息" }))
    await user.click(await screen.findByRole("button", { name: "标记已读" }))

    expect(markSiteMessageReadApiMock).toHaveBeenCalledWith("msg-1", {
      auth_user_id: "test-user-001",
    })
  })
})

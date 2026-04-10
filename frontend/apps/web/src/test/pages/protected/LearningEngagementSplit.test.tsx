import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import LearningCoursesPage from "@/pages/protected/learning/LearningCourses"
import EngagementMallPage from "@/pages/protected/engagement/EngagementMall"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

const { enrollLearningCourseApiMock } = vi.hoisted(() => ({
  enrollLearningCourseApiMock: vi.fn(async () => ({})),
}))

vi.mock("@/api", () => ({
  listLearningCoursesApi: vi.fn(async () => [
    {
      course_id: "course-1",
      title: "扶阳入门",
      course_type: "video",
      category_id: "c1",
      cover_url: null,
      summary: "课程摘要",
      status: "published",
    },
  ]),
  getLearningCourseApi: vi.fn(async () => ({
    course_id: "course-1",
    title: "扶阳入门",
    course_type: "video",
    category_id: "c1",
    cover_url: null,
    summary: "课程摘要",
    status: "published",
  })),
  listMyLearningProgressApi: vi.fn(async () => []),
  enrollLearningCourseApi: enrollLearningCourseApiMock,
  updateLearningProgressApi: vi.fn(async () => ({})),

  getMyPointsApi: vi.fn(async () => ({ account_id: "a1", balance: 1200, updated_at: "" })),
  listPointsLedgerApi: vi.fn(async () => []),
  listMallProductsApi: vi.fn(async () => [
    {
      product_id: "product-1",
      name: "艾灸包",
      category: "health",
      points_cost: 100,
      stock: 99,
      is_virtual: false,
      status: "active",
      cover_url: null,
      description: null,
    },
  ]),
  listMyMallOrdersApi: vi.fn(async () => []),
  createMallOrderApi: vi.fn(async () => ({})),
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

describe("Learning/Engagement Split Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
    enrollLearningCourseApiMock.mockClear()
  })

  it("learning courses page can enroll course", async () => {
    const user = userEvent.setup()
    renderWithQuery(<LearningCoursesPage />)

    expect(await screen.findByText("学习中心 - 课程与进度")).toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "报名" }))
    expect(enrollLearningCourseApiMock).toHaveBeenCalledWith("course-1", {
      auth_user_id: "test-user-001",
    })
  })

  it("engagement mall page renders product and points", async () => {
    renderWithQuery(<EngagementMallPage />)

    expect(await screen.findByText("积分中心 - 商城与订单")).toBeInTheDocument()
    expect(await screen.findByText(/当前积分: 1200/)).toBeInTheDocument()
    expect(await screen.findByText(/艾灸包/)).toBeInTheDocument()
  })
})

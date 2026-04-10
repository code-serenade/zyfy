import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import AdminClinicsPage from "@/pages/protected/AdminClinics"
import AdminImportJobsPage from "@/pages/protected/AdminImportJobs"
import AdminSubscriptionsPage from "@/pages/protected/AdminSubscriptions"
import LearningFavoritesPage from "@/pages/protected/learning/LearningFavorites"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

const createAdminClinicApiMock = vi.hoisted(() => vi.fn(async () => ({})))

vi.mock("@/api", () => ({
  listAdminClinicsApi: vi.fn(async () => []),
  createAdminClinicApi: createAdminClinicApiMock,
  updateAdminClinicApi: vi.fn(async () => ({})),

  listAdminSubscriptionsApi: vi.fn(async () => []),
  updateAdminSubscriptionApi: vi.fn(async () => ({})),

  createAdminImportJobApi: vi.fn(async () => ({
    import_job_id: "job-1",
    job_type: "patient",
    file_name: "patients.xlsx",
    status: "pending",
    total_count: 0,
    success_count: 0,
    failed_count: 0,
    error_message: null,
    created_at: "",
    updated_at: "",
  })),
  getAdminImportJobApi: vi.fn(async () => ({
    import_job_id: "job-1",
    job_type: "patient",
    file_name: "patients.xlsx",
    status: "pending",
    total_count: 0,
    success_count: 0,
    failed_count: 0,
    error_message: null,
    created_at: "",
    updated_at: "",
  })),

  listFavoritesApi: vi.fn(async () => []),
  addFavoriteApi: vi.fn(async () => ({})),
  deleteFavoriteApi: vi.fn(async () => ({})),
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

describe("Admin Extended/Learning Favorites Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "admin-user-001")
    createAdminClinicApiMock.mockClear()
  })

  it("admin clinics page requires clinic name before create", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminClinicsPage />)

    const createBtn = await screen.findByRole("button", { name: "创建诊所" })
    expect(createBtn).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("诊所名称"), "测试诊所")
    expect(await screen.findByRole("button", { name: "创建诊所" })).toBeEnabled()
  })

  it("admin subscriptions page shows empty state", async () => {
    renderWithQuery(<AdminSubscriptionsPage />)

    expect(await screen.findByText("暂无订阅数据")).toBeInTheDocument()
  })

  it("admin import jobs page requires query id for search", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminImportJobsPage />)

    const queryBtn = await screen.findByRole("button", { name: "查询" })
    expect(queryBtn).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("import_job_id"), "job-1")
    expect(await screen.findByRole("button", { name: "查询" })).toBeEnabled()
  })

  it("learning favorites page requires resource id before add", async () => {
    const user = userEvent.setup()
    renderWithQuery(<LearningFavoritesPage />)

    const addBtn = await screen.findByRole("button", { name: "新增收藏" })
    expect(addBtn).toBeDisabled()
    expect(await screen.findByText("暂无收藏数据")).toBeInTheDocument()

    await user.type(await screen.findByPlaceholderText("resource_id"), "course-1")
    expect(await screen.findByRole("button", { name: "新增收藏" })).toBeEnabled()
  })
})

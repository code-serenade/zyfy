import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import PatientMyProfilePage from "@/pages/protected/patient/PatientMyProfile"
import PatientMedicationRemindersPage from "@/pages/protected/patient/PatientMedicationReminders"
import PatientTongueUploadPage from "@/pages/protected/patient/PatientTongueUpload"
import PatientWellPointsSelfTestPage from "@/pages/protected/patient/PatientWellPointsSelfTest"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  meApi: vi.fn(async () => ({
    id: "u-1",
    name: "患者一",
    email: "p1@test.com",
    avatar: "",
  })),
  updateProfileApi: vi.fn(async () => ({})),
  listMedicationPlansApi: vi.fn(async () => []),
  createMedicationLogApi: vi.fn(async () => ({})),
  listTongueImagesApi: vi.fn(async () => []),
  uploadTongueImageApi: vi.fn(async () => ({})),
  listWellPointsApi: vi.fn(async () => []),
  submitWellPointsApi: vi.fn(async () => []),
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

describe("Patient Prototype Coverage Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "patient-user-001")
  })

  it("my profile page requires at least one field to save", async () => {
    const user = userEvent.setup()
    renderWithQuery(<PatientMyProfilePage />)

    const saveBtn = await screen.findByRole("button", { name: "保存资料" })
    expect(saveBtn).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("display_name"), "新昵称")
    expect(await screen.findByRole("button", { name: "保存资料" })).toBeEnabled()
  })

  it("medication reminders page requires selected plan", async () => {
    renderWithQuery(<PatientMedicationRemindersPage />)

    expect(await screen.findByText("暂无用药计划")).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: "提交打卡" })).toBeDisabled()
  })

  it("tongue upload page requires consultation and image", async () => {
    const user = userEvent.setup()
    renderWithQuery(<PatientTongueUploadPage />)

    const uploadBtn = await screen.findByRole("button", { name: "上传舌象" })
    expect(uploadBtn).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("consultation_id"), "consult-1")
    await user.type(await screen.findByPlaceholderText("image_url"), "https://example.com/a.jpg")
    expect(await screen.findByRole("button", { name: "上传舌象" })).toBeEnabled()
  })

  it("well-points page requires consultation id", async () => {
    const user = userEvent.setup()
    renderWithQuery(<PatientWellPointsSelfTestPage />)

    const submitBtn = await screen.findByRole("button", { name: "提交自测" })
    expect(submitBtn).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("consultation_id"), "consult-1")
    expect(await screen.findByRole("button", { name: "提交自测" })).toBeEnabled()
  })
})

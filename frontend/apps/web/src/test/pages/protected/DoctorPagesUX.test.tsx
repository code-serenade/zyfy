import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import DoctorAppointmentsPage from "@/pages/protected/doctor/DoctorAppointments"
import DoctorConsultationsPage from "@/pages/protected/doctor/DoctorConsultations"
import DoctorCoursesPage from "@/pages/protected/doctor/DoctorCourses"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  listDoctorAppointmentsApi: vi.fn(async () => []),
  updateDoctorAppointmentStatusApi: vi.fn(async () => ({})),

  listDoctorCoursesApi: vi.fn(async () => [
    {
      course_id: "course-1",
      patient_id: "patient-001",
      primary_doctor_id: "doctor-1",
      disease_name: "失眠",
      mode: "online",
      status: "ongoing",
      start_date: "2026-04-08",
      end_date: null,
      initial_symptoms: null,
      summary: null,
      created_at: "",
      updated_at: "",
    },
  ]),
  createDoctorCourseApi: vi.fn(async () => ({})),

  listCourseConsultationsApi: vi.fn(async () => []),
  createDoctorConsultationApi: vi.fn(async () => ({})),
  createDoctorPrescriptionApi: vi.fn(async () => ({})),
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

describe("Doctor Pages UX", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
  })

  it("doctor appointments page shows empty state and keeps update disabled without selection", async () => {
    renderWithQuery(<DoctorAppointmentsPage />)

    expect(await screen.findByText("暂无待处理预约记录")).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: "提交状态更新" })).toBeDisabled()
  })

  it("doctor courses page requires patient and disease before submit", async () => {
    const user = userEvent.setup()
    renderWithQuery(<DoctorCoursesPage />)

    const submitButton = await screen.findByRole("button", { name: "提交病程" })
    expect(submitButton).toBeDisabled()

    await user.type(await screen.findByPlaceholderText("patient_id"), "patient-001")
    await user.type(await screen.findByPlaceholderText("disease_name"), "失眠")

    expect(await screen.findByRole("button", { name: "提交病程" })).toBeEnabled()
  })

  it("doctor consultations page gates consultation creation by selected course", async () => {
    const user = userEvent.setup()
    renderWithQuery(<DoctorConsultationsPage />)

    expect(await screen.findByText("请先在步骤 1 选择病程后再查看诊疗记录")).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: "提交诊疗记录" })).toBeDisabled()

    await user.click(await screen.findByRole("button", { name: "选择病程" }))

    expect(await screen.findByRole("button", { name: "提交诊疗记录" })).toBeEnabled()
    expect(await screen.findByRole("button", { name: "提交处方" })).toBeDisabled()
  })
})

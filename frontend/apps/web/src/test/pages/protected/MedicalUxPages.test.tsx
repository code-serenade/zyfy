import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import MedicalAssetsReportsPage from "@/pages/protected/MedicalAssetsReports"
import MedicalAppointmentsPage from "@/pages/protected/medical/MedicalAppointments"
import MedicalCoursesConsultationsPage from "@/pages/protected/medical/MedicalCoursesConsultations"
import MedicalPrescriptionDeliveryPage from "@/pages/protected/medical/MedicalPrescriptionDelivery"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  listDoctorsApi: vi.fn(async () => []),
  getDoctorSchedulesApi: vi.fn(async () => []),
  listPatientAppointmentsApi: vi.fn(async () => []),
  listDoctorAppointmentsApi: vi.fn(async () => []),
  createPatientAppointmentApi: vi.fn(async () => ({})),
  cancelPatientAppointmentApi: vi.fn(async () => ({})),
  updateDoctorAppointmentStatusApi: vi.fn(async () => ({})),

  listPatientCoursesApi: vi.fn(async () => []),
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
  listCourseConsultationsApi: vi.fn(async () => []),
  createDoctorCourseApi: vi.fn(async () => ({})),
  createDoctorConsultationApi: vi.fn(async () => ({})),

  listPatientPrescriptionsApi: vi.fn(async () => []),
  listMedicationPlansApi: vi.fn(async () => []),
  listPatientDeliveryOrdersApi: vi.fn(async () => []),
  createDoctorPrescriptionApi: vi.fn(async () => ({})),
  acceptPatientPrescriptionApi: vi.fn(async () => ({})),
  createMedicationLogApi: vi.fn(async () => ({})),

  listCourseReportsApi: vi.fn(async () => []),
  listTongueImagesApi: vi.fn(async () => []),
  listWellPointsApi: vi.fn(async () => []),
  uploadTongueImageApi: vi.fn(async () => ({})),
  submitWellPointsApi: vi.fn(async () => []),
  uploadReportApi: vi.fn(async () => ({})),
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

describe("Medical UX Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
  })

  it("medical appointments page has disabled actions without selection", async () => {
    renderWithQuery(<MedicalAppointmentsPage />)

    expect(await screen.findByRole("button", { name: "创建预约" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "取消预约" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "更新状态" })).toBeDisabled()
    expect(await screen.findByText("暂无可预约医生")).toBeInTheDocument()
  })

  it("medical courses page enables consultation submission after selecting course", async () => {
    const user = userEvent.setup()
    renderWithQuery(<MedicalCoursesConsultationsPage />)

    expect(await screen.findByRole("button", { name: "提交诊疗记录" })).toBeDisabled()
    await user.click(await screen.findByRole("button", { name: "选择病程" }))
    expect(await screen.findByRole("button", { name: "提交诊疗记录" })).toBeEnabled()
  })

  it("medical prescription delivery page enforces preconditions", async () => {
    const user = userEvent.setup()
    renderWithQuery(<MedicalPrescriptionDeliveryPage />)

    expect(await screen.findByRole("button", { name: "创建处方" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "确认处方" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "提交打卡" })).toBeDisabled()
    expect(await screen.findByText("暂无处方数据")).toBeInTheDocument()

    await user.click(await screen.findByRole("button", { name: "选择病程" }))
    expect(await screen.findByText("当前病程暂无诊疗记录")).toBeInTheDocument()
  })

  it("medical assets reports page keeps upload buttons disabled before selection", async () => {
    renderWithQuery(<MedicalAssetsReportsPage />)

    expect(await screen.findByRole("button", { name: "提交舌象" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "提交自测" })).toBeDisabled()
    expect(await screen.findByRole("button", { name: "上传报告" })).toBeDisabled()
    expect(await screen.findByText("暂无病程数据")).toBeInTheDocument()
  })
})

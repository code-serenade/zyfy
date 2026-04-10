import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import DoctorPatientsListPage from "@/pages/protected/doctor/DoctorPatientsList"
import DoctorPatientDetailPage from "@/pages/protected/doctor/DoctorPatientDetail"
import DoctorDiagnosisPage from "@/pages/protected/doctor/DoctorDiagnosis"
import DoctorPrescriptionPage from "@/pages/protected/doctor/DoctorPrescription"
import DoctorPharmacyManagementPage from "@/pages/protected/doctor/DoctorPharmacyManagement"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  listDoctorAppointmentsApi: vi.fn(async () => [
    {
      appointment_id: "ap-1",
      patient_id: "patient-1",
      doctor_id: "doctor-1",
      mode: "online",
      appointment_date: "2026-04-10",
      appointment_time: "09:00",
      reason: "",
      status: "pending",
      source: "web",
      created_at: "",
      updated_at: "",
    },
  ]),
  listDoctorCoursesApi: vi.fn(async () => [
    {
      course_id: "course-1",
      patient_id: "patient-1",
      primary_doctor_id: "doctor-1",
      disease_name: "失眠",
      mode: "online",
      status: "ongoing",
      start_date: "2026-04-10",
      end_date: null,
      initial_symptoms: null,
      summary: null,
      created_at: "",
      updated_at: "",
    },
  ]),
  listCourseConsultationsApi: vi.fn(async () => []),
  createDoctorConsultationApi: vi.fn(async () => ({})),
  createDoctorPrescriptionApi: vi.fn(async () => ({})),
  listAdminDeliveryOrdersApi: vi.fn(async () => []),
  updateDeliveryStatusApi: vi.fn(async () => ({})),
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

describe("Doctor Prototype Coverage Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "doctor-user-001")
  })

  it("doctor patients list page renders patient rows", async () => {
    renderWithQuery(<DoctorPatientsListPage />)
    expect(await screen.findByText(/patient_id: patient-1/)).toBeInTheDocument()
  })

  it("doctor patient detail page requires patient id", async () => {
    const user = userEvent.setup()
    renderWithQuery(<DoctorPatientDetailPage />)
    expect(await screen.findByText("请输入 patient_id")).toBeInTheDocument()
    await user.type(await screen.findByPlaceholderText("patient_id"), "patient-1")
    expect(await screen.findByText(/ap-1/)).toBeInTheDocument()
  })

  it("doctor diagnosis page requires selected course before submit", async () => {
    renderWithQuery(<DoctorDiagnosisPage />)
    expect(await screen.findByRole("button", { name: "创建初诊记录" })).toBeDisabled()
  })

  it("doctor prescription page requires selected consultation and medicine", async () => {
    renderWithQuery(<DoctorPrescriptionPage />)
    expect(await screen.findByRole("button", { name: "提交处方" })).toBeDisabled()
  })

  it("doctor pharmacy management page shows empty state", async () => {
    renderWithQuery(<DoctorPharmacyManagementPage />)
    expect(await screen.findByText("暂无药房订单")).toBeInTheDocument()
  })
})

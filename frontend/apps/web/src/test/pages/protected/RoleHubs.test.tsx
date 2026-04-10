import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router"
import DoctorHubPage from "@/pages/protected/DoctorHub"
import PatientHubPage from "@/pages/protected/PatientHub"
import DoctorConsultationsPage from "@/pages/protected/doctor/DoctorConsultations"
import PatientCourseReportsPage from "@/pages/protected/patient/PatientCourseReports"

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

vi.mock("@/api", () => ({
  listPatientCoursesApi: vi.fn(async () => [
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
  listCourseReportsApi: vi.fn(async () => [
    {
      report_id: "report-1",
      course_id: "course-1",
      consultation_id: null,
      uploaded_by_user_id: "doctor-user-1",
      report_type: "followup",
      title: "复诊小结",
      content_json: {},
      attachment_url: null,
      report_time: "2026-04-09T10:00:00Z",
      created_at: "",
      updated_at: "",
    },
  ]),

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
  listCourseConsultationsApi: vi.fn(async () => [
    {
      consultation_id: "consult-1",
      course_id: "course-1",
      appointment_id: null,
      patient_id: "patient-001",
      doctor_id: "doctor-1",
      consultation_type: "followup",
      consultation_time: "2026-04-09T10:00:00Z",
      chief_complaint: null,
      present_illness: null,
      past_history: null,
      tongue_exam_text: null,
      pulse_exam_text: null,
      tcm_diagnosis: null,
      syndrome: null,
      treatment_principle: null,
      method: null,
      doctor_notes: null,
      created_at: "",
      updated_at: "",
    },
  ]),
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
  return render(
    <MemoryRouter>
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </MemoryRouter>
  )
}

describe("Role Hubs", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
  })

  it("patient hub shows navigation cards", async () => {
    renderWithQuery(<PatientHubPage />)

    expect(await screen.findByText("患者视图总览")).toBeInTheDocument()
    expect(await screen.findByRole("link", { name: /预约挂号/ })).toHaveAttribute(
      "href",
      "/patient/appointments"
    )
    expect(await screen.findByRole("link", { name: /病程与报告/ })).toHaveAttribute(
      "href",
      "/patient/courses-reports"
    )
  })

  it("doctor hub shows navigation cards", async () => {
    renderWithQuery(<DoctorHubPage />)

    expect(await screen.findByText("医生视图总览")).toBeInTheDocument()
    expect(await screen.findByRole("link", { name: /预约处理/ })).toHaveAttribute(
      "href",
      "/doctor/appointments"
    )
    expect(await screen.findByRole("link", { name: /诊疗开方/ })).toHaveAttribute(
      "href",
      "/doctor/consultations"
    )
  })

  it("doctor consultations page supports selecting course", async () => {
    const user = userEvent.setup()
    renderWithQuery(<DoctorConsultationsPage />)

    expect(await screen.findByText("医生端 - 诊疗与开方")).toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "选择病程" }))
    expect(await screen.findByRole("button", { name: "已选择" })).toBeInTheDocument()
  })

  it("patient course reports page shows reports after selecting course", async () => {
    const user = userEvent.setup()
    renderWithQuery(<PatientCourseReportsPage />)

    expect(await screen.findByText("患者端 - 病程与报告查看")).toBeInTheDocument()
    await user.click(await screen.findByRole("button", { name: "查看报告" }))
    expect(await screen.findByText(/report-1/)).toBeInTheDocument()
  })
})

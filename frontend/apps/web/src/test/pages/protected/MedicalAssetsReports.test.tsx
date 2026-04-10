import type React from "react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import MedicalAssetsReportsPage from "@/pages/protected/MedicalAssetsReports"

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
  listTongueImagesApi: vi.fn(async () => [
    {
      image_id: "img-1",
      consultation_id: "consult-1",
      uploaded_by_user_id: "patient-user-1",
      image_url: "https://example.com/t1.jpg",
      shot_part: "full",
      ai_analysis: null,
      created_at: "",
    },
  ]),
  listWellPointsApi: vi.fn(async () => [
    {
      measurement_id: "wp-1",
      consultation_id: "consult-1",
      patient_id: "patient-001",
      meridian_code: "HT",
      point_name: "少冲",
      side: "left",
      score: 3.5,
      created_at: "",
    },
  ]),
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

describe("Medical Assets Reports Page", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "test-user-001")
  })

  it("renders data after selecting course and consultation", async () => {
    const user = userEvent.setup()
    renderWithQuery(<MedicalAssetsReportsPage />)

    expect(await screen.findByText("就医主链 - 诊疗资料与报告")).toBeInTheDocument()

    await user.click(await screen.findByRole("button", { name: "选择病程" }))
    await user.click(await screen.findByRole("button", { name: "选择诊疗" }))

    expect(await screen.findByText(/report-1/)).toBeInTheDocument()
    expect(await screen.findByText(/img-1/)).toBeInTheDocument()
    expect(await screen.findByText(/HT\/少冲/)).toBeInTheDocument()
  })
})

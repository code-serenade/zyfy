import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router"
import AdminDashboardPage from "@/pages/protected/AdminDashboard"
import AdminDoctorDetailPage from "@/pages/protected/AdminDoctorDetail"
import AdminDoctorsPage from "@/pages/protected/AdminDoctors"
import AdminPatientDetailPage from "@/pages/protected/AdminPatientDetail"
import AdminPatientsPage from "@/pages/protected/AdminPatients"
import AdminRecordDetailPage from "@/pages/protected/AdminRecordDetail"
import AdminRecordsPage from "@/pages/protected/AdminRecords"

const updateAdminDoctorApiMock = vi.hoisted(() => vi.fn(async () => ({})))

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/api", () => ({
  getAdminDashboardStatisticsApi: vi.fn(async () => ({
    total_patients: 10,
    total_doctors: 3,
    active_courses: 6,
    pending_appointments: 2,
    delivery_status_distribution: [
      { status: "created", count: 1 },
      { status: "delivered", count: 5 },
    ],
  })),
  listAdminDoctorsApi: vi.fn(async () => [
    {
      doctor_id: "doctor-1",
      user_id: "u1",
      display_name: "张医生",
      title: "主任",
      specialty: "内科",
      online_enabled: true,
      offline_enabled: true,
      status: "active",
    },
  ]),
  getAdminDoctorDetailApi: vi.fn(async () => ({
    doctor_id: "doctor-1",
    user_id: "u1",
    display_name: "张医生",
    title: "主任",
    specialty: "内科",
    experience_years: 12,
    intro: "擅长睡眠障碍调理",
    phone: "13800000001",
    online_enabled: true,
    offline_enabled: true,
    status: "active",
  })),
  updateAdminDoctorApi: updateAdminDoctorApiMock,

  listAdminPatientsApi: vi.fn(async () => [
    {
      patient_id: "patient-1",
      user_id: "u-p-1",
      display_name: "李患者",
      real_name: "李四",
      gender: "male",
      phone: "13800000000",
      status: "active",
      created_at: "",
      updated_at: "",
    },
  ]),
  getAdminPatientDetailApi: vi.fn(async () => ({
    patient_id: "patient-1",
    user_id: "u-p-1",
    display_name: "李患者",
    real_name: "李四",
    gender: "male",
    phone: "13800000000",
    status: "active",
    created_at: "",
    updated_at: "",
  })),

  listAdminRecordsApi: vi.fn(async () => [
    {
      course_id: "course-1",
      patient_id: "patient-1",
      doctor_id: "doctor-1",
      disease_name: "失眠",
      status: "ongoing",
      start_date: "2026-04-08",
      consultation_count: 2,
      prescription_count: 1,
      updated_at: "",
    },
  ]),
  getAdminRecordDetailApi: vi.fn(async () => ({
    course_id: "course-1",
    patient_id: "patient-1",
    doctor_id: "doctor-1",
    disease_name: "失眠",
    status: "ongoing",
    start_date: "2026-04-08",
    consultation_count: 2,
    prescription_count: 1,
    updated_at: "",
  })),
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

function renderWithRoute(ui: React.ReactElement, path: string, initialEntry: string) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryClientProvider client={client}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>
  )
}

describe("Admin Core Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "admin-user-001")
    updateAdminDoctorApiMock.mockClear()
  })

  it("dashboard page renders statistics", async () => {
    renderWithQuery(<AdminDashboardPage />)

    expect(await screen.findByText("管理后台 - 首页看板")).toBeInTheDocument()
    expect(await screen.findByText("10")).toBeInTheDocument()
    expect(await screen.findByText(/delivered: 5/)).toBeInTheDocument()
    expect((await screen.findByText("药房订单")).closest("a")).toHaveAttribute(
      "href",
      "/admin/pharmacy-orders"
    )
    expect((await screen.findByText("药店订单")).closest("a")).toHaveAttribute(
      "href",
      "/admin/drugstore-orders"
    )
  })

  it("doctors page requires selecting doctor before updating", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminDoctorsPage />)

    expect(await screen.findByRole("button", { name: "提交状态更新" })).toBeDisabled()
    expect(await screen.findByRole("link", { name: "详情页" })).toHaveAttribute(
      "href",
      "/admin/doctors/doctor-1"
    )

    await user.click(await screen.findByRole("button", { name: "选择" }))
    await user.click(await screen.findByRole("button", { name: "提交状态更新" }))

    expect(updateAdminDoctorApiMock).toHaveBeenCalledWith("doctor-1", {
      auth_user_id: "admin-user-001",
      status: "active",
    })
  })

  it("patients page links to patient detail page", async () => {
    renderWithQuery(<AdminPatientsPage />)

    expect(await screen.findByRole("link", { name: "查看详情" })).toHaveAttribute(
      "href",
      "/admin/patients/patient-1"
    )
  })

  it("records page links to record detail page", async () => {
    renderWithQuery(<AdminRecordsPage />)

    expect(await screen.findByRole("link", { name: "查看详情" })).toHaveAttribute(
      "href",
      "/admin/records/course-1"
    )
  })

  it("patient detail page renders detail info", async () => {
    renderWithRoute(
      <AdminPatientDetailPage />,
      "/admin/patients/:patientId",
      "/admin/patients/patient-1"
    )

    expect(await screen.findByText("管理后台 - 患者详情")).toBeInTheDocument()
    expect(await screen.findByText(/patient_id: patient-1/)).toBeInTheDocument()
  })

  it("record detail page renders detail info", async () => {
    renderWithRoute(
      <AdminRecordDetailPage />,
      "/admin/records/:courseId",
      "/admin/records/course-1"
    )

    expect(await screen.findByText("管理后台 - 病案详情")).toBeInTheDocument()
    expect(await screen.findByText(/course_id: course-1/)).toBeInTheDocument()
  })

  it("doctor detail page renders detail info", async () => {
    renderWithRoute(
      <AdminDoctorDetailPage />,
      "/admin/doctors/:doctorId",
      "/admin/doctors/doctor-1"
    )

    expect(await screen.findByText("管理后台 - 医生详情")).toBeInTheDocument()
    expect(await screen.findByText(/doctor_id: doctor-1/)).toBeInTheDocument()
    expect(await screen.findByText(/experience_years: 12/)).toBeInTheDocument()
  })
})

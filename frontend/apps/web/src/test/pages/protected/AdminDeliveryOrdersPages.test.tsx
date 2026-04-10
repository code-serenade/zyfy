import type React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import AdminDrugstoreOrdersPage from "@/pages/protected/AdminDrugstoreOrders"
import AdminPharmacyOrdersPage from "@/pages/protected/AdminPharmacyOrders"

const updateDeliveryStatusApiMock = vi.hoisted(() => vi.fn(async () => ({})))
const exportDeliveryOrdersCsvMock = vi.hoisted(() => vi.fn())
const listAdminDeliveryOrdersApiMock = vi.hoisted(() =>
  vi.fn(async (query: { order_type?: string }) => {
    if (query.order_type === "pharmacy") {
      return [
        {
          order_id: "order-1",
          order_no: "DO123",
          patient_id: "patient-1",
          order_type: "pharmacy",
          status: "processing",
          shipping_address: "成都高新区",
          receiver_name: "张三",
          receiver_phone: "13800000000",
          courier: "SF",
          tracking_no: "SF001",
          created_at: "2026-04-07",
          updated_at: "2026-04-07",
        },
        {
          order_id: "order-2",
          order_no: "DO124",
          patient_id: "patient-2",
          order_type: "pharmacy",
          status: "pending",
          shipping_address: "成都天府新区",
          receiver_name: "李四",
          receiver_phone: "13900000000",
          courier: "JD",
          tracking_no: "JD001",
          created_at: "2026-04-01",
          updated_at: "2026-04-01",
        },
      ]
    }
    return []
  })
)

vi.mock("@workspace/ui-components/stable/toast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock("@/utils/exportCsv", () => ({
  DELIVERY_ORDER_CSV_COLUMNS: [
    { key: "order_id", label: "order_id列" },
    { key: "order_no", label: "order_no列" },
    { key: "order_type", label: "order_type列" },
    { key: "status", label: "status列" },
    { key: "patient_id", label: "patient_id列" },
    { key: "receiver_name", label: "receiver_name列" },
    { key: "receiver_phone", label: "receiver_phone列" },
    { key: "shipping_address", label: "shipping_address列" },
    { key: "courier", label: "courier列" },
    { key: "tracking_no", label: "tracking_no列" },
    { key: "created_at", label: "created_at列" },
    { key: "updated_at", label: "updated_at列" },
  ],
  exportDeliveryOrdersCsv: exportDeliveryOrdersCsvMock,
  buildDeliveryOrdersCsvFileName: vi.fn((prefix: string) => `${prefix}_auto.csv`),
}))

vi.mock("@/api", () => ({
  listAdminDeliveryOrdersApi: listAdminDeliveryOrdersApiMock,
  updateDeliveryStatusApi: updateDeliveryStatusApiMock,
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

describe("Admin Delivery Orders Pages", () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem("zyfy_auth_user_id", "admin-user-001")
    updateDeliveryStatusApiMock.mockClear()
    listAdminDeliveryOrdersApiMock.mockClear()
    exportDeliveryOrdersCsvMock.mockClear()
  })

  it("pharmacy orders page updates status", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    expect(await screen.findByText(/order_no: DO123/)).toBeInTheDocument()

    const shipButtons = await screen.findAllByRole("button", { name: "标记已发货" })
    await user.click(shipButtons[0])

    expect(updateDeliveryStatusApiMock).toHaveBeenCalledWith("order-1", {
      auth_user_id: "admin-user-001",
      status: "shipped",
    })
  })

  it("pharmacy orders page opens detail dialog", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    expect(await screen.findByText(/order_no: DO123/)).toBeInTheDocument()

    const detailButtons = await screen.findAllByRole("button", { name: "查看详情" })
    await user.click(detailButtons[0])

    expect(await screen.findByText("药房订单详情")).toBeInTheDocument()
    expect(await screen.findByText(/order_id: order-1/)).toBeInTheDocument()
  })

  it("pharmacy orders page passes date range filters", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)

    await user.clear(await screen.findByPlaceholderText("date_from(YYYY-MM-DD)"))
    await user.type(await screen.findByPlaceholderText("date_from(YYYY-MM-DD)"), "2026-04-01")
    await user.clear(await screen.findByPlaceholderText("date_to(YYYY-MM-DD)"))
    await user.type(await screen.findByPlaceholderText("date_to(YYYY-MM-DD)"), "2026-04-30")

    expect(listAdminDeliveryOrdersApiMock).toHaveBeenCalledWith(
      expect.objectContaining({
        order_type: "pharmacy",
        date_from: "2026-04-01",
        date_to: "2026-04-30",
      })
    )
  })


  it("pharmacy orders quick status filter updates query", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)
    await user.click(await screen.findByRole("button", { name: "shipped" }))

    expect(listAdminDeliveryOrdersApiMock).toHaveBeenCalledWith(
      expect.objectContaining({
        order_type: "pharmacy",
        status: "shipped",
      })
    )
  })

  it("pharmacy orders clear filters resets query fields", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)

    await user.type(await screen.findByPlaceholderText("status(可选)"), "processing")
    await user.type(await screen.findByPlaceholderText("keyword(可选)"), "abc")
    await user.click(await screen.findByRole("button", { name: "清空筛选" }))

    expect(listAdminDeliveryOrdersApiMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        order_type: "pharmacy",
        status: undefined,
        keyword: undefined,
        date_from: undefined,
        date_to: undefined,
      })
    )
  })

  it("pharmacy orders quick range buttons set date filters", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)

    await user.click(await screen.findByRole("button", { name: "最近7天" }))

    expect(listAdminDeliveryOrdersApiMock).toHaveBeenCalledWith(
      expect.objectContaining({
        order_type: "pharmacy",
        date_from: expect.any(String),
        date_to: expect.any(String),
      })
    )
  })

  it("pharmacy orders page supports local sort toggling", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    expect(await screen.findByText(/总条数: 2/)).toBeInTheDocument()

    const initialRows = await screen.findAllByText(/order_no: DO12[34]/)
    expect(initialRows[0]).toHaveTextContent("order_no: DO123")

    await user.click(await screen.findByRole("button", { name: "按时间升序" }))

    const sortedRows = await screen.findAllByText(/order_no: DO12[34]/)
    expect(sortedRows[0]).toHaveTextContent("order_no: DO124")
  })
  it("pharmacy orders export csv uses current sorted rows", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)
    await user.click(await screen.findByRole("button", { name: "按时间升序" }))
    await user.click(await screen.findByRole("button", { name: "导出CSV" }))
    expect(exportDeliveryOrdersCsvMock).not.toHaveBeenCalled()
    const filenameInput = await screen.findByPlaceholderText("导出文件名")
    await user.clear(filenameInput)
    await user.type(filenameInput, "custom_export")
    await user.click(await screen.findByRole("button", { name: "确认导出" }))

    expect(exportDeliveryOrdersCsvMock).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ order_no: "DO124" }),
        expect.objectContaining({ order_no: "DO123" }),
      ]),
      "admin_pharmacy_orders",
      expect.objectContaining({
        columns: expect.arrayContaining(["order_no", "created_at"]),
        filename: "custom_export",
      })
    )
  })


  it("pharmacy export supports column toggling", async () => {
    const user = userEvent.setup()
    renderWithQuery(<AdminPharmacyOrdersPage />)

    await screen.findByText(/order_no: DO123/)
    await user.click(await screen.findByRole("button", { name: "tracking_no列" }))
    await user.click(await screen.findByRole("button", { name: "导出CSV" }))
    await user.click(await screen.findByRole("button", { name: "确认导出" }))

    expect(exportDeliveryOrdersCsvMock).toHaveBeenLastCalledWith(
      expect.any(Array),
      "admin_pharmacy_orders",
      expect.objectContaining({
        columns: expect.not.arrayContaining(["tracking_no"]),
      })
    )
  })

  it("drugstore export button is disabled when no data", async () => {
    renderWithQuery(<AdminDrugstoreOrdersPage />)

    const exportBtn = await screen.findByRole("button", { name: "导出CSV" })
    expect(exportBtn).toBeDisabled()
  })

  it("drugstore orders page shows empty state", async () => {
    renderWithQuery(<AdminDrugstoreOrdersPage />)

    expect(await screen.findByText("暂无药店订单")).toBeInTheDocument()
  })
})

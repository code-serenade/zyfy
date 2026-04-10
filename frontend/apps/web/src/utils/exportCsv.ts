import type { DeliveryOrderItem } from "@/api"

export type DeliveryOrderCsvColumn =
  | "order_id"
  | "order_no"
  | "order_type"
  | "status"
  | "patient_id"
  | "receiver_name"
  | "receiver_phone"
  | "shipping_address"
  | "courier"
  | "tracking_no"
  | "created_at"
  | "updated_at"

export const DELIVERY_ORDER_CSV_COLUMNS: Array<{ key: DeliveryOrderCsvColumn; label: string }> = [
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
]

export interface ExportDeliveryOrdersCsvOptions {
  columns?: DeliveryOrderCsvColumn[]
  filenameTags?: string[]
  filename?: string
}

function escapeCsvCell(value: string) {
  const escaped = value.replace(/"/g, '""')
  return `"${escaped}"`
}

function formatFileTime(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  const hh = String(date.getHours()).padStart(2, "0")
  const mm = String(date.getMinutes()).padStart(2, "0")
  const ss = String(date.getSeconds()).padStart(2, "0")
  return `${y}${m}${d}_${hh}${mm}${ss}`
}

function sanitizeFilenamePart(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-")
}

export function buildDeliveryOrdersCsvFileName(prefix: string, tags: string[]) {
  const cleanTags = tags.map(sanitizeFilenamePart).filter(Boolean)
  const suffix = cleanTags.length > 0 ? `_${cleanTags.join("_")}` : ""
  return `${prefix}${suffix}_${formatFileTime(new Date())}.csv`
}

function toCellValue(order: DeliveryOrderItem, key: DeliveryOrderCsvColumn) {
  const val = order[key]
  if (val === null || val === undefined) {
    return ""
  }
  return String(val)
}

export function exportDeliveryOrdersCsv(
  orders: DeliveryOrderItem[],
  prefix: string,
  options?: ExportDeliveryOrdersCsvOptions
) {
  const columns =
    options?.columns && options.columns.length > 0
      ? options.columns
      : DELIVERY_ORDER_CSV_COLUMNS.map((item) => item.key)

  const headerLabelMap = new Map(DELIVERY_ORDER_CSV_COLUMNS.map((item) => [item.key, item.key]))
  const headers = columns.map((key) => headerLabelMap.get(key) || key)

  const rows = orders.map((order) => columns.map((key) => toCellValue(order, key)))

  const content = [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(","))
    .join("\n")

  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  const customName = options?.filename?.trim()
  if (customName) {
    const safe = sanitizeFilenamePart(customName.replace(/\.csv$/i, ""))
    link.download = `${safe || prefix}.csv`
  } else {
    link.download = buildDeliveryOrdersCsvFileName(prefix, options?.filenameTags ?? [])
  }
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

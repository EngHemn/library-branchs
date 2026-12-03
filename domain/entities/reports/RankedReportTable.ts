import type { ReportCategory } from "@/domain/entities/reports/ReportCategory"

export type RankedReportTableKind =
  | "salesByBook"
  | "inventoryAvailable"
  | "inventoryUnavailable"
  | "ordersByBook"
  | "groupPerformance"
  | "lowStockBooks"
  | "shelfSales"
  | "shelfBookings"
  | "billsByCompany"
  | "memberActivity"
  | "authorOrders"
  | "authorSales"
  | "authorBookings"
  | "translatorOrders"
  | "translatorSales"
  | "translatorBookings"
  | "bookingsByBook"
  | "bookingsByCategory"
  | "bookingsByAuthor"
  | "bookingsByTranslator"
  | "needRequests"
  | "bookActivity"

export type RankedReportView = "orders" | "sales" | "bookings"

export type RankedReportColumnKey =
  | "title"
  | "author"
  | "translator"
  | "category"
  | "isbn"
  | "branch"
  | "name"
  | "code"
  | "company"
  | "membershipNumber"
  | "status"
  | "unitsSold"
  | "revenue"
  | "transactions"
  | "currentStock"
  | "reservedStock"
  | "availableStock"
  | "minStock"
  | "shortage"
  | "orderCount"
  | "unitsOrdered"
  | "orderValue"
  | "bookCount"
  | "shelfQuantity"
  | "topBook"
  | "bookingCount"
  | "activeBookings"
  | "returnedBookings"
  | "overdueBookings"
  | "cancelledBookings"
  | "billCount"
  | "totalAmount"
  | "productCount"
  | "lastDate"
  | "date"
  | "registeredAt"
  | "totalBookings"
  | "lateReturns"
  | "branchesUsed"
  | "quantity"
  | "priority"
  | "requestedBy"

export type RankedReportColumnFormat =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "status"
  | "priority"

export type RankedReportStatus =
  | "inStock"
  | "lowStock"
  | "outOfStock"
  | "active"
  | "inactive"
  | "suspended"
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "ordered"
  | "received"
  | "completed"

export type RankedReportPriority = "low" | "medium" | "high" | "critical"

export type RankedReportCellValue = string | number

const rankedReportStatuses: RankedReportStatus[] = [
  "inStock",
  "lowStock",
  "outOfStock",
  "active",
  "inactive",
  "suspended",
  "draft",
  "pending",
  "approved",
  "rejected",
  "ordered",
  "received",
  "completed",
]

const rankedReportPriorities: RankedReportPriority[] = [
  "low",
  "medium",
  "high",
  "critical",
]

export function isRankedReportPriority(
  value: RankedReportCellValue
): value is RankedReportPriority {
  return rankedReportPriorities.some((priority) => priority === value)
}

export function isRankedReportStatus(
  value: RankedReportCellValue
): value is RankedReportStatus {
  return rankedReportStatuses.some((status) => status === value)
}

export type RankedReportCells = Partial<
  Record<RankedReportColumnKey, RankedReportCellValue>
>

export type RankedReportColumn = {
  key: RankedReportColumnKey
  format: RankedReportColumnFormat
}

export type RankedReportDetailKind =
  | "groupBooks"
  | "shelfBooks"
  | "authorBooks"
  | "translatorBooks"
  | "companyBills"

export type RankedReportDetail = {
  kind: RankedReportDetailKind
  columns: RankedReportColumn[]
  rows: RankedReportCells[]
}

export type RankedReportRow = {
  id: string
  cells: RankedReportCells
  rankValue: number
  detail: RankedReportDetail | null
}

export type RankedReportTable = {
  id: string
  kind: RankedReportTableKind
  category: ReportCategory
  view: RankedReportView | null
  labelColumn: RankedReportColumnKey
  rankColumn: RankedReportColumnKey
  columns: RankedReportColumn[]
  rows: RankedReportRow[]
}

export type RankDirection = "desc" | "asc"

export type RankExtremes = {
  highest: RankedReportRow
  lowest: RankedReportRow
}

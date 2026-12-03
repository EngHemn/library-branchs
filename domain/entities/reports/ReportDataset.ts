export type ReportCatalogBook = {
  title: string
  author: string
  translator: string | null
  category: string
  isbn: string
}

export type ReportSaleLine = {
  saleId: string
  branchId: string
  title: string
  quantity: number
  revenue: number
  soldAt: string
}

export type ReportOrderLine = {
  orderId: string
  branchId: string
  title: string
  quantity: number
  amount: number
  orderedAt: string
}

export type ReportBookingStatus =
  | "reserved"
  | "borrowed"
  | "returned"
  | "overdue"
  | "cancelled"

export type ReportBookingLine = {
  bookingId: string
  branchId: string
  title: string
  status: ReportBookingStatus
  bookedAt: string
}

export type ReportGroupSaleLine = {
  title: string
  quantity: number
  revenue: number
  soldAt: string
}

export type ReportGroupRecord = {
  groupId: string
  name: string
  branchId: string
  bookTitles: string[]
  sales: ReportGroupSaleLine[]
}

export type ReportShelfBook = {
  title: string
  quantity: number
}

export type ReportShelfRecord = {
  shelfId: string
  name: string
  code: string
  branchId: string
  branchName: string
  books: ReportShelfBook[]
}

export type ReportStockRecord = {
  stockId: string
  branchId: string
  branchName: string
  title: string
  isbn: string
  category: string
  currentStock: number
  reservedStock: number
  availableStock: number
  minStock: number
}

export type ReportLowStockRecord = {
  alertId: string
  branchId: string
  branchName: string
  title: string
  isbn: string
  currentStock: number
  minStock: number
  shortage: number
  raisedAt: string
}

export type ReportBillRecord = {
  billId: string
  branchId: string
  branchName: string
  companyName: string
  amount: number
  productCount: number
  billedAt: string
}

export type ReportMemberStatus = "active" | "inactive" | "suspended"

export type ReportMemberRecord = {
  memberId: string
  name: string
  membershipNumber: string
  branchId: string
  status: ReportMemberStatus
  registeredAt: string
  activeBookings: number
  totalBookings: number
  lateReturns: number
  branchesUsed: number
}

export type ReportNeedStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "ordered"
  | "received"
  | "completed"

export type ReportNeedPriority = "low" | "medium" | "high" | "critical"

export type ReportNeedRecord = {
  needId: string
  name: string
  category: string
  branchId: string
  branchName: string
  requestedBy: string
  quantity: number
  priority: ReportNeedPriority
  status: ReportNeedStatus
  requestedAt: string
}

export type ReportDataset = {
  catalog: ReportCatalogBook[]
  sales: ReportSaleLine[]
  orders: ReportOrderLine[]
  bookings: ReportBookingLine[]
  groups: ReportGroupRecord[]
  shelves: ReportShelfRecord[]
  stock: ReportStockRecord[]
  lowStock: ReportLowStockRecord[]
  bills: ReportBillRecord[]
  members: ReportMemberRecord[]
  needs: ReportNeedRecord[]
}

export type ReportScope = {
  branchIds: string[] | null
  dateFrom: string
  dateTo: string
}

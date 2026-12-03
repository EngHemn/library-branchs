import type {
  ReportDataset,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportRow,
  RankedReportTable,
} from "@/domain/entities/reports/RankedReportTable"
import { countBookings } from "@/domain/services/reports/buildBookActivityTables"
import {
  groupReportItems,
  isInReportScope,
  normalizeReportTitle,
  sumReportValues,
  type ReportBookIndex,
} from "@/domain/services/reports/reportScope"

export function buildNeedRequestsTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.needs
    .filter((need) => isInReportScope(scope, need.branchId, need.requestedAt))
    .map((need) => ({
      id: need.needId,
      cells: {
        code: need.needId,
        name: need.name,
        category: need.category,
        branch: need.branchName,
        requestedBy: need.requestedBy,
        quantity: need.quantity,
        priority: need.priority,
        status: need.status,
        date: need.requestedAt,
      },
      rankValue: need.quantity,
      detail: null,
    }))

  return {
    id: "needRequests",
    kind: "needRequests",
    category: "needs",
    view: null,
    labelColumn: "name",
    rankColumn: "quantity",
    columns: [
      { key: "code", format: "text" },
      { key: "name", format: "text" },
      { key: "category", format: "text" },
      { key: "branch", format: "text" },
      { key: "requestedBy", format: "text" },
      { key: "quantity", format: "number" },
      { key: "priority", format: "priority" },
      { key: "status", format: "status" },
      { key: "date", format: "date" },
    ],
    rows,
  }
}

export function buildBookActivityTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex
): RankedReportTable {
  const keyOf = (line: { title: string }) => normalizeReportTitle(line.title)
  const sales = groupReportItems(
    dataset.sales.filter((line) => isInReportScope(scope, line.branchId, line.soldAt)),
    keyOf
  )
  const orders = groupReportItems(
    dataset.orders.filter((line) =>
      isInReportScope(scope, line.branchId, line.orderedAt)
    ),
    keyOf
  )
  const bookings = groupReportItems(
    dataset.bookings.filter((line) =>
      isInReportScope(scope, line.branchId, line.bookedAt)
    ),
    keyOf
  )

  const titles = new Map<string, string>()
  for (const source of [dataset.catalog, ...sales.values(), ...orders.values(), ...bookings.values()]) {
    for (const item of source) {
      const key = normalizeReportTitle(item.title)
      if (!titles.has(key)) titles.set(key, item.title)
    }
  }

  const rows: RankedReportRow[] = [...titles.entries()].map(([key, title]) => {
    const book = index.resolve(title)
    const saleLines = sales.get(key) ?? []
    const orderLines = orders.get(key) ?? []
    const unitsSold = sumReportValues(saleLines, (line) => line.quantity)

    return {
      id: key,
      cells: {
        title,
        author: book.author,
        translator: book.translator ?? "",
        category: book.category,
        isbn: book.isbn,
        unitsSold,
        revenue: sumReportValues(saleLines, (line) => line.revenue),
        orderCount: new Set(orderLines.map((line) => line.orderId)).size,
        bookingCount: countBookings(bookings.get(key) ?? []).bookingCount,
      },
      rankValue: unitsSold,
      detail: null,
    }
  })

  return {
    id: "bookActivity",
    kind: "bookActivity",
    category: "books",
    view: null,
    labelColumn: "title",
    rankColumn: "unitsSold",
    columns: [
      { key: "title", format: "text" },
      { key: "author", format: "text" },
      { key: "translator", format: "text" },
      { key: "category", format: "text" },
      { key: "isbn", format: "text" },
      { key: "unitsSold", format: "number" },
      { key: "revenue", format: "currency" },
      { key: "orderCount", format: "number" },
      { key: "bookingCount", format: "number" },
    ],
    rows,
  }
}

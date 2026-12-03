import type {
  ReportBookingLine,
  ReportDataset,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportRow,
  RankedReportTable,
} from "@/domain/entities/reports/RankedReportTable"
import {
  groupReportItems,
  isBranchInReportScope,
  isInReportScope,
  normalizeReportTitle,
  sumReportValues,
  type ReportBookIndex,
} from "@/domain/services/reports/reportScope"

type BookingCounts = {
  bookingCount: number
  activeBookings: number
  returnedBookings: number
  overdueBookings: number
  cancelledBookings: number
}

export function countBookings(lines: ReportBookingLine[]): BookingCounts {
  return {
    bookingCount: lines.length,
    activeBookings: lines.filter(
      (line) => line.status === "reserved" || line.status === "borrowed"
    ).length,
    returnedBookings: lines.filter((line) => line.status === "returned").length,
    overdueBookings: lines.filter((line) => line.status === "overdue").length,
    cancelledBookings: lines.filter((line) => line.status === "cancelled").length,
  }
}

function stockedTitles(dataset: ReportDataset, scope: ReportScope): string[] {
  return dataset.stock
    .filter((record) => isBranchInReportScope(scope, record.branchId))
    .map((record) => record.title)
}

function withTitles<T>(
  grouped: Map<string, T[]>,
  titles: string[]
): Map<string, T[]> {
  const result = new Map(grouped)
  for (const title of titles) {
    const key = normalizeReportTitle(title)
    if (!result.has(key)) {
      result.set(key, [])
    }
  }
  return result
}

function firstTitle(lines: { title: string }[], fallbackKey: string, index: ReportBookIndex): string {
  return lines[0]?.title ?? index.resolve(fallbackKey).title
}

export function buildSalesByBookTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex
): RankedReportTable {
  const lines = dataset.sales.filter((line) =>
    isInReportScope(scope, line.branchId, line.soldAt)
  )
  const titleByKey = new Map(
    dataset.stock.map((record) => [normalizeReportTitle(record.title), record.title])
  )
  const grouped = withTitles(
    groupReportItems(lines, (line) => normalizeReportTitle(line.title)),
    stockedTitles(dataset, scope)
  )

  const rows: RankedReportRow[] = [...grouped.entries()].map(([key, bookLines]) => {
    const title = bookLines[0]?.title ?? titleByKey.get(key) ?? key
    const book = index.resolve(title)
    const unitsSold = sumReportValues(bookLines, (line) => line.quantity)

    return {
      id: key,
      cells: {
        title,
        author: book.author,
        category: book.category,
        transactions: new Set(bookLines.map((line) => line.saleId)).size,
        unitsSold,
        revenue: sumReportValues(bookLines, (line) => line.revenue),
      },
      rankValue: unitsSold,
      detail: null,
    }
  })

  return {
    id: "salesByBook",
    kind: "salesByBook",
    category: "sales",
    view: null,
    labelColumn: "title",
    rankColumn: "unitsSold",
    columns: [
      { key: "title", format: "text" },
      { key: "author", format: "text" },
      { key: "category", format: "text" },
      { key: "transactions", format: "number" },
      { key: "unitsSold", format: "number" },
      { key: "revenue", format: "currency" },
    ],
    rows,
  }
}

export function buildOrdersByBookTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex
): RankedReportTable {
  const lines = dataset.orders.filter((line) =>
    isInReportScope(scope, line.branchId, line.orderedAt)
  )
  const grouped = groupReportItems(lines, (line) => normalizeReportTitle(line.title))

  const rows: RankedReportRow[] = [...grouped.entries()].map(([key, bookLines]) => {
    const title = firstTitle(bookLines, key, index)
    const book = index.resolve(title)
    const orderCount = new Set(bookLines.map((line) => line.orderId)).size

    return {
      id: key,
      cells: {
        title,
        author: book.author,
        category: book.category,
        orderCount,
        unitsOrdered: sumReportValues(bookLines, (line) => line.quantity),
        orderValue: sumReportValues(bookLines, (line) => line.amount),
      },
      rankValue: orderCount,
      detail: null,
    }
  })

  return {
    id: "ordersByBook",
    kind: "ordersByBook",
    category: "orders",
    view: null,
    labelColumn: "title",
    rankColumn: "orderCount",
    columns: [
      { key: "title", format: "text" },
      { key: "author", format: "text" },
      { key: "category", format: "text" },
      { key: "orderCount", format: "number" },
      { key: "unitsOrdered", format: "number" },
      { key: "orderValue", format: "currency" },
    ],
    rows,
  }
}

function scopedBookings(dataset: ReportDataset, scope: ReportScope): ReportBookingLine[] {
  return dataset.bookings.filter((line) =>
    isInReportScope(scope, line.branchId, line.bookedAt)
  )
}

export function buildBookingsByBookTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex
): RankedReportTable {
  const grouped = groupReportItems(scopedBookings(dataset, scope), (line) =>
    normalizeReportTitle(line.title)
  )

  const rows: RankedReportRow[] = [...grouped.entries()].map(([key, lines]) => {
    const title = firstTitle(lines, key, index)
    const book = index.resolve(title)
    const counts = countBookings(lines)

    return {
      id: key,
      cells: {
        title,
        author: book.author,
        translator: book.translator ?? "",
        category: book.category,
        ...counts,
      },
      rankValue: counts.bookingCount,
      detail: null,
    }
  })

  return {
    id: "bookingsByBook",
    kind: "bookingsByBook",
    category: "bookings",
    view: null,
    labelColumn: "title",
    rankColumn: "bookingCount",
    columns: [
      { key: "title", format: "text" },
      { key: "author", format: "text" },
      { key: "translator", format: "text" },
      { key: "category", format: "text" },
      { key: "bookingCount", format: "number" },
      { key: "activeBookings", format: "number" },
      { key: "returnedBookings", format: "number" },
      { key: "overdueBookings", format: "number" },
      { key: "cancelledBookings", format: "number" },
    ],
    rows,
  }
}

type BookingDimension = "category" | "author" | "translator"

const bookingDimensionKinds = {
  category: "bookingsByCategory",
  author: "bookingsByAuthor",
  translator: "bookingsByTranslator",
} as const

export function buildBookingsByDimensionTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex,
  dimension: BookingDimension
): RankedReportTable {
  const lines = scopedBookings(dataset, scope)
    .map((line) => ({ line, value: index.resolve(line.title)[dimension] ?? "" }))
    .filter((entry) => entry.value !== "")

  const grouped = groupReportItems(lines, (entry) => entry.value)

  const rows: RankedReportRow[] = [...grouped.entries()].map(([value, entries]) => {
    const counts = countBookings(entries.map((entry) => entry.line))

    return {
      id: value,
      cells: {
        name: value,
        bookCount: new Set(
          entries.map((entry) => normalizeReportTitle(entry.line.title))
        ).size,
        bookingCount: counts.bookingCount,
        activeBookings: counts.activeBookings,
        returnedBookings: counts.returnedBookings,
        overdueBookings: counts.overdueBookings,
      },
      rankValue: counts.bookingCount,
      detail: null,
    }
  })

  const kind = bookingDimensionKinds[dimension]

  return {
    id: kind,
    kind,
    category: "bookings",
    view: null,
    labelColumn: "name",
    rankColumn: "bookingCount",
    columns: [
      { key: "name", format: "text" },
      { key: "bookCount", format: "number" },
      { key: "bookingCount", format: "number" },
      { key: "activeBookings", format: "number" },
      { key: "returnedBookings", format: "number" },
      { key: "overdueBookings", format: "number" },
    ],
    rows,
  }
}

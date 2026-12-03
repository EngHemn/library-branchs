import type {
  ReportDataset,
  ReportScope,
  ReportShelfRecord,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportCells,
  RankedReportRow,
  RankedReportTable,
} from "@/domain/entities/reports/RankedReportTable"
import { countBookings } from "@/domain/services/reports/buildBookActivityTables"
import {
  groupReportItems,
  isBranchInReportScope,
  isDateInReportScope,
  isInReportScope,
  normalizeReportTitle,
  sumReportValues,
  type ReportBookIndex,
} from "@/domain/services/reports/reportScope"

function topTitle(rows: RankedReportCells[], metric: "unitsSold" | "bookingCount"): string {
  const best = rows.reduce<RankedReportCells | null>((current, row) => {
    const value = Number(row[metric] ?? 0)
    if (value <= 0) return current
    if (!current || value > Number(current[metric] ?? 0)) return row
    return current
  }, null)

  return best ? String(best.title ?? "") : ""
}

export function buildGroupPerformanceTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.groups
    .filter((group) => isBranchInReportScope(scope, group.branchId))
    .map((group) => {
      const sales = group.sales.filter((line) => isDateInReportScope(scope, line.soldAt))
      const salesByTitle = groupReportItems(sales, (line) => normalizeReportTitle(line.title))
      const titles = new Map<string, string>()
      for (const title of group.bookTitles) titles.set(normalizeReportTitle(title), title)
      for (const line of sales) titles.set(normalizeReportTitle(line.title), line.title)

      const bookRows: RankedReportCells[] = [...titles.entries()]
        .map(([key, title]) => {
          const lines = salesByTitle.get(key) ?? []
          const book = index.resolve(title)
          return {
            title,
            author: book.author,
            category: book.category,
            unitsSold: sumReportValues(lines, (line) => line.quantity),
            revenue: sumReportValues(lines, (line) => line.revenue),
          }
        })
        .sort((left, right) => Number(right.unitsSold) - Number(left.unitsSold))

      const unitsSold = sumReportValues(sales, (line) => line.quantity)

      return {
        id: group.groupId,
        cells: {
          name: group.name,
          bookCount: titles.size,
          unitsSold,
          revenue: sumReportValues(sales, (line) => line.revenue),
          topBook: topTitle(bookRows, "unitsSold"),
        },
        rankValue: unitsSold,
        detail: {
          kind: "groupBooks",
          columns: [
            { key: "title", format: "text" },
            { key: "author", format: "text" },
            { key: "category", format: "text" },
            { key: "unitsSold", format: "number" },
            { key: "revenue", format: "currency" },
          ],
          rows: bookRows,
        },
      }
    })

  return {
    id: "groupPerformance",
    kind: "groupPerformance",
    category: "groups",
    view: null,
    labelColumn: "name",
    rankColumn: "unitsSold",
    columns: [
      { key: "name", format: "text" },
      { key: "bookCount", format: "number" },
      { key: "unitsSold", format: "number" },
      { key: "revenue", format: "currency" },
      { key: "topBook", format: "text" },
    ],
    rows,
  }
}

function shelfTitles(shelf: ReportShelfRecord): Map<string, { title: string; quantity: number }> {
  const titles = new Map<string, { title: string; quantity: number }>()
  for (const book of shelf.books) {
    const key = normalizeReportTitle(book.title)
    const current = titles.get(key)
    titles.set(key, {
      title: current?.title ?? book.title,
      quantity: (current?.quantity ?? 0) + book.quantity,
    })
  }
  return titles
}

export function buildShelfSalesTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.shelves
    .filter((shelf) => isBranchInReportScope(scope, shelf.branchId))
    .map((shelf) => {
      const titles = shelfTitles(shelf)
      const sales = dataset.sales.filter(
        (line) =>
          line.branchId === shelf.branchId &&
          isInReportScope(scope, line.branchId, line.soldAt) &&
          titles.has(normalizeReportTitle(line.title))
      )
      const salesByTitle = groupReportItems(sales, (line) => normalizeReportTitle(line.title))

      const bookRows: RankedReportCells[] = [...titles.entries()]
        .map(([key, book]) => {
          const lines = salesByTitle.get(key) ?? []
          return {
            title: book.title,
            shelfQuantity: book.quantity,
            unitsSold: sumReportValues(lines, (line) => line.quantity),
            revenue: sumReportValues(lines, (line) => line.revenue),
          }
        })
        .sort((left, right) => Number(right.unitsSold) - Number(left.unitsSold))

      const unitsSold = sumReportValues(sales, (line) => line.quantity)

      return {
        id: shelf.shelfId,
        cells: {
          name: shelf.name,
          code: shelf.code,
          branch: shelf.branchName,
          bookCount: titles.size,
          unitsSold,
          revenue: sumReportValues(sales, (line) => line.revenue),
          topBook: topTitle(bookRows, "unitsSold"),
        },
        rankValue: unitsSold,
        detail: {
          kind: "shelfBooks",
          columns: [
            { key: "title", format: "text" },
            { key: "shelfQuantity", format: "number" },
            { key: "unitsSold", format: "number" },
            { key: "revenue", format: "currency" },
          ],
          rows: bookRows,
        },
      }
    })

  return {
    id: "shelfSales",
    kind: "shelfSales",
    category: "shelf",
    view: "sales",
    labelColumn: "name",
    rankColumn: "unitsSold",
    columns: [
      { key: "name", format: "text" },
      { key: "code", format: "text" },
      { key: "branch", format: "text" },
      { key: "bookCount", format: "number" },
      { key: "unitsSold", format: "number" },
      { key: "revenue", format: "currency" },
      { key: "topBook", format: "text" },
    ],
    rows,
  }
}

export function buildShelfBookingsTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.shelves
    .filter((shelf) => isBranchInReportScope(scope, shelf.branchId))
    .map((shelf) => {
      const titles = shelfTitles(shelf)
      const bookings = dataset.bookings.filter(
        (line) =>
          line.branchId === shelf.branchId &&
          isInReportScope(scope, line.branchId, line.bookedAt) &&
          titles.has(normalizeReportTitle(line.title))
      )
      const bookingsByTitle = groupReportItems(bookings, (line) =>
        normalizeReportTitle(line.title)
      )

      const bookRows: RankedReportCells[] = [...titles.entries()]
        .map(([key, book]) => {
          const counts = countBookings(bookingsByTitle.get(key) ?? [])
          return {
            title: book.title,
            shelfQuantity: book.quantity,
            bookingCount: counts.bookingCount,
            activeBookings: counts.activeBookings,
          }
        })
        .sort((left, right) => Number(right.bookingCount) - Number(left.bookingCount))

      const counts = countBookings(bookings)

      return {
        id: shelf.shelfId,
        cells: {
          name: shelf.name,
          code: shelf.code,
          branch: shelf.branchName,
          bookCount: titles.size,
          bookingCount: counts.bookingCount,
          activeBookings: counts.activeBookings,
          topBook: topTitle(bookRows, "bookingCount"),
        },
        rankValue: counts.bookingCount,
        detail: {
          kind: "shelfBooks",
          columns: [
            { key: "title", format: "text" },
            { key: "shelfQuantity", format: "number" },
            { key: "bookingCount", format: "number" },
            { key: "activeBookings", format: "number" },
          ],
          rows: bookRows,
        },
      }
    })

  return {
    id: "shelfBookings",
    kind: "shelfBookings",
    category: "shelf",
    view: "bookings",
    labelColumn: "name",
    rankColumn: "bookingCount",
    columns: [
      { key: "name", format: "text" },
      { key: "code", format: "text" },
      { key: "branch", format: "text" },
      { key: "bookCount", format: "number" },
      { key: "bookingCount", format: "number" },
      { key: "activeBookings", format: "number" },
      { key: "topBook", format: "text" },
    ],
    rows,
  }
}

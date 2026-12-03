import type {
  ReportDataset,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportColumn,
  RankedReportColumnKey,
  RankedReportRow,
  RankedReportTable,
  RankedReportTableKind,
  RankedReportView,
} from "@/domain/entities/reports/RankedReportTable"
import {
  groupReportItems,
  isInReportScope,
  normalizeReportTitle,
  sumReportValues,
  type ReportBookIndex,
} from "@/domain/services/reports/reportScope"

type Contributor = "author" | "translator"

type ActivityLine = {
  title: string
  quantity: number
  value: number
}

type ViewDefinition = {
  quantityKey: RankedReportColumnKey
  valueKey: RankedReportColumnKey | null
}

const viewDefinitions: Record<RankedReportView, ViewDefinition> = {
  orders: { quantityKey: "unitsOrdered", valueKey: "orderValue" },
  sales: { quantityKey: "unitsSold", valueKey: "revenue" },
  bookings: { quantityKey: "bookingCount", valueKey: null },
}

const tableKinds: Record<Contributor, Record<RankedReportView, RankedReportTableKind>> = {
  author: {
    orders: "authorOrders",
    sales: "authorSales",
    bookings: "authorBookings",
  },
  translator: {
    orders: "translatorOrders",
    sales: "translatorSales",
    bookings: "translatorBookings",
  },
}

function activityLines(
  dataset: ReportDataset,
  scope: ReportScope,
  view: RankedReportView
): ActivityLine[] {
  if (view === "orders") {
    return dataset.orders
      .filter((line) => isInReportScope(scope, line.branchId, line.orderedAt))
      .map((line) => ({ title: line.title, quantity: line.quantity, value: line.amount }))
  }

  if (view === "sales") {
    return dataset.sales
      .filter((line) => isInReportScope(scope, line.branchId, line.soldAt))
      .map((line) => ({ title: line.title, quantity: line.quantity, value: line.revenue }))
  }

  return dataset.bookings
    .filter((line) => isInReportScope(scope, line.branchId, line.bookedAt))
    .map((line) => ({ title: line.title, quantity: 1, value: 0 }))
}

function metricColumns(definition: ViewDefinition): RankedReportColumn[] {
  const columns: RankedReportColumn[] = [
    { key: definition.quantityKey, format: "number" },
  ]
  if (definition.valueKey) {
    columns.push({ key: definition.valueKey, format: "currency" })
  }
  return columns
}

function buildBookDetailRows(
  lines: ActivityLine[],
  definition: ViewDefinition,
  index: ReportBookIndex
): RankedReportRow["cells"][] {
  const byBook = groupReportItems(lines, (line) => normalizeReportTitle(line.title))

  return [...byBook.values()]
    .map((bookLines) => {
      const book = index.resolve(bookLines[0].title)
      const cells: RankedReportRow["cells"] = {
        title: bookLines[0].title,
        category: book.category,
        [definition.quantityKey]: sumReportValues(bookLines, (line) => line.quantity),
      }
      if (definition.valueKey) {
        cells[definition.valueKey] = sumReportValues(bookLines, (line) => line.value)
      }
      return cells
    })
    .sort(
      (left, right) =>
        Number(right[definition.quantityKey] ?? 0) -
        Number(left[definition.quantityKey] ?? 0)
    )
}

export function buildContributorTable(
  dataset: ReportDataset,
  scope: ReportScope,
  index: ReportBookIndex,
  contributor: Contributor,
  view: RankedReportView
): RankedReportTable {
  const definition = viewDefinitions[view]
  const lines = activityLines(dataset, scope, view)
    .map((line) => ({ line, name: index.resolve(line.title)[contributor] ?? "" }))
    .filter((entry) => entry.name !== "")

  const grouped = groupReportItems(lines, (entry) => entry.name)

  const rows: RankedReportRow[] = [...grouped.entries()].map(([name, entries]) => {
    const contributorLines = entries.map((entry) => entry.line)
    const quantity = sumReportValues(contributorLines, (line) => line.quantity)
    const cells: RankedReportRow["cells"] = {
      name,
      bookCount: new Set(
        contributorLines.map((line) => normalizeReportTitle(line.title))
      ).size,
      [definition.quantityKey]: quantity,
    }
    if (definition.valueKey) {
      cells[definition.valueKey] = sumReportValues(contributorLines, (line) => line.value)
    }

    return {
      id: name,
      cells,
      rankValue: quantity,
      detail: {
        kind: contributor === "author" ? "authorBooks" : "translatorBooks",
        columns: [
          { key: "title", format: "text" },
          { key: "category", format: "text" },
          ...metricColumns(definition),
        ],
        rows: buildBookDetailRows(contributorLines, definition, index),
      },
    }
  })

  const kind = tableKinds[contributor][view]

  return {
    id: kind,
    kind,
    category: contributor === "author" ? "authors" : "translators",
    view,
    labelColumn: "name",
    rankColumn: definition.quantityKey,
    columns: [
      { key: "name", format: "text" },
      { key: "bookCount", format: "number" },
      ...metricColumns(definition),
    ],
    rows,
  }
}

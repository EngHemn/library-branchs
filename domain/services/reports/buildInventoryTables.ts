import type {
  ReportDataset,
  ReportScope,
  ReportStockRecord,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportRow,
  RankedReportStatus,
  RankedReportTable,
} from "@/domain/entities/reports/RankedReportTable"
import { isBranchInReportScope } from "@/domain/services/reports/reportScope"

function stockStatus(record: ReportStockRecord): RankedReportStatus {
  if (record.availableStock <= 0) return "outOfStock"
  if (record.availableStock <= record.minStock) return "lowStock"
  return "inStock"
}

function stockShortage(available: number, minimum: number): number {
  return Math.max(0, minimum - available)
}

function toStockRow(record: ReportStockRecord, rankValue: number): RankedReportRow {
  return {
    id: record.stockId,
    cells: {
      title: record.title,
      isbn: record.isbn,
      category: record.category,
      branch: record.branchName,
      currentStock: record.currentStock,
      reservedStock: record.reservedStock,
      availableStock: record.availableStock,
      minStock: record.minStock,
      shortage: stockShortage(record.availableStock, record.minStock),
      status: stockStatus(record),
    },
    rankValue,
    detail: null,
  }
}

export function buildInventoryTables(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable[] {
  const records = dataset.stock.filter((record) =>
    isBranchInReportScope(scope, record.branchId)
  )

  return [
    {
      id: "inventoryAvailable",
      kind: "inventoryAvailable",
      category: "inventory",
      view: null,
      labelColumn: "title",
      rankColumn: "availableStock",
      columns: [
        { key: "title", format: "text" },
        { key: "isbn", format: "text" },
        { key: "category", format: "text" },
        { key: "branch", format: "text" },
        { key: "currentStock", format: "number" },
        { key: "reservedStock", format: "number" },
        { key: "availableStock", format: "number" },
        { key: "minStock", format: "number" },
        { key: "status", format: "status" },
      ],
      rows: records
        .filter((record) => record.availableStock > 0)
        .map((record) => toStockRow(record, record.availableStock)),
    },
    {
      id: "inventoryUnavailable",
      kind: "inventoryUnavailable",
      category: "inventory",
      view: null,
      labelColumn: "title",
      rankColumn: "shortage",
      columns: [
        { key: "title", format: "text" },
        { key: "isbn", format: "text" },
        { key: "category", format: "text" },
        { key: "branch", format: "text" },
        { key: "currentStock", format: "number" },
        { key: "reservedStock", format: "number" },
        { key: "minStock", format: "number" },
        { key: "shortage", format: "number" },
        { key: "status", format: "status" },
      ],
      rows: records
        .filter((record) => record.availableStock <= 0)
        .map((record) =>
          toStockRow(record, stockShortage(record.availableStock, record.minStock))
        ),
    },
  ]
}

export function buildLowStockTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.lowStock
    .filter((record) => isBranchInReportScope(scope, record.branchId))
    .map((record) => ({
      id: record.alertId,
      cells: {
        title: record.title,
        isbn: record.isbn,
        branch: record.branchName,
        currentStock: record.currentStock,
        minStock: record.minStock,
        shortage: record.shortage,
        status: record.currentStock <= 0 ? "outOfStock" : "lowStock",
        date: record.raisedAt,
      },
      rankValue: record.shortage,
      detail: null,
    }))

  return {
    id: "lowStockBooks",
    kind: "lowStockBooks",
    category: "lowAlerts",
    view: null,
    labelColumn: "title",
    rankColumn: "shortage",
    columns: [
      { key: "title", format: "text" },
      { key: "isbn", format: "text" },
      { key: "branch", format: "text" },
      { key: "currentStock", format: "number" },
      { key: "minStock", format: "number" },
      { key: "shortage", format: "number" },
      { key: "status", format: "status" },
      { key: "date", format: "date" },
    ],
    rows,
  }
}

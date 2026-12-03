import type {
  ReportDataset,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"
import type { RankedReportTable } from "@/domain/entities/reports/RankedReportTable"
import {
  buildBookingsByBookTable,
  buildBookingsByDimensionTable,
  buildOrdersByBookTable,
  buildSalesByBookTable,
} from "@/domain/services/reports/buildBookActivityTables"
import {
  buildBillsByCompanyTable,
  buildMemberActivityTable,
} from "@/domain/services/reports/buildBillMemberTables"
import {
  buildGroupPerformanceTable,
  buildShelfBookingsTable,
  buildShelfSalesTable,
} from "@/domain/services/reports/buildCollectionTables"
import { buildContributorTable } from "@/domain/services/reports/buildContributorTables"
import {
  buildInventoryTables,
  buildLowStockTable,
} from "@/domain/services/reports/buildInventoryTables"
import {
  buildBookActivityTable,
  buildNeedRequestsTable,
} from "@/domain/services/reports/buildNeedBookTables"
import { createReportBookIndex } from "@/domain/services/reports/reportScope"

export function buildRankedReportTables(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable[] {
  const index = createReportBookIndex(dataset.catalog)

  return [
    buildSalesByBookTable(dataset, scope, index),
    ...buildInventoryTables(dataset, scope),
    buildOrdersByBookTable(dataset, scope, index),
    buildGroupPerformanceTable(dataset, scope, index),
    buildLowStockTable(dataset, scope),
    buildShelfSalesTable(dataset, scope),
    buildShelfBookingsTable(dataset, scope),
    buildBillsByCompanyTable(dataset, scope),
    buildMemberActivityTable(dataset, scope),
    buildContributorTable(dataset, scope, index, "author", "orders"),
    buildContributorTable(dataset, scope, index, "author", "sales"),
    buildContributorTable(dataset, scope, index, "author", "bookings"),
    buildContributorTable(dataset, scope, index, "translator", "orders"),
    buildContributorTable(dataset, scope, index, "translator", "sales"),
    buildContributorTable(dataset, scope, index, "translator", "bookings"),
    buildBookingsByBookTable(dataset, scope, index),
    buildBookingsByDimensionTable(dataset, scope, index, "category"),
    buildBookingsByDimensionTable(dataset, scope, index, "author"),
    buildBookingsByDimensionTable(dataset, scope, index, "translator"),
    buildNeedRequestsTable(dataset, scope),
    buildBookActivityTable(dataset, scope, index),
  ]
}

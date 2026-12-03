import type { ReportDataset } from "@/domain/entities/reports/ReportDataset"
import type { ReportsQuery, ReportsSnapshot } from "@/domain/entities/reports/Reports"
import type { Result } from "@/domain/result/Result"

export type ReportsRepository = {
  getReports(query: ReportsQuery): Promise<Result<ReportsSnapshot>>
  getReportDataset(): Promise<Result<ReportDataset>>
}

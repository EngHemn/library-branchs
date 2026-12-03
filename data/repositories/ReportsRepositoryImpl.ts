import type { ReportsFakeDataSource } from "@/data/datasources/ReportsFakeDataSource"
import type { ReportDataset } from "@/domain/entities/reports/ReportDataset"
import type { ReportsQuery, ReportsSnapshot } from "@/domain/entities/reports/Reports"
import type { ReportsRepository } from "@/domain/repositories/ReportsRepository"
import type { Result } from "@/domain/result/Result"

export class ReportsRepositoryImpl implements ReportsRepository {
  constructor(private readonly dataSource: ReportsFakeDataSource) {}

  getReports(query: ReportsQuery): Promise<Result<ReportsSnapshot>> {
    return this.dataSource.getReports(query)
  }

  getReportDataset(): Promise<Result<ReportDataset>> {
    return this.dataSource.getReportDataset()
  }
}

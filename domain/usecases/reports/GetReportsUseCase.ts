import type { ReportScope } from "@/domain/entities/reports/ReportDataset"
import type { ReportsBundle, ReportsQuery } from "@/domain/entities/reports/Reports"
import type { ReportsRepository } from "@/domain/repositories/ReportsRepository"
import type { Result } from "@/domain/result/Result"
import { buildRankedReportTables } from "@/domain/services/reports/buildRankedReportTables"

function toReportScope(query: ReportsQuery): ReportScope {
  return {
    branchIds: query.scopeBranchIds,
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
  }
}

export class GetReportsUseCase {
  constructor(private readonly reportsRepository: ReportsRepository) {}

  async getReports(query: ReportsQuery): Promise<Result<ReportsBundle>> {
    const [snapshot, dataset] = await Promise.all([
      this.reportsRepository.getReports(query),
      this.reportsRepository.getReportDataset(),
    ])

    if (!snapshot.success) return snapshot
    if (!dataset.success) return dataset

    return {
      success: true,
      data: {
        ...snapshot.data,
        rankedTables: buildRankedReportTables(dataset.data, toReportScope(query)),
      },
    }
  }
}

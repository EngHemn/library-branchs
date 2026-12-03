import { getFakeReports } from "@/data/fake/fakeReports"
import { toReportDataset } from "@/data/mappers/reportDatasetMapper"
import type { ReportDataset } from "@/domain/entities/reports/ReportDataset"
import type { ReportsQuery, ReportsSnapshot } from "@/domain/entities/reports/Reports"
import type { Result } from "@/domain/result/Result"

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export class ReportsFakeDataSource {
  async getReports(query: ReportsQuery): Promise<Result<ReportsSnapshot>> {
    await delay(400)

    return {
      success: true,
      data: getFakeReports(query),
    }
  }

  async getReportDataset(): Promise<Result<ReportDataset>> {
    await delay(300)

    try {
      return { success: true, data: toReportDataset() }
    } catch {
      return { success: false, error: "Unable to load report tables. Please try again." }
    }
  }
}

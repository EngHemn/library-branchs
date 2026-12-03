import type { CompanyFakeDataSource } from "@/data/datasources/CompanyFakeDataSource"
import type {
  Company,
  CompanyDetail,
  CompanySummary,
} from "@/domain/entities/company/Company"
import type {
  CompanyInput,
  CompanyRepository,
  UpdateCompanyInput,
} from "@/domain/repositories/CompanyRepository"
import type { Result } from "@/domain/result/Result"

export class CompanyRepositoryImpl implements CompanyRepository {
  constructor(private readonly dataSource: CompanyFakeDataSource) {}

  getCompanies(branchIds: string[] | null): Promise<Result<CompanySummary[]>> {
    return this.dataSource.getCompanies(branchIds)
  }

  getCompanyById(
    companyId: string,
    branchIds: string[] | null
  ): Promise<Result<CompanyDetail | null>> {
    return this.dataSource.getCompanyById(companyId, branchIds)
  }

  createCompany(input: CompanyInput): Promise<Result<Company>> {
    return this.dataSource.createCompany(input)
  }

  updateCompany(input: UpdateCompanyInput): Promise<Result<Company>> {
    return this.dataSource.updateCompany(input)
  }

  deleteCompany(companyId: string): Promise<Result<null>> {
    return this.dataSource.deleteCompany(companyId)
  }
}

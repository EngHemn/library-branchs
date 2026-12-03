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

export class CompanyManagementUseCase {
  constructor(private readonly companyRepository: CompanyRepository) {}

  getCompanies(branchIds: string[] | null): Promise<Result<CompanySummary[]>> {
    return this.companyRepository.getCompanies(branchIds)
  }

  getCompanyById(
    companyId: string,
    branchIds: string[] | null
  ): Promise<Result<CompanyDetail | null>> {
    return this.companyRepository.getCompanyById(companyId, branchIds)
  }

  createCompany(input: CompanyInput): Promise<Result<Company>> {
    return this.companyRepository.createCompany(input)
  }

  updateCompany(input: UpdateCompanyInput): Promise<Result<Company>> {
    return this.companyRepository.updateCompany(input)
  }

  deleteCompany(companyId: string): Promise<Result<null>> {
    return this.companyRepository.deleteCompany(companyId)
  }
}

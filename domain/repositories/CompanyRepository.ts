import type {
  Company,
  CompanyDetail,
  CompanySummary,
} from "@/domain/entities/company/Company"
import type { Result } from "@/domain/result/Result"

export type CompanyInput = {
  name: string
  contactPerson: string
  phoneNumber: string
  email: string
  address: string
  notes: string
}

export type UpdateCompanyInput = CompanyInput & {
  id: string
}

export interface CompanyRepository {
  getCompanies(branchIds: string[] | null): Promise<Result<CompanySummary[]>>
  getCompanyById(
    companyId: string,
    branchIds: string[] | null
  ): Promise<Result<CompanyDetail | null>>
  createCompany(input: CompanyInput): Promise<Result<Company>>
  updateCompany(input: UpdateCompanyInput): Promise<Result<Company>>
  deleteCompany(companyId: string): Promise<Result<null>>
}

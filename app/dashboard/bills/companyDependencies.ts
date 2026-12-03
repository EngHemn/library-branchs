import { CompanyFakeDataSource } from "@/data/datasources/CompanyFakeDataSource"
import { CompanyRepositoryImpl } from "@/data/repositories/CompanyRepositoryImpl"
import { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"

const companyFakeDataSource = new CompanyFakeDataSource()
const companyRepository = new CompanyRepositoryImpl(companyFakeDataSource)

export const companyManagementUseCase = new CompanyManagementUseCase(companyRepository)

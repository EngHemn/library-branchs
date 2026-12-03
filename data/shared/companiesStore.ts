import { fakeCompanies } from "@/data/fake/fakeCompanies"
import type { Company } from "@/domain/entities/company/Company"

let companies: Company[] = fakeCompanies.map((company) => ({ ...company }))

export function getCompaniesSnapshot(): Company[] {
  return companies.map((company) => ({ ...company }))
}

export function findCompanyById(companyId: string): Company | undefined {
  const company = companies.find((item) => item.id === companyId)
  return company ? { ...company } : undefined
}

export function findCompanyByName(name: string): Company | undefined {
  const normalizedName = name.trim().toLowerCase()
  const company = companies.find((item) => item.name.toLowerCase() === normalizedName)
  return company ? { ...company } : undefined
}

export function appendCompany(company: Company): void {
  companies = [{ ...company }, ...companies]
}

export function replaceCompany(company: Company): void {
  companies = companies.map((item) => (item.id === company.id ? { ...company } : item))
}

export function removeCompany(companyId: string): void {
  companies = companies.filter((item) => item.id !== companyId)
}

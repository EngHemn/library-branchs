import type { FakeBillRecord } from "@/data/fake/fakeBills"
import { getBillRecordsSnapshot, renameCompanyOnBills } from "@/data/shared/billsStore"
import {
  appendCompany,
  findCompanyById,
  findCompanyByName,
  getCompaniesSnapshot,
  removeCompany,
  replaceCompany,
} from "@/data/shared/companiesStore"
import type { Bill } from "@/domain/entities/bill/Bill"
import {
  getCompanyBillStats,
  type Company,
  type CompanyDetail,
  type CompanySummary,
} from "@/domain/entities/company/Company"
import type {
  CompanyInput,
  UpdateCompanyInput,
} from "@/domain/repositories/CompanyRepository"
import type { Result } from "@/domain/result/Result"

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

let nextCompanyId = 100

function toBill(record: FakeBillRecord): Bill {
  return {
    id: record.id,
    branchId: record.branchId,
    branchName: record.branchName,
    companyId: record.companyId,
    companyName: record.companyName,
    billDate: record.billDate,
    phoneNumber: record.phoneNumber,
    price: record.price,
    productCount: record.productCount,
    imageUrl: record.imageUrl ?? null,
    addedBy: record.addedBy,
  }
}

function getCompanyBills(companyId: string, branchIds: string[] | null): Bill[] {
  return getBillRecordsSnapshot()
    .filter((record) => record.companyId === companyId)
    .filter((record) => branchIds === null || branchIds.includes(record.branchId))
    .map(toBill)
}

function normalizeInput(input: CompanyInput): CompanyInput {
  return {
    name: input.name.trim(),
    contactPerson: input.contactPerson.trim(),
    phoneNumber: input.phoneNumber.trim(),
    email: input.email.trim(),
    address: input.address.trim(),
    notes: input.notes.trim(),
  }
}

export class CompanyFakeDataSource {
  async getCompanies(branchIds: string[] | null): Promise<Result<CompanySummary[]>> {
    await delay(250)
    return {
      success: true,
      data: getCompaniesSnapshot().map((company) => ({
        ...company,
        stats: getCompanyBillStats(getCompanyBills(company.id, branchIds)),
      })),
    }
  }

  async getCompanyById(
    companyId: string,
    branchIds: string[] | null
  ): Promise<Result<CompanyDetail | null>> {
    await delay(250)
    const company = findCompanyById(companyId)
    if (!company) {
      return { success: true, data: null }
    }

    const bills = getCompanyBills(companyId, branchIds)
    return {
      success: true,
      data: { company, stats: getCompanyBillStats(bills), bills },
    }
  }

  async createCompany(input: CompanyInput): Promise<Result<Company>> {
    await delay(350)
    const values = normalizeInput(input)

    if (findCompanyByName(values.name)) {
      return { success: false, error: "A company with this name already exists." }
    }

    const company: Company = {
      id: `CO-${String(nextCompanyId++)}`,
      ...values,
      createdAt: new Date().toISOString(),
    }

    appendCompany(company)
    return { success: true, data: company }
  }

  async updateCompany(input: UpdateCompanyInput): Promise<Result<Company>> {
    await delay(350)
    const currentCompany = findCompanyById(input.id)
    if (!currentCompany) {
      return { success: false, error: "Company not found." }
    }

    const values = normalizeInput(input)
    const duplicate = findCompanyByName(values.name)
    if (duplicate && duplicate.id !== input.id) {
      return { success: false, error: "A company with this name already exists." }
    }

    const company: Company = { ...currentCompany, ...values }
    replaceCompany(company)
    if (company.name !== currentCompany.name) {
      renameCompanyOnBills(company.id, company.name)
    }

    return { success: true, data: company }
  }

  async deleteCompany(companyId: string): Promise<Result<null>> {
    await delay(250)
    if (!findCompanyById(companyId)) {
      return { success: false, error: "Company not found." }
    }

    if (getCompanyBills(companyId, null).length > 0) {
      return {
        success: false,
        error: "This company has bills and cannot be deleted.",
      }
    }

    removeCompany(companyId)
    return { success: true, data: null }
  }
}

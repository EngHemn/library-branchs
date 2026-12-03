import type { Bill } from "@/domain/entities/bill/Bill"

export type Company = {
  id: string
  name: string
  contactPerson: string
  phoneNumber: string
  email: string
  address: string
  notes: string
  createdAt: string
}

export type CompanyBillStats = {
  billCount: number
  totalAmount: number
  productCount: number
  lastBillDate: string | null
}

export type CompanySummary = Company & {
  stats: CompanyBillStats
}

export type CompanyDetail = {
  company: Company
  stats: CompanyBillStats
  bills: Bill[]
}

export function getCompanyBillStats(bills: Bill[]): CompanyBillStats {
  let lastBillDate: string | null = null

  for (const bill of bills) {
    if (!lastBillDate || new Date(bill.billDate) > new Date(lastBillDate)) {
      lastBillDate = bill.billDate
    }
  }

  return {
    billCount: bills.length,
    totalAmount: bills.reduce((total, bill) => total + bill.price, 0),
    productCount: bills.reduce((total, bill) => total + bill.productCount, 0),
    lastBillDate,
  }
}

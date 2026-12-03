import type {
  ReportDataset,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"
import type {
  RankedReportRow,
  RankedReportTable,
} from "@/domain/entities/reports/RankedReportTable"
import {
  groupReportItems,
  isBranchInReportScope,
  isInReportScope,
  sumReportValues,
} from "@/domain/services/reports/reportScope"

export function buildBillsByCompanyTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const bills = dataset.bills.filter((bill) =>
    isInReportScope(scope, bill.branchId, bill.billedAt)
  )
  const grouped = groupReportItems(bills, (bill) => bill.companyName)

  const rows: RankedReportRow[] = [...grouped.entries()].map(
    ([companyName, companyBills]) => {
      const totalAmount = sumReportValues(companyBills, (bill) => bill.amount)
      const ordered = [...companyBills].sort((left, right) =>
        right.billedAt.localeCompare(left.billedAt)
      )

      return {
        id: companyName,
        cells: {
          company: companyName,
          billCount: companyBills.length,
          productCount: sumReportValues(companyBills, (bill) => bill.productCount),
          totalAmount,
          lastDate: ordered[0]?.billedAt ?? "",
        },
        rankValue: totalAmount,
        detail: {
          kind: "companyBills",
          columns: [
            { key: "code", format: "text" },
            { key: "date", format: "date" },
            { key: "branch", format: "text" },
            { key: "productCount", format: "number" },
            { key: "totalAmount", format: "currency" },
          ],
          rows: ordered.map((bill) => ({
            code: bill.billId,
            date: bill.billedAt,
            branch: bill.branchName,
            productCount: bill.productCount,
            totalAmount: bill.amount,
          })),
        },
      }
    }
  )

  return {
    id: "billsByCompany",
    kind: "billsByCompany",
    category: "bills",
    view: null,
    labelColumn: "company",
    rankColumn: "totalAmount",
    columns: [
      { key: "company", format: "text" },
      { key: "billCount", format: "number" },
      { key: "productCount", format: "number" },
      { key: "totalAmount", format: "currency" },
      { key: "lastDate", format: "date" },
    ],
    rows,
  }
}

export function buildMemberActivityTable(
  dataset: ReportDataset,
  scope: ReportScope
): RankedReportTable {
  const rows: RankedReportRow[] = dataset.members
    .filter((member) => isBranchInReportScope(scope, member.branchId))
    .map((member) => ({
      id: member.memberId,
      cells: {
        name: member.name,
        membershipNumber: member.membershipNumber,
        status: member.status,
        registeredAt: member.registeredAt,
        totalBookings: member.totalBookings,
        activeBookings: member.activeBookings,
        lateReturns: member.lateReturns,
        branchesUsed: member.branchesUsed,
      },
      rankValue: member.totalBookings,
      detail: null,
    }))

  return {
    id: "memberActivity",
    kind: "memberActivity",
    category: "members",
    view: null,
    labelColumn: "name",
    rankColumn: "totalBookings",
    columns: [
      { key: "name", format: "text" },
      { key: "membershipNumber", format: "text" },
      { key: "status", format: "status" },
      { key: "registeredAt", format: "date" },
      { key: "totalBookings", format: "number" },
      { key: "activeBookings", format: "number" },
      { key: "lateReturns", format: "number" },
      { key: "branchesUsed", format: "number" },
    ],
    rows,
  }
}

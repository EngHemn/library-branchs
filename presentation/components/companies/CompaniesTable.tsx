"use client"

import { useMemo } from "react"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import type { CompanySummary } from "@/domain/entities/company/Company"
import { getCompanyViewHref } from "@/lib/companyLink"
import { BillActionButton } from "@/presentation/components/bills/BillActionButton"
import {
  billDateSortValue,
  formatBillDate,
  formatBillPrice,
} from "@/presentation/helpers/billDisplay"
import { DashboardEntityLink } from "@/presentation/components/shared/DashboardEntityLink"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompaniesTableProps = {
  companies: CompanySummary[]
  onView: (company: CompanySummary) => void
  onEdit: (company: CompanySummary) => void
  onDelete: (company: CompanySummary) => void
}

type CompanyColumnKey =
  | "id"
  | "name"
  | "contactPerson"
  | "phoneNumber"
  | "email"
  | "billCount"
  | "totalAmount"
  | "lastBillDate"
  | "actions"

export function CompaniesTable({ companies, onView, onEdit, onDelete }: CompaniesTableProps) {
  const { t } = useTranslation()
  const { locale } = useLocale()

  const columns = useMemo<DataTableColumn<CompanySummary, CompanyColumnKey>[]>(
    () => [
      {
        key: "id",
        header: t("bills.companies.table.id"),
        sortable: true,
        sortValue: (company) => company.id,
        cell: (company) => (
          <span className="font-mono text-xs text-muted-foreground">{company.id}</span>
        ),
      },
      {
        key: "name",
        header: t("bills.companies.table.name"),
        sortable: true,
        sortValue: (company) => company.name,
        cell: (company) => (
          <DashboardEntityLink
            href={getCompanyViewHref(company.id)}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {company.name}
          </DashboardEntityLink>
        ),
      },
      {
        key: "contactPerson",
        header: t("bills.companies.table.contactPerson"),
        sortable: true,
        sortValue: (company) => company.contactPerson,
        cell: (company) => company.contactPerson || "—",
      },
      {
        key: "phoneNumber",
        header: t("bills.companies.table.phone"),
        sortable: true,
        sortValue: (company) => company.phoneNumber,
        cell: (company) => company.phoneNumber,
      },
      {
        key: "email",
        header: t("bills.companies.table.email"),
        sortable: true,
        sortValue: (company) => company.email,
        cell: (company) => company.email || "—",
      },
      {
        key: "billCount",
        header: t("bills.companies.table.bills"),
        sortable: true,
        sortValue: (company) => company.stats.billCount,
        cell: (company) => (
          <Badge
            variant="secondary"
            className="bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
          >
            {t("bills.companies.table.billCount", { count: company.stats.billCount })}
          </Badge>
        ),
      },
      {
        key: "totalAmount",
        header: t("bills.companies.table.totalAmount"),
        sortable: true,
        sortValue: (company) => company.stats.totalAmount,
        cell: (company) => (
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            {formatBillPrice(company.stats.totalAmount, locale)}
          </span>
        ),
      },
      {
        key: "lastBillDate",
        header: t("bills.companies.table.lastBill"),
        sortable: true,
        sortValue: (company) =>
          company.stats.lastBillDate ? billDateSortValue(company.stats.lastBillDate) : 0,
        cell: (company) =>
          company.stats.lastBillDate ? formatBillDate(company.stats.lastBillDate, locale) : "—",
      },
      {
        key: "actions",
        header: t("bills.companies.table.actions"),
        headerClassName: "text-right",
        className: "text-right",
        cell: (company) => (
          <div className="table-action-content">
            <BillActionButton
              icon={EyeIcon}
              label={t("bills.companies.table.view")}
              variant="outline"
              onClick={() => onView(company)}
            />
            <BillActionButton
              icon={PencilIcon}
              label={t("bills.companies.table.edit")}
              variant="outline"
              onClick={() => onEdit(company)}
            />
            <BillActionButton
              icon={Trash2Icon}
              label={t("bills.companies.table.delete")}
              variant="destructive"
              onClick={() => onDelete(company)}
            />
          </div>
        ),
      },
    ],
    [locale, onDelete, onEdit, onView, t]
  )

  return (
    <DataTable
      data={companies}
      columns={columns}
      getRowId={(company) => company.id}
      emptyTitle={t("bills.companies.table.emptyTitle")}
      emptyDescription={t("bills.companies.table.emptyDescription")}
      initialSort={{ key: "name", direction: "asc" }}
      initialPageSize={10}
      tableClassName="min-w-[1080px]"
    />
  )
}

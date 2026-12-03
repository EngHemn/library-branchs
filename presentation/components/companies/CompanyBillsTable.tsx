"use client"

import { useMemo } from "react"
import { EyeIcon, PencilIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import type { Bill } from "@/domain/entities/bill/Bill"
import { BillActionButton } from "@/presentation/components/bills/BillActionButton"
import {
  billDateSortValue,
  formatBillDate,
  formatBillPrice,
  formatBillTime,
} from "@/presentation/helpers/billDisplay"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompanyBillsTableProps = {
  bills: Bill[]
  headerAction?: React.ReactNode
  onView: (bill: Bill) => void
  onEdit: (bill: Bill) => void
}

type CompanyBillColumnKey =
  | "id"
  | "billDate"
  | "branchName"
  | "phoneNumber"
  | "price"
  | "productCount"
  | "addedBy"
  | "actions"

export function CompanyBillsTable({ bills, headerAction, onView, onEdit }: CompanyBillsTableProps) {
  const { t } = useTranslation()
  const { locale } = useLocale()

  const columns = useMemo<DataTableColumn<Bill, CompanyBillColumnKey>[]>(
    () => [
      {
        key: "id",
        header: t("bills.table.id"),
        sortable: true,
        sortValue: (bill) => bill.id,
        cell: (bill) => <span className="font-mono text-xs text-muted-foreground">{bill.id}</span>,
      },
      {
        key: "billDate",
        header: t("bills.table.dateTime"),
        sortable: true,
        sortValue: (bill) => billDateSortValue(bill.billDate),
        cell: (bill) => (
          <div className="text-sm">
            <p className="font-medium">{formatBillDate(bill.billDate, locale)}</p>
            <p className="text-xs text-muted-foreground">{formatBillTime(bill.billDate, locale)}</p>
          </div>
        ),
      },
      {
        key: "branchName",
        header: t("bills.table.branch"),
        sortable: true,
        sortValue: (bill) => bill.branchName,
        cell: (bill) => bill.branchName,
      },
      {
        key: "phoneNumber",
        header: t("bills.table.phone"),
        sortable: true,
        sortValue: (bill) => bill.phoneNumber,
        cell: (bill) => bill.phoneNumber,
      },
      {
        key: "price",
        header: t("bills.table.price"),
        sortable: true,
        sortValue: (bill) => bill.price,
        cell: (bill) => (
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            {formatBillPrice(bill.price, locale)}
          </span>
        ),
      },
      {
        key: "productCount",
        header: t("bills.table.products"),
        sortable: true,
        sortValue: (bill) => bill.productCount,
        cell: (bill) => (
          <Badge
            variant="secondary"
            className="bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
          >
            {t("bills.table.productCount", { count: bill.productCount })}
          </Badge>
        ),
      },
      {
        key: "addedBy",
        header: t("bills.table.addedBy"),
        sortable: true,
        sortValue: (bill) => bill.addedBy.staffName,
        cell: (bill) => <span className="text-sm">{bill.addedBy.staffName}</span>,
      },
      {
        key: "actions",
        header: t("bills.table.actions"),
        headerClassName: "text-right",
        className: "text-right",
        cell: (bill) => (
          <div className="table-action-content">
            <BillActionButton
              icon={EyeIcon}
              label={t("bills.table.view")}
              variant="outline"
              onClick={() => onView(bill)}
            />
            <BillActionButton
              icon={PencilIcon}
              label={t("bills.table.edit")}
              variant="outline"
              onClick={() => onEdit(bill)}
            />
          </div>
        ),
      },
    ],
    [locale, onEdit, onView, t]
  )

  return (
    <Card className="rounded-lg">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{t("bills.companies.bills.title")}</CardTitle>
          <CardDescription>
            {t("bills.companies.bills.recordCount", { count: bills.length.toLocaleString(locale) })}
          </CardDescription>
        </div>
        {headerAction}
      </CardHeader>
      <CardContent>
        <DataTable
          data={bills}
          columns={columns}
          getRowId={(bill) => bill.id}
          emptyTitle={t("bills.companies.bills.emptyTitle")}
          emptyDescription={t("bills.companies.bills.emptyDescription")}
          initialSort={{ key: "billDate", direction: "desc" }}
          initialPageSize={10}
          tableClassName="min-w-[960px]"
        />
      </CardContent>
    </Card>
  )
}

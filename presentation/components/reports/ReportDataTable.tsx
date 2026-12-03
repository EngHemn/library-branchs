"use client"

import { useState } from "react"
import { EyeIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import type { ReportTable, ReportTableRow } from "@/domain/entities/reports/Reports"
import { BranchActionButton } from "@/presentation/components/branch-management/BranchActionButton"
import { ReportRowDetailSheet } from "@/presentation/components/reports/ReportRowDetailSheet"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type ReportDataTableProps = {
  table: ReportTable
}

type ReportDataItem = {
  id: string
  row: ReportTableRow
}

export function ReportDataTable({ table }: ReportDataTableProps) {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<ReportDataItem | null>(null)
  const items: ReportDataItem[] = table.rows.map((row, index) => ({
    id: `${table.id}-${index}`,
    row,
  }))
  const labelKey = table.columns[0]?.key

  const columns: DataTableColumn<ReportDataItem, string>[] = [
    ...table.columns.map(
      (column, index): DataTableColumn<ReportDataItem, string> => ({
        key: column.key,
        header: column.label,
        sortable: true,
        sortValue: (item) => item.row[column.key] ?? null,
        className:
          column.align === "right"
            ? "tabular-nums"
            : index === 0
              ? "font-medium"
              : undefined,
        cell: (item) => item.row[column.key] ?? "—",
      })
    ),
    {
      key: "__actions",
      header: t("common.actions"),
      headerClassName: "text-right",
      className: "text-right",
      cell: (item) => (
        <div className="table-action-content">
          <BranchActionButton
            icon={EyeIcon}
            label={t("reports.ranked.openDetails")}
            onClick={() => setSelected(item)}
          />
        </div>
      ),
    },
  ]

  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle>{table.title}</CardTitle>
        <CardDescription>
          {table.description} ·{" "}
          {t("reports.ranked.recordCount", { count: table.rows.length.toLocaleString() })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          data={items}
          columns={columns}
          getRowId={(item) => item.id}
          emptyTitle={t("reports.ranked.noRows")}
          emptyDescription={t("reports.ranked.noRowsHint")}
          initialPageSize={5}
          keepHeaderWhenEmpty
          tableClassName=""
        />
      </CardContent>

      <ReportRowDetailSheet
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        title={selected && labelKey ? (selected.row[labelKey] ?? table.title) : table.title}
        description={table.title}
        fields={
          selected
            ? table.columns.map((column) => ({
                key: column.key,
                label: column.label,
                value: selected.row[column.key] ?? "—",
              }))
            : []
        }
      />
    </Card>
  )
}

"use client"

import { useState } from "react"
import {
  ArrowDownWideNarrowIcon,
  ArrowUpNarrowWideIcon,
  EyeIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import type {
  RankedReportColumn,
  RankedReportColumnKey,
  RankedReportRow,
} from "@/domain/entities/reports/RankedReportTable"
import { BranchActionButton } from "@/presentation/components/branch-management/BranchActionButton"
import { RankedReportCell } from "@/presentation/components/reports/RankedReportCell"
import { ReportRowDetailSheet } from "@/presentation/components/reports/ReportRowDetailSheet"
import {
  isNumericFormat,
  rankedColumnKey,
  rankedTableDescriptionKey,
  rankedTableTitleKey,
} from "@/presentation/components/reports/rankedReportDisplay"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import type { RankedReportTableState } from "@/presentation/viewmodels/reports/ReportsViewModelState"

type RankedReportTableCardProps = {
  tableState: RankedReportTableState
  onToggleDirection: (tableId: string) => void
}

type RankedTableItem = {
  rank: number
  row: RankedReportRow
}

type RankedColumnKey = "rank" | RankedReportColumnKey | "actions"

type ExtremeProps = {
  label: string
  row: RankedReportRow
  labelColumn: RankedReportColumn
  rankColumn: RankedReportColumn
  tone: "highest" | "lowest"
}

function findColumn(columns: RankedReportColumn[], key: RankedReportColumnKey): RankedReportColumn {
  return columns.find((column) => column.key === key) ?? { key, format: "number" }
}

function RankExtreme({ label, row, labelColumn, rankColumn, tone }: ExtremeProps) {
  const Icon = tone === "highest" ? TrendingUpIcon : TrendingDownIcon

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2">
      <Icon
        className={tone === "highest" ? "size-4 shrink-0 text-emerald-600" : "size-4 shrink-0 text-amber-600"}
        aria-hidden
      />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">
          <RankedReportCell value={row.cells[labelColumn.key]} format={labelColumn.format} />
          <span className="text-muted-foreground"> · </span>
          <span className="tabular-nums">
            <RankedReportCell value={row.cells[rankColumn.key]} format={rankColumn.format} />
          </span>
        </p>
      </div>
    </div>
  )
}

export function RankedReportTableCard({
  tableState,
  onToggleDirection,
}: RankedReportTableCardProps) {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<RankedTableItem | null>(null)
  const { table, direction, extremes } = tableState
  const labelColumn = findColumn(table.columns, table.labelColumn)
  const rankColumn = findColumn(table.columns, table.rankColumn)
  const rankLabel = t(rankedColumnKey(table.rankColumn))
  const title = t(rankedTableTitleKey(table.kind))
  const items: RankedTableItem[] = table.rows.map((row, index) => ({
    rank: index + 1,
    row,
  }))

  const columns: DataTableColumn<RankedTableItem, RankedColumnKey>[] = [
    {
      key: "rank",
      header: "#",
      sortable: true,
      sortValue: (item) => item.rank,
      headerClassName: "w-14",
      className: "text-muted-foreground tabular-nums",
      cell: (item) => item.rank,
    },
    ...table.columns.map(
      (column): DataTableColumn<RankedTableItem, RankedColumnKey> => ({
        key: column.key,
        header: t(rankedColumnKey(column.key)),
        sortable: true,
        sortValue: (item) => item.row.cells[column.key] ?? null,
        className: isNumericFormat(column.format)
          ? "tabular-nums"
          : column.key === table.labelColumn
            ? "font-medium"
            : undefined,
        cell: (item) => (
          <RankedReportCell value={item.row.cells[column.key]} format={column.format} />
        ),
      })
    ),
    {
      key: "actions",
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

  const selectedLabel = selected
    ? String(selected.row.cells[table.labelColumn] ?? selected.row.id)
    : ""

  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {t(rankedTableDescriptionKey(table.kind))} · {t("reports.ranked.rankedBy")} {rankLabel}
          {" · "}
          {t("reports.ranked.recordCount", { count: table.rows.length.toLocaleString() })}
        </CardDescription>
        <CardAction>
          <div className="flex gap-1" role="group" aria-label={t("reports.ranked.sortOrder")}>
            <Button
              size="sm"
              variant={direction === "desc" ? "default" : "outline"}
              aria-pressed={direction === "desc"}
              onClick={() => direction !== "desc" && onToggleDirection(table.id)}
            >
              <ArrowDownWideNarrowIcon />
              {t("reports.ranked.highestFirst")}
            </Button>
            <Button
              size="sm"
              variant={direction === "asc" ? "default" : "outline"}
              aria-pressed={direction === "asc"}
              onClick={() => direction !== "asc" && onToggleDirection(table.id)}
            >
              <ArrowUpNarrowWideIcon />
              {t("reports.ranked.lowestFirst")}
            </Button>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        {extremes ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <RankExtreme
              label={t("reports.ranked.highest")}
              row={extremes.highest}
              labelColumn={labelColumn}
              rankColumn={rankColumn}
              tone="highest"
            />
            <RankExtreme
              label={t("reports.ranked.lowest")}
              row={extremes.lowest}
              labelColumn={labelColumn}
              rankColumn={rankColumn}
              tone="lowest"
            />
          </div>
        ) : null}

        <DataTable
          key={direction}
          data={items}
          columns={columns}
          getRowId={(item) => item.row.id}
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
        title={selectedLabel}
        description={title}
        fields={
          selected
            ? [
                { key: "rank", label: t("reports.ranked.rank"), value: `#${selected.rank}` },
                ...table.columns.map((column) => ({
                  key: column.key,
                  label: t(rankedColumnKey(column.key)),
                  value: (
                    <RankedReportCell
                      value={selected.row.cells[column.key]}
                      format={column.format}
                    />
                  ),
                })),
              ]
            : []
        }
        detail={selected?.row.detail ?? null}
      />
    </Card>
  )
}

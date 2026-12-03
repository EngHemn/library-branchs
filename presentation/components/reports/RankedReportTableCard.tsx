"use client"

import { useState } from "react"
import { ArrowDownWideNarrowIcon, ArrowUpNarrowWideIcon, ListIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type {
  RankedReportColumn,
  RankedReportRow,
} from "@/domain/entities/reports/RankedReportTable"
import { RankedReportCell } from "@/presentation/components/reports/RankedReportCell"
import { RankedReportDetailDialog } from "@/presentation/components/reports/RankedReportDetailDialog"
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

type ExtremeProps = {
  label: string
  row: RankedReportRow
  labelColumn: RankedReportColumn
  rankColumn: RankedReportColumn
  tone: "highest" | "lowest"
}

function findColumn(columns: RankedReportColumn[], key: RankedReportColumn["key"]): RankedReportColumn {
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
  const [selectedRow, setSelectedRow] = useState<RankedReportRow | null>(null)
  const { table, direction, extremes } = tableState
  const hasDetails = table.rows.some((row) => row.detail !== null)
  const labelColumn = findColumn(table.columns, table.labelColumn)
  const rankColumn = findColumn(table.columns, table.rankColumn)
  const rankLabel = t(rankedColumnKey(table.rankColumn))

  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle className="text-base">{t(rankedTableTitleKey(table.kind))}</CardTitle>
        <CardDescription>
          {t(rankedTableDescriptionKey(table.kind))} · {t("reports.ranked.rankedBy")} {rankLabel}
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

        {table.rows.length === 0 ? (
          <div className="rounded-lg border border-dashed px-4 py-8 text-center">
            <p className="text-sm font-medium">{t("reports.ranked.noRows")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("reports.ranked.noRowsHint")}
            </p>
          </div>
        ) : (
          <div className="max-h-[28rem] overflow-auto rounded-lg border">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-background">
                <TableRow>
                  <TableHead className="w-12 text-end">#</TableHead>
                  {table.columns.map((column) => (
                    <TableHead
                      key={column.key}
                      className={isNumericFormat(column.format) ? "text-end" : undefined}
                      aria-sort={
                        column.key === table.rankColumn
                          ? direction === "desc"
                            ? "descending"
                            : "ascending"
                          : undefined
                      }
                    >
                      {t(rankedColumnKey(column.key))}
                    </TableHead>
                  ))}
                  {hasDetails ? (
                    <TableHead className="text-end">{t("reports.ranked.details.title")}</TableHead>
                  ) : null}
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.rows.map((row, rowIndex) => (
                  <TableRow key={row.id}>
                    <TableCell className="text-end text-muted-foreground tabular-nums">
                      {rowIndex + 1}
                    </TableCell>
                    {table.columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={
                          isNumericFormat(column.format)
                            ? "text-end tabular-nums"
                            : column.key === table.labelColumn
                              ? "font-medium"
                              : undefined
                        }
                      >
                        <RankedReportCell value={row.cells[column.key]} format={column.format} />
                      </TableCell>
                    ))}
                    {hasDetails ? (
                      <TableCell className="text-end">
                        {row.detail ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedRow(row)}
                          >
                            <ListIcon />
                            {t("reports.ranked.viewDetails")}
                          </Button>
                        ) : null}
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <RankedReportDetailDialog
        open={selectedRow !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRow(null)
        }}
        rowLabel={selectedRow ? String(selectedRow.cells[table.labelColumn] ?? "") : ""}
        detail={selectedRow?.detail ?? null}
      />
    </Card>
  )
}

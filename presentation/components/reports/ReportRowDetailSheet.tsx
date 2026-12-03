"use client"

import type { ReactNode } from "react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { RankedReportDetail } from "@/domain/entities/reports/RankedReportTable"
import { RankedReportCell } from "@/presentation/components/reports/RankedReportCell"
import {
  isNumericFormat,
  rankedColumnKey,
  rankedDetailKey,
} from "@/presentation/components/reports/rankedReportDisplay"
import { useTranslation } from "@/presentation/i18n/useTranslation"

export type ReportRowDetailField = {
  key: string
  label: string
  value: ReactNode
}

type ReportRowDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  fields: ReportRowDetailField[]
  detail?: RankedReportDetail | null
}

function DetailRowsTable({ detail }: { detail: RankedReportDetail }) {
  const { t } = useTranslation()

  if (detail.rows.length === 0) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
        {t("reports.ranked.detailEmpty")}
      </p>
    )
  }

  return (
    <div className="overflow-auto rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            {detail.columns.map((column) => (
              <TableHead
                key={column.key}
                className={isNumericFormat(column.format) ? "text-end" : undefined}
              >
                {t(rankedColumnKey(column.key))}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {detail.rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {detail.columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={
                    isNumericFormat(column.format) ? "text-end tabular-nums" : undefined
                  }
                >
                  <RankedReportCell value={row[column.key]} format={column.format} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function ReportRowDetailSheet({
  open,
  onOpenChange,
  title,
  description,
  fields,
  detail = null,
}: ReportRowDetailSheetProps) {
  const { t } = useTranslation()

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:w-7/10 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader className="border-b p-6 pe-12 rtl:ps-12">
          <SheetTitle className="text-lg">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold">{t("reports.ranked.summary")}</h3>
            <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {fields.map((field) => (
                <div key={field.key} className="rounded-lg border bg-muted/30 px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{field.label}</dt>
                  <dd className="mt-1 text-sm font-medium break-words">{field.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {detail ? (
            <section className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold">
                  {t("reports.ranked.details.title")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(rankedDetailKey(detail.kind))}
                </p>
              </div>
              <DetailRowsTable detail={detail} />
            </section>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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

type RankedReportDetailDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  rowLabel: string
  detail: RankedReportDetail | null
}

export function RankedReportDetailDialog({
  open,
  onOpenChange,
  rowLabel,
  detail,
}: RankedReportDetailDialogProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{rowLabel}</DialogTitle>
          {detail ? (
            <DialogDescription>{t(rankedDetailKey(detail.kind))}</DialogDescription>
          ) : null}
        </DialogHeader>

        {detail && detail.rows.length > 0 ? (
          <div className="max-h-[60vh] overflow-auto">
            <Table>
              <TableHeader>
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
                  <TableRow key={`${rowLabel}-${rowIndex}`}>
                    {detail.columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={
                          isNumericFormat(column.format)
                            ? "text-end tabular-nums"
                            : undefined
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
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("reports.ranked.detailEmpty")}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}

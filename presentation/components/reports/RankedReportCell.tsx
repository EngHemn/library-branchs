"use client"

import { Badge } from "@/components/ui/badge"
import type {
  RankedReportCellValue,
  RankedReportColumnFormat,
} from "@/domain/entities/reports/RankedReportTable"
import { isRankedReportStatus } from "@/domain/entities/reports/RankedReportTable"
import {
  formatRankedCell,
  rankedStatusTone,
} from "@/presentation/components/reports/rankedReportDisplay"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type RankedReportCellProps = {
  value: RankedReportCellValue | undefined
  format: RankedReportColumnFormat
}

export function RankedReportCell({ value, format }: RankedReportCellProps) {
  const { t } = useTranslation()
  const { locale } = useLocale()
  const text = formatRankedCell(value, format, locale, t)

  if (format === "status" && value !== undefined && isRankedReportStatus(value)) {
    return <Badge variant={rankedStatusTone(value)}>{text}</Badge>
  }

  return <>{text}</>
}

import type {
  RankedReportCellValue,
  RankedReportColumnFormat,
  RankedReportColumnKey,
  RankedReportDetailKind,
  RankedReportPriority,
  RankedReportStatus,
  RankedReportTableKind,
  RankedReportView,
} from "@/domain/entities/reports/RankedReportTable"
import {
  isRankedReportPriority,
  isRankedReportStatus,
} from "@/domain/entities/reports/RankedReportTable"
import type { TranslationKey } from "@/presentation/i18n/messages"

type Translate = (key: TranslationKey) => string

export type RankedStatusTone = "default" | "secondary" | "outline" | "destructive"

export function rankedTableTitleKey(kind: RankedReportTableKind): TranslationKey {
  return `reports.ranked.tables.${kind}.title` as const
}

export function rankedTableDescriptionKey(kind: RankedReportTableKind): TranslationKey {
  return `reports.ranked.tables.${kind}.description` as const
}

export function rankedColumnKey(column: RankedReportColumnKey): TranslationKey {
  return `reports.ranked.columns.${column}` as const
}

export function rankedViewKey(view: RankedReportView): TranslationKey {
  return `reports.ranked.views.${view}` as const
}

export function rankedDetailKey(kind: RankedReportDetailKind): TranslationKey {
  return `reports.ranked.details.${kind}` as const
}

export function rankedStatusKey(status: RankedReportStatus): TranslationKey {
  return `reports.ranked.statuses.${status}` as const
}

export function rankedPriorityKey(priority: RankedReportPriority): TranslationKey {
  return `reports.ranked.priorities.${priority}` as const
}

export function rankedStatusTone(status: RankedReportStatus): RankedStatusTone {
  if (status === "outOfStock" || status === "suspended" || status === "rejected") {
    return "destructive"
  }
  if (
    status === "lowStock" ||
    status === "inactive" ||
    status === "draft" ||
    status === "pending"
  ) {
    return "outline"
  }
  return "secondary"
}

export function rankedPriorityTone(priority: RankedReportPriority): RankedStatusTone {
  if (priority === "critical") return "destructive"
  if (priority === "high") return "default"
  if (priority === "medium") return "secondary"
  return "outline"
}

export function isNumericFormat(format: RankedReportColumnFormat): boolean {
  return format === "number" || format === "currency"
}

function formatDate(value: string, locale: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatRankedCell(
  value: RankedReportCellValue | undefined,
  format: RankedReportColumnFormat,
  locale: string,
  t: Translate
): string {
  if (value === undefined || value === "") return "—"

  if (format === "currency" && typeof value === "number") {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(value)
  }

  if (format === "number" && typeof value === "number") {
    return new Intl.NumberFormat(locale).format(value)
  }

  if (format === "date" && typeof value === "string") {
    return formatDate(value, locale)
  }

  if (format === "status" && isRankedReportStatus(value)) {
    return t(rankedStatusKey(value))
  }

  if (format === "priority" && isRankedReportPriority(value)) {
    return t(rankedPriorityKey(value))
  }

  return String(value)
}

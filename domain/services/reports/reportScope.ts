import type {
  ReportCatalogBook,
  ReportScope,
} from "@/domain/entities/reports/ReportDataset"

export type ReportBookIndex = {
  resolve: (title: string) => ReportCatalogBook
}

export function normalizeReportTitle(title: string): string {
  return title.trim().toLowerCase()
}

export function isBranchInReportScope(
  scope: ReportScope,
  branchId: string
): boolean {
  return scope.branchIds === null || scope.branchIds.includes(branchId)
}

export function isDateInReportScope(scope: ReportScope, isoDate: string): boolean {
  const day = isoDate.slice(0, 10)
  return day >= scope.dateFrom && day <= scope.dateTo
}

export function isInReportScope(
  scope: ReportScope,
  branchId: string,
  isoDate: string
): boolean {
  return isBranchInReportScope(scope, branchId) && isDateInReportScope(scope, isoDate)
}

export function createReportBookIndex(catalog: ReportCatalogBook[]): ReportBookIndex {
  const books = new Map<string, ReportCatalogBook>()

  for (const book of catalog) {
    const key = normalizeReportTitle(book.title)
    if (!books.has(key)) {
      books.set(key, book)
    }
  }

  return {
    resolve: (title) =>
      books.get(normalizeReportTitle(title)) ?? {
        title,
        author: "",
        translator: null,
        category: "",
        isbn: "",
      },
  }
}

export function groupReportItems<T>(
  items: T[],
  keyOf: (item: T) => string
): Map<string, T[]> {
  const groups = new Map<string, T[]>()

  for (const item of items) {
    const key = keyOf(item)
    const bucket = groups.get(key)
    if (bucket) {
      bucket.push(item)
    } else {
      groups.set(key, [item])
    }
  }

  return groups
}

export function sumReportValues<T>(items: T[], valueOf: (item: T) => number): number {
  return items.reduce((total, item) => total + valueOf(item), 0)
}

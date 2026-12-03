import type {
  RankDirection,
  RankedReportRow,
  RankedReportTable,
  RankExtremes,
} from "@/domain/entities/reports/RankedReportTable"

function compareRows(
  left: RankedReportRow,
  right: RankedReportRow,
  direction: RankDirection
): number {
  const difference =
    direction === "desc"
      ? right.rankValue - left.rankValue
      : left.rankValue - right.rankValue

  return difference !== 0 ? difference : left.id.localeCompare(right.id)
}

export function sortRankedReportTable(
  table: RankedReportTable,
  direction: RankDirection
): RankedReportTable {
  return {
    ...table,
    rows: [...table.rows].sort((left, right) => compareRows(left, right, direction)),
  }
}

export function getRankExtremes(table: RankedReportTable): RankExtremes | null {
  if (table.rows.length === 0) {
    return null
  }

  const ordered = [...table.rows].sort((left, right) =>
    compareRows(left, right, "desc")
  )

  return {
    highest: ordered[0],
    lowest: ordered[ordered.length - 1],
  }
}

export function toggleRankDirection(direction: RankDirection): RankDirection {
  return direction === "desc" ? "asc" : "desc"
}

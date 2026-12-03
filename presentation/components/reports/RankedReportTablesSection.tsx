"use client"

import { CalendarCheckIcon, ClipboardListIcon, ShoppingCartIcon } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { RankedReportView } from "@/domain/entities/reports/RankedReportTable"
import { RankedReportTableCard } from "@/presentation/components/reports/RankedReportTableCard"
import { rankedViewKey } from "@/presentation/components/reports/rankedReportDisplay"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import type { RankedReportTableState } from "@/presentation/viewmodels/reports/ReportsViewModelState"

type RankedReportTablesSectionProps = {
  tables: RankedReportTableState[]
  onToggleDirection: (tableId: string) => void
}

const viewOrder: RankedReportView[] = ["orders", "sales", "bookings"]

const viewIcons: Record<RankedReportView, typeof ShoppingCartIcon> = {
  orders: ClipboardListIcon,
  sales: ShoppingCartIcon,
  bookings: CalendarCheckIcon,
}

function TableStack({ tables, onToggleDirection }: RankedReportTablesSectionProps) {
  return (
    <div className="space-y-4">
      {tables.map((tableState) => (
        <RankedReportTableCard
          key={tableState.table.id}
          tableState={tableState}
          onToggleDirection={onToggleDirection}
        />
      ))}
    </div>
  )
}

export function RankedReportTablesSection({
  tables,
  onToggleDirection,
}: RankedReportTablesSectionProps) {
  const { t } = useTranslation()

  if (tables.length === 0) {
    return null
  }

  const views = viewOrder.filter((view) =>
    tables.some((tableState) => tableState.table.view === view)
  )

  if (views.length === 0) {
    return <TableStack tables={tables} onToggleDirection={onToggleDirection} />
  }

  return (
    <Tabs defaultValue={views[0]} className="gap-4">
      <TabsList>
        {views.map((view) => {
          const Icon = viewIcons[view]
          return (
            <TabsTrigger key={view} value={view}>
              <Icon className="size-4" />
              {t(rankedViewKey(view))}
            </TabsTrigger>
          )
        })}
      </TabsList>
      {views.map((view) => (
        <TabsContent key={view} value={view}>
          <TableStack
            tables={tables.filter((tableState) => tableState.table.view === view)}
            onToggleDirection={onToggleDirection}
          />
        </TabsContent>
      ))}
    </Tabs>
  )
}

"use client"

import { BookOpenIcon, CalendarClockIcon, ReceiptIcon, WalletIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { CompanyBillStats } from "@/domain/entities/company/Company"
import { formatBillDate, formatBillPrice } from "@/presentation/helpers/billDisplay"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompanyStatsCardsProps = {
  stats: CompanyBillStats
}

export function CompanyStatsCards({ stats }: CompanyStatsCardsProps) {
  const { t } = useTranslation()
  const { locale } = useLocale()

  const items = [
    {
      icon: ReceiptIcon,
      label: t("bills.companies.stats.totalBills"),
      value: stats.billCount.toLocaleString(locale),
    },
    {
      icon: WalletIcon,
      label: t("bills.companies.stats.totalAmount"),
      value: formatBillPrice(stats.totalAmount, locale),
    },
    {
      icon: BookOpenIcon,
      label: t("bills.companies.stats.productsImported"),
      value: stats.productCount.toLocaleString(locale),
    },
    {
      icon: CalendarClockIcon,
      label: t("bills.companies.stats.lastBill"),
      value: stats.lastBillDate
        ? formatBillDate(stats.lastBillDate, locale)
        : t("bills.companies.stats.noBills"),
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="rounded-lg">
          <CardContent className="flex items-center gap-4 py-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <item.icon className="size-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="truncate text-xl font-semibold tracking-tight">{item.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

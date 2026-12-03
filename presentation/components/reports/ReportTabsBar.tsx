"use client"

import type { LucideIcon } from "lucide-react"

import type { ReportCategory } from "@/domain/entities/reports/Reports"
import { ResponsiveTabsBar } from "@/presentation/components/shared/ResponsiveTabsBar"
import type { TranslationKey } from "@/presentation/i18n/messages"
import { useTranslation } from "@/presentation/i18n/useTranslation"

export type ReportTabItem = {
  value: ReportCategory
  labelKey: TranslationKey
  icon: LucideIcon
}

type ReportTabsBarProps = {
  tabs: ReportTabItem[]
  activeCategory: ReportCategory
  onSelectCategory: (category: ReportCategory) => void
}

export function ReportTabsBar({
  tabs,
  activeCategory,
  onSelectCategory,
}: ReportTabsBarProps) {
  const { t } = useTranslation()

  return (
    <ResponsiveTabsBar
      value={activeCategory}
      onValueChange={onSelectCategory}
      moreLabel={t("reports.tabs.more")}
      tabs={tabs.map((tab) => ({
        value: tab.value,
        label: t(tab.labelKey),
        icon: tab.icon,
      }))}
    />
  )
}

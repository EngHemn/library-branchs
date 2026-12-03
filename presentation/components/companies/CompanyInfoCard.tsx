"use client"

import {
  CalendarIcon,
  FileTextIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  StickyNoteIcon,
  UserIcon,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Company } from "@/domain/entities/company/Company"
import { formatBillDate } from "@/presentation/helpers/billDisplay"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompanyInfoCardProps = {
  company: Company
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null
}) {
  const { t } = useTranslation()

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-medium break-words">
          {value || (
            <span className="font-normal text-muted-foreground">
              {t("bills.companies.detail.notProvided")}
            </span>
          )}
        </p>
      </div>
    </div>
  )
}

export function CompanyInfoCard({ company }: CompanyInfoCardProps) {
  const { t } = useTranslation()
  const { locale } = useLocale()

  return (
    <Card className="rounded-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileTextIcon className="size-4 text-muted-foreground" />
          {t("bills.companies.detail.info")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <InfoRow
          icon={UserIcon}
          label={t("bills.companies.detail.contactPerson")}
          value={company.contactPerson}
        />
        <InfoRow
          icon={PhoneIcon}
          label={t("bills.companies.detail.phone")}
          value={company.phoneNumber}
        />
        <InfoRow icon={MailIcon} label={t("bills.companies.detail.email")} value={company.email} />
        <InfoRow
          icon={MapPinIcon}
          label={t("bills.companies.detail.address")}
          value={company.address}
        />
        <InfoRow
          icon={CalendarIcon}
          label={t("bills.companies.detail.createdAt")}
          value={formatBillDate(company.createdAt, locale)}
        />
        <InfoRow
          icon={StickyNoteIcon}
          label={t("bills.companies.detail.notes")}
          value={company.notes}
        />
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PlusIcon, RefreshCwIcon, SearchIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import type { CompanySummary } from "@/domain/entities/company/Company"
import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import {
  COMPANIES_LIST_HREF,
  getCompanyEditHref,
  getCompanyViewHref,
  getCreateCompanyHref,
} from "@/lib/companyLink"
import { CompaniesTable } from "@/presentation/components/companies/CompaniesTable"
import { CompanyDeleteDialog } from "@/presentation/components/companies/CompanyDeleteDialog"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import { useCompaniesViewModel } from "@/presentation/viewmodels/companies/useCompaniesViewModel"

type CompaniesTabProps = {
  authUseCase: AuthUseCase
  companyManagementUseCase: CompanyManagementUseCase
}

export function CompaniesTab({ authUseCase, companyManagementUseCase }: CompaniesTabProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { locale } = useLocale()
  const viewModel = useCompaniesViewModel(authUseCase, companyManagementUseCase)
  const { state } = viewModel
  const [pendingDelete, setPendingDelete] = useState<CompanySummary | null>(null)

  const handleConfirmDelete = (): void => {
    if (!pendingDelete) return
    void (async () => {
      const error = await viewModel.deleteCompany(pendingDelete.id)
      if (error) {
        toast.error(error)
      } else {
        toast.success(t("bills.companies.deleteSuccess"))
      }
      setPendingDelete(null)
    })()
  }

  return (
    <Card className="rounded-lg">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <CardTitle>{t("bills.companies.table.title")}</CardTitle>
          <CardDescription>
            {t("bills.companies.table.recordCount", {
              count: state.filteredCompanies.length.toLocaleString(locale),
            })}
          </CardDescription>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <div className="relative sm:w-80">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground rtl:right-3 rtl:left-auto" />
            <Input
              value={state.searchQuery}
              onChange={(event) => viewModel.setSearchQuery(event.target.value)}
              placeholder={t("bills.companies.searchPlaceholder")}
              aria-label={t("bills.companies.searchPlaceholder")}
              className="ps-9"
            />
          </div>
          <Button onClick={() => router.push(getCreateCompanyHref("", COMPANIES_LIST_HREF))}>
            <PlusIcon />
            {t("bills.companies.addCompany")}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {state.isLoading ? <Skeleton className="h-80 rounded-lg" /> : null}

        {state.error && !state.isReady ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-medium">{t("bills.companies.unavailable")}</p>
            <p className="text-sm text-muted-foreground">{state.error}</p>
            <Button variant="outline" onClick={() => void viewModel.reload()}>
              <RefreshCwIcon />
              {t("common.retry")}
            </Button>
          </div>
        ) : null}

        {state.isReady ? (
          <CompaniesTable
            companies={state.filteredCompanies}
            onView={(company) => router.push(getCompanyViewHref(company.id))}
            onEdit={(company) => router.push(getCompanyEditHref(company.id, COMPANIES_LIST_HREF))}
            onDelete={setPendingDelete}
          />
        ) : null}
      </CardContent>

      <CompanyDeleteDialog
        company={
          pendingDelete
            ? { name: pendingDelete.name, billCount: pendingDelete.stats.billCount }
            : null
        }
        isDeleting={state.isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Card>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, PencilIcon, PlusIcon, RefreshCwIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import { COMPANIES_LIST_HREF, getCompanyEditHref, getCompanyViewHref } from "@/lib/companyLink"
import { formatBillDate } from "@/presentation/helpers/billDisplay"
import { CompanyBillsTable } from "@/presentation/components/companies/CompanyBillsTable"
import { CompanyDeleteDialog } from "@/presentation/components/companies/CompanyDeleteDialog"
import { CompanyInfoCard } from "@/presentation/components/companies/CompanyInfoCard"
import { CompanyStatsCards } from "@/presentation/components/companies/CompanyStatsCards"
import { useDashboardBreadcrumbs } from "@/presentation/hooks/useDashboardBreadcrumbs"
import { useLocale } from "@/presentation/i18n/useLocale"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import { useCompanyDetailViewModel } from "@/presentation/viewmodels/companies/useCompanyDetailViewModel"

type ViewCompanyScreenProps = {
  companyId: string
  authUseCase: AuthUseCase
  companyManagementUseCase: CompanyManagementUseCase
}

function LoadingState() {
  return (
    <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
      <div className="space-y-2 pt-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-20 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-lg" />
      <Skeleton className="min-h-64 rounded-lg" />
    </div>
  )
}

export function ViewCompanyScreen({
  companyId,
  authUseCase,
  companyManagementUseCase,
}: ViewCompanyScreenProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { locale } = useLocale()
  const viewModel = useCompanyDetailViewModel(companyId, authUseCase, companyManagementUseCase)
  const { state } = viewModel
  const detail = state.detail
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const companyPath = getCompanyViewHref(companyId)

  useDashboardBreadcrumbs([
    { label: t("breadcrumbs.workspace"), href: "/dashboard" },
    { label: t("nav.bills"), href: "/dashboard/bills" },
    { label: t("bills.tabs.companies"), href: COMPANIES_LIST_HREF },
    { label: detail?.company.name ?? t("bills.companies.title") },
  ])

  const handleConfirmDelete = (): void => {
    void (async () => {
      const error = await viewModel.deleteCompany()
      setIsDeleteOpen(false)
      if (error) {
        toast.error(error)
        return
      }
      toast.success(t("bills.companies.deleteSuccess"))
      router.push(COMPANIES_LIST_HREF)
    })()
  }

  return (
    <>
      {state.isLoading ? <LoadingState /> : null}

      {state.isNotFound ? (
        <div className="flex flex-1 items-center justify-center p-4">
          <Card className="w-full max-w-md rounded-lg">
            <CardHeader>
              <CardTitle>{t("bills.companies.notFoundTitle")}</CardTitle>
              <CardDescription>{t("bills.companies.notFoundDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => router.push(COMPANIES_LIST_HREF)}>
                <ArrowLeftIcon />
                {t("bills.companies.backToCompanies")}
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {state.isError ? (
        <div className="flex flex-1 items-center justify-center p-4">
          <Card className="w-full max-w-md rounded-lg">
            <CardHeader>
              <CardTitle>{t("bills.companies.detail.unavailable")}</CardTitle>
              <CardDescription>{state.error}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button onClick={() => void viewModel.reload()}>
                <RefreshCwIcon />
                {t("common.retry")}
              </Button>
              <Button variant="outline" onClick={() => router.push(COMPANIES_LIST_HREF)}>
                <ArrowLeftIcon />
                {t("common.back")}
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {state.isLoaded && detail ? (
        <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
          <section className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-xs text-muted-foreground">{detail.company.id}</p>
              <h1 className="text-2xl font-bold tracking-normal">{detail.company.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bills.companies.detail.companySince", {
                  date: formatBillDate(detail.company.createdAt, locale),
                })}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="outline" onClick={() => router.push(COMPANIES_LIST_HREF)}>
                <ArrowLeftIcon />
                {t("common.back")}
              </Button>
              <Button variant="outline" onClick={() => router.push(getCompanyEditHref(companyId))}>
                <PencilIcon />
                {t("bills.companies.detail.editCompany")}
              </Button>
              <Button variant="destructive" onClick={() => setIsDeleteOpen(true)}>
                <Trash2Icon />
                {t("bills.companies.detail.deleteCompany")}
              </Button>
            </div>
          </section>

          <CompanyStatsCards stats={detail.stats} />
          <CompanyInfoCard company={detail.company} />

          <TooltipProvider>
            <CompanyBillsTable
              bills={detail.bills}
              headerAction={
                <Button
                  size="sm"
                  onClick={() =>
                    router.push(
                      `/dashboard/bills/create?companyId=${encodeURIComponent(companyId)}&returnTo=${encodeURIComponent(companyPath)}`
                    )
                  }
                >
                  <PlusIcon />
                  {t("bills.companies.detail.addBill")}
                </Button>
              }
              onView={(bill) => router.push(`/dashboard/bills/${bill.id}`)}
              onEdit={(bill) =>
                router.push(
                  `/dashboard/bills/${bill.id}/edit?returnTo=${encodeURIComponent(companyPath)}`
                )
              }
            />
          </TooltipProvider>

          <CompanyDeleteDialog
            company={
              isDeleteOpen
                ? { name: detail.company.name, billCount: detail.stats.billCount }
                : null
            }
            isDeleting={state.isDeleting}
            onConfirm={handleConfirmDelete}
            onCancel={() => setIsDeleteOpen(false)}
          />
        </div>
      ) : null}
    </>
  )
}

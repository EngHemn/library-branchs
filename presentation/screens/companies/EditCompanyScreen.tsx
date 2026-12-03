"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeftIcon, Loader2Icon, RefreshCwIcon, SaveIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import { COMPANIES_LIST_HREF, getCompanyViewHref } from "@/lib/companyLink"
import { CompanyFormFields } from "@/presentation/components/companies/CompanyFormFields"
import { useDashboardBreadcrumbs } from "@/presentation/hooks/useDashboardBreadcrumbs"
import { useFormSubmitSuccess } from "@/presentation/hooks/useFormSubmitSuccess"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import { useEditCompanyViewModel } from "@/presentation/viewmodels/companies/useEditCompanyViewModel"

type EditCompanyScreenProps = {
  companyId: string
  companyManagementUseCase: CompanyManagementUseCase
}

function LoadingState() {
  return (
    <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
      <div className="space-y-2 pt-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Card className="rounded-lg">
        <CardContent className="space-y-6 py-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export function EditCompanyScreen({ companyId, companyManagementUseCase }: EditCompanyScreenProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTo = searchParams.get("returnTo") ?? getCompanyViewHref(companyId)
  const { t } = useTranslation()
  const viewModel = useEditCompanyViewModel(companyId, companyManagementUseCase)
  const { state, form } = viewModel

  useDashboardBreadcrumbs([
    { label: t("breadcrumbs.workspace"), href: "/dashboard" },
    { label: t("nav.bills"), href: "/dashboard/bills" },
    { label: t("bills.tabs.companies"), href: COMPANIES_LIST_HREF },
    {
      label: state.companyName ?? t("bills.companies.title"),
      href: getCompanyViewHref(companyId),
    },
    { label: t("bills.companies.edit.breadcrumb") },
  ])

  useFormSubmitSuccess(state.isSaved, t("bills.companies.edit.updateSuccess"), returnTo)

  if (state.isLoading) {
    return <LoadingState />
  }

  if (state.isNotFound) {
    return (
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
    )
  }

  if (state.isError) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md rounded-lg">
          <CardHeader>
            <CardTitle>{t("bills.companies.edit.loadErrorTitle")}</CardTitle>
            <CardDescription>{state.error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => void viewModel.reload()}>
              <RefreshCwIcon />
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const isDisabled = state.isSaving || state.isSaved

  return (
    <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
      <section className="flex items-center justify-between gap-3 pt-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">
            {t("bills.companies.edit.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("bills.companies.edit.subtitle")}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push(returnTo)}>
          <ArrowLeftIcon />
          {t("common.back")}
        </Button>
      </section>

      {state.error ? (
        <Card className="rounded-lg border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
          <CardContent className="py-3">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">{state.error}</p>
          </CardContent>
        </Card>
      ) : null}

      <Card className="rounded-lg">
        <CardHeader>
          <CardTitle>{t("bills.companies.edit.detailsTitle")}</CardTitle>
          <CardDescription>{t("bills.companies.edit.detailsDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <CompanyFormFields form={form} disabled={isDisabled} onSubmit={viewModel.save}>
            <Separator />
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => router.push(returnTo)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isDisabled}>
                {state.isSaving ? <Loader2Icon className="animate-spin" /> : <SaveIcon />}
                {state.isSaving ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </div>
          </CompanyFormFields>
        </CardContent>
      </Card>
    </div>
  )
}

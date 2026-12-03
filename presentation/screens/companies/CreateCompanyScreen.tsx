"use client"

import { useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeftIcon, Loader2Icon, SaveIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import { COMPANIES_LIST_HREF, getCompanyViewHref, withCompanyId } from "@/lib/companyLink"
import { CompanyFormFields } from "@/presentation/components/companies/CompanyFormFields"
import { useDashboardBreadcrumbs } from "@/presentation/hooks/useDashboardBreadcrumbs"
import { useTranslation } from "@/presentation/i18n/useTranslation"
import { useCreateCompanyViewModel } from "@/presentation/viewmodels/companies/useCreateCompanyViewModel"

type CreateCompanyScreenProps = {
  companyManagementUseCase: CompanyManagementUseCase
}

export function CreateCompanyScreen({ companyManagementUseCase }: CreateCompanyScreenProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTo = searchParams.get("returnTo") ?? COMPANIES_LIST_HREF
  const isReturningToBillForm = returnTo !== COMPANIES_LIST_HREF
  const { t } = useTranslation()
  const viewModel = useCreateCompanyViewModel(
    companyManagementUseCase,
    searchParams.get("name") ?? ""
  )
  const { state, form } = viewModel
  const handledSaveRef = useRef(false)

  useDashboardBreadcrumbs([
    { label: t("breadcrumbs.workspace"), href: "/dashboard" },
    { label: t("nav.bills"), href: "/dashboard/bills" },
    { label: t("bills.tabs.companies"), href: COMPANIES_LIST_HREF },
    { label: t("bills.companies.create.breadcrumb") },
  ])

  useEffect(() => {
    if (!state.createdCompany || handledSaveRef.current) return
    handledSaveRef.current = true
    toast.success(t("bills.companies.create.createSuccess"))
    router.push(
      isReturningToBillForm
        ? withCompanyId(returnTo, state.createdCompany.id)
        : getCompanyViewHref(state.createdCompany.id)
    )
  }, [isReturningToBillForm, returnTo, router, state.createdCompany, t])

  const isDisabled = state.isSaving || state.isSaved

  return (
    <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
      <section className="flex items-center justify-between gap-3 pt-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">
            {t("bills.companies.create.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("bills.companies.create.subtitle")}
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
          <CardTitle>{t("bills.companies.create.detailsTitle")}</CardTitle>
          <CardDescription>{t("bills.companies.create.detailsDescription")}</CardDescription>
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
                {state.isSaving ? t("common.creating") : t("bills.companies.create.createButton")}
              </Button>
            </div>
          </CompanyFormFields>
        </CardContent>
      </Card>
    </div>
  )
}

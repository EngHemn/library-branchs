"use client"

import { use } from "react"

import { companyManagementUseCase } from "@/app/dashboard/bills/companyDependencies"
import { dashboardAuthUseCase } from "@/app/dashboard/dashboardAuthDependencies"
import { ViewCompanyScreen } from "@/presentation/screens/companies/ViewCompanyScreen"

type PageProps = {
  params: Promise<{ companyId: string }>
}

export default function Page({ params }: PageProps) {
  const { companyId } = use(params)
  return (
    <ViewCompanyScreen
      companyId={companyId}
      authUseCase={dashboardAuthUseCase}
      companyManagementUseCase={companyManagementUseCase}
    />
  )
}

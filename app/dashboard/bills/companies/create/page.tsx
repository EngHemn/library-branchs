"use client"

import { Suspense } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { companyManagementUseCase } from "@/app/dashboard/bills/companyDependencies"
import { CreateCompanyScreen } from "@/presentation/screens/companies/CreateCompanyScreen"

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
          <Skeleton className="mt-4 h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      }
    >
      <CreateCompanyScreen companyManagementUseCase={companyManagementUseCase} />
    </Suspense>
  )
}

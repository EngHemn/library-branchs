"use client"

import { Suspense, use } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { companyManagementUseCase } from "@/app/dashboard/bills/companyDependencies"
import { EditCompanyScreen } from "@/presentation/screens/companies/EditCompanyScreen"

type PageProps = {
  params: Promise<{ companyId: string }>
}

export default function Page({ params }: PageProps) {
  const { companyId } = use(params)
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col gap-5 p-4 pt-0 md:p-6 md:pt-0">
          <Skeleton className="mt-4 h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      }
    >
      <EditCompanyScreen companyId={companyId} companyManagementUseCase={companyManagementUseCase} />
    </Suspense>
  )
}

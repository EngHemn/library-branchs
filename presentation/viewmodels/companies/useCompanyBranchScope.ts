"use client"

import { useQuery } from "@tanstack/react-query"

import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import { getDashboardBranchScope, toDashboardBranches } from "@/domain/services/dashboardBranchScope"
import { useLookupUseCase } from "@/presentation/hooks/useLookup"

type CompanyBranchScope = {
  branchIds: string[]
  scopeKey: string
  isUserReady: boolean
  isUserPending: boolean
  userError: Error | null
  refetchUser: () => Promise<void>
}

export function useCompanyBranchScope(authUseCase: AuthUseCase): CompanyBranchScope {
  const branchDirectory = useLookupUseCase().getBranches()
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const result = await authUseCase.getCurrentUser()
      if (!result.success) throw new Error(result.error)
      return result.data ?? null
    },
  })

  const user = userQuery.data ?? null
  const branchIds = user ? getDashboardBranchScope(user, toDashboardBranches(branchDirectory), branchDirectory).branchIds : []

  return {
    branchIds,
    scopeKey: branchIds.join(","),
    isUserReady: userQuery.isSuccess,
    isUserPending: userQuery.isPending,
    userError: userQuery.error,
    refetchUser: async () => {
      await userQuery.refetch()
    },
  }
}

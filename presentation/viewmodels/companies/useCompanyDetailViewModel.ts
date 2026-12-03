"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { CompanyDetail } from "@/domain/entities/company/Company"
import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import { useCompanyBranchScope } from "./useCompanyBranchScope"

type CompanyDetailStatus = "loading" | "ready" | "not-found" | "error"

type CompanyDetailViewModelState = {
  status: CompanyDetailStatus
  detail: CompanyDetail | null
  error: string | null
  isLoading: boolean
  isLoaded: boolean
  isNotFound: boolean
  isError: boolean
  isDeleting: boolean
}

type CompanyDetailViewModel = {
  state: CompanyDetailViewModelState
  deleteCompany: () => Promise<string | null>
  reload: () => Promise<void>
}

export function useCompanyDetailViewModel(
  companyId: string,
  authUseCase: AuthUseCase,
  companyManagementUseCase: CompanyManagementUseCase
): CompanyDetailViewModel {
  const queryClient = useQueryClient()
  const scope = useCompanyBranchScope(authUseCase)

  const detailQuery = useQuery({
    queryKey: ["companies", companyId, scope.scopeKey],
    queryFn: async () => {
      const result = await companyManagementUseCase.getCompanyById(companyId, scope.branchIds)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    enabled: scope.isUserReady,
  })

  const { mutateAsync, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const result = await companyManagementUseCase.deleteCompany(companyId)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["companies"] })
      void queryClient.invalidateQueries({ queryKey: ["bill-form-options"] })
    },
  })

  async function deleteCompany(): Promise<string | null> {
    try {
      await mutateAsync()
      return null
    } catch (error) {
      return error instanceof Error ? error.message : "Delete failed."
    }
  }

  async function reload(): Promise<void> {
    await Promise.all([scope.refetchUser(), detailQuery.refetch()])
  }

  const status: CompanyDetailStatus =
    detailQuery.isError || scope.userError
      ? "error"
      : scope.isUserPending || detailQuery.isPending
        ? "loading"
        : detailQuery.data === null
          ? "not-found"
          : "ready"

  return {
    state: {
      status,
      detail: detailQuery.data ?? null,
      error: detailQuery.error?.message ?? scope.userError?.message ?? null,
      isLoading: status === "loading",
      isLoaded: status === "ready",
      isNotFound: status === "not-found",
      isError: status === "error",
      isDeleting,
    },
    deleteCompany,
    reload,
  }
}

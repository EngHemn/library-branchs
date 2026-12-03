"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { CompanySummary } from "@/domain/entities/company/Company"
import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"
import { useCompanyBranchScope } from "./useCompanyBranchScope"

type CompaniesViewModelState = {
  companies: CompanySummary[]
  filteredCompanies: CompanySummary[]
  searchQuery: string
  error: string | null
  isLoading: boolean
  isReady: boolean
  isDeleting: boolean
}

type CompaniesViewModel = {
  state: CompaniesViewModelState
  setSearchQuery: (value: string) => void
  deleteCompany: (companyId: string) => Promise<string | null>
  reload: () => Promise<void>
}

function filterCompanies(companies: CompanySummary[], searchQuery: string): CompanySummary[] {
  const normalizedSearch = searchQuery.trim().toLowerCase()
  if (!normalizedSearch) return companies

  return companies.filter(
    (company) =>
      company.name.toLowerCase().includes(normalizedSearch) ||
      company.id.toLowerCase().includes(normalizedSearch) ||
      company.contactPerson.toLowerCase().includes(normalizedSearch) ||
      company.phoneNumber.toLowerCase().includes(normalizedSearch) ||
      company.email.toLowerCase().includes(normalizedSearch)
  )
}

export function useCompaniesViewModel(
  authUseCase: AuthUseCase,
  companyManagementUseCase: CompanyManagementUseCase
): CompaniesViewModel {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState("")
  const scope = useCompanyBranchScope(authUseCase)

  const companiesQuery = useQuery({
    queryKey: ["companies", scope.scopeKey],
    queryFn: async () => {
      const result = await companyManagementUseCase.getCompanies(scope.branchIds)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    enabled: scope.isUserReady,
  })

  const { mutateAsync: deleteCompanyAsync, isPending: isDeleting } = useMutation({
    mutationFn: async (companyId: string) => {
      const result = await companyManagementUseCase.deleteCompany(companyId)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["companies"] })
      void queryClient.invalidateQueries({ queryKey: ["bill-form-options"] })
    },
  })

  async function deleteCompany(companyId: string): Promise<string | null> {
    try {
      await deleteCompanyAsync(companyId)
      return null
    } catch (error) {
      return error instanceof Error ? error.message : "Delete failed."
    }
  }

  async function reload(): Promise<void> {
    await Promise.all([scope.refetchUser(), companiesQuery.refetch()])
  }

  const companies = companiesQuery.data ?? []

  return {
    state: {
      companies,
      filteredCompanies: filterCompanies(companies, searchQuery),
      searchQuery,
      error: companiesQuery.error?.message ?? scope.userError?.message ?? null,
      isLoading: scope.isUserPending || companiesQuery.isPending,
      isReady: companiesQuery.isSuccess,
      isDeleting,
    },
    setSearchQuery,
    deleteCompany,
    reload,
  }
}

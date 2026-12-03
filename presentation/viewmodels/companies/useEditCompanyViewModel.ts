"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  companyFormSchema,
  emptyCompanyFormValues,
  type CompanyFormValues,
} from "@/domain/schemas/companyFormSchema"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"

type EditCompanyStatus = "loading" | "ready" | "not-found" | "error"

type EditCompanyViewModelState = {
  status: EditCompanyStatus
  companyName: string | null
  error: string | null
  isLoading: boolean
  isReady: boolean
  isNotFound: boolean
  isError: boolean
  isSaving: boolean
  isSaved: boolean
}

type EditCompanyViewModel = {
  state: EditCompanyViewModelState
  form: ReturnType<typeof useForm<CompanyFormValues>>
  save: (values: CompanyFormValues) => Promise<void>
  reload: () => Promise<void>
}

export function useEditCompanyViewModel(
  companyId: string,
  companyManagementUseCase: CompanyManagementUseCase
): EditCompanyViewModel {
  const queryClient = useQueryClient()

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: emptyCompanyFormValues,
  })

  const detailQuery = useQuery({
    queryKey: ["companies", companyId, "edit"],
    queryFn: async () => {
      const result = await companyManagementUseCase.getCompanyById(companyId, [])
      if (!result.success) throw new Error(result.error)
      return result.data?.company ?? null
    },
  })

  useEffect(() => {
    if (!detailQuery.data) return
    form.reset({
      name: detailQuery.data.name,
      contactPerson: detailQuery.data.contactPerson,
      phoneNumber: detailQuery.data.phoneNumber,
      email: detailQuery.data.email,
      address: detailQuery.data.address,
      notes: detailQuery.data.notes,
    })
  }, [detailQuery.data, form])

  const { mutateAsync, isPending, isSuccess, error } = useMutation({
    mutationFn: async (values: CompanyFormValues) => {
      const result = await companyManagementUseCase.updateCompany({ id: companyId, ...values })
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["companies"] })
      void queryClient.invalidateQueries({ queryKey: ["bill-form-options"] })
      void queryClient.invalidateQueries({ queryKey: ["bills"] })
    },
  })

  async function save(values: CompanyFormValues): Promise<void> {
    try {
      await mutateAsync(values)
    } catch {
      return
    }
  }

  async function reload(): Promise<void> {
    await detailQuery.refetch()
  }

  const status: EditCompanyStatus = detailQuery.isError
    ? "error"
    : detailQuery.isPending
      ? "loading"
      : detailQuery.data === null
        ? "not-found"
        : "ready"

  return {
    state: {
      status,
      companyName: detailQuery.data?.name ?? null,
      error: error?.message ?? detailQuery.error?.message ?? null,
      isLoading: status === "loading",
      isReady: status === "ready",
      isNotFound: status === "not-found",
      isError: status === "error",
      isSaving: isPending,
      isSaved: isSuccess,
    },
    form,
    save,
    reload,
  }
}

"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import type { Company } from "@/domain/entities/company/Company"
import {
  companyFormSchema,
  emptyCompanyFormValues,
  type CompanyFormValues,
} from "@/domain/schemas/companyFormSchema"
import type { CompanyManagementUseCase } from "@/domain/usecases/companies/CompanyManagementUseCase"

type CreateCompanyViewModelState = {
  createdCompany: Company | null
  error: string | null
  isSaving: boolean
  isSaved: boolean
}

type CreateCompanyViewModel = {
  state: CreateCompanyViewModelState
  form: ReturnType<typeof useForm<CompanyFormValues>>
  save: (values: CompanyFormValues) => Promise<void>
}

export function useCreateCompanyViewModel(
  companyManagementUseCase: CompanyManagementUseCase,
  initialName: string
): CreateCompanyViewModel {
  const queryClient = useQueryClient()

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: { ...emptyCompanyFormValues, name: initialName },
  })

  const { mutateAsync, data, isPending, isSuccess, error } = useMutation({
    mutationFn: async (values: CompanyFormValues) => {
      const result = await companyManagementUseCase.createCompany(values)
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["companies"] })
      void queryClient.invalidateQueries({ queryKey: ["bill-form-options"] })
    },
  })

  async function save(values: CompanyFormValues): Promise<void> {
    try {
      await mutateAsync(values)
    } catch {
      return
    }
  }

  return {
    state: {
      createdCompany: data ?? null,
      error: error?.message ?? null,
      isSaving: isPending,
      isSaved: isSuccess,
    },
    form,
    save,
  }
}

"use client"

import { useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery } from "@tanstack/react-query"

import {
  billFormSchema,
  type BillFormValues,
} from "@/domain/schemas/billFormSchema"
import type { AuthUseCase } from "@/domain/usecases/auth/AuthUseCase"
import type { GetBillsUseCase } from "@/domain/usecases/bills/GetBillsUseCase"
import {
  isBranchScopedDashboardUser,
  resolveUserBranchId,
} from "@/domain/services/dashboardBranchScope"
import type { CreateBillStatus, CreateBillViewModelState } from "./CreateBillViewModelState"

type CreateBillViewModel = {
  state: CreateBillViewModelState
  form: ReturnType<typeof useForm<BillFormValues>>
  save: (values: BillFormValues) => Promise<void>
  selectCompany: (companyId: string) => void
}

export function useCreateBillViewModel(
  authUseCase: AuthUseCase,
  getBillsUseCase: GetBillsUseCase,
  initialCompanyId: string | null = null
): CreateBillViewModel {
  const appliedInitialCompanyRef = useRef(false)
  const form = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      branchId: "",
      companyId: initialCompanyId ?? "",
      billDate: "",
      phoneNumber: "",
      price: 0,
      imageUrl: null,
      items: [],
    },
  })

  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const result = await authUseCase.getCurrentUser()
      if (!result.success) throw new Error(result.error)
      return result.data ?? null
    },
  })

  const optionsQuery = useQuery({
    queryKey: ["bill-form-options"],
    queryFn: async () => {
      const result = await getBillsUseCase.getBillFormOptions()
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    refetchOnMount: "always",
    enabled: userQuery.isSuccess,
  })

  const {
    mutateAsync,
    isPending: isSaving,
    isSuccess: isSaved,
    error: mutationError,
  } = useMutation({
    mutationFn: async (values: BillFormValues) => {
      const user = userQuery.data
      const result = await getBillsUseCase.createBill({
        ...values,
        addedBy: {
          staffId: user?.id ?? "unknown",
          staffName: user?.fullName ?? "Unknown",
        },
      })
      if (!result.success) throw new Error(result.error)
      return result.data
    },
  })

  async function save(values: BillFormValues): Promise<void> {
    try {
      await mutateAsync(values)
    } catch {}
  }

  function selectCompany(companyId: string): void {
    const company = optionsQuery.data?.companies.find((item) => item.id === companyId)
    if (!company) return
    form.setValue("phoneNumber", company.phoneNumber, { shouldValidate: true })
  }

  useEffect(() => {
    if (!optionsQuery.data || !initialCompanyId || appliedInitialCompanyRef.current) return
    appliedInitialCompanyRef.current = true
    const company = optionsQuery.data.companies.find((item) => item.id === initialCompanyId)
    if (!company) return
    form.setValue("companyId", company.id)
    form.setValue("phoneNumber", company.phoneNumber)
  }, [optionsQuery.data, initialCompanyId, form])

  const user = userQuery.data ?? null
  const isBranchScopedUser = user ? isBranchScopedDashboardUser(user) : false
  const showBranchField = !isBranchScopedUser
  const userBranchId = user ? resolveUserBranchId(user) : ""

  useEffect(() => {
    if (!user || !isBranchScopedDashboardUser(user) || form.getValues("branchId")) return
    form.setValue("branchId", userBranchId)
  }, [user, userBranchId, form])

  const status: CreateBillStatus =
    userQuery.isPending || optionsQuery.isPending
      ? "loading"
      : isSaved
        ? "saved"
        : isSaving
          ? "saving"
          : "ready"

  const state: CreateBillViewModelState = {
    status,
    branchOptions: optionsQuery.data?.branches ?? [],
    companyOptions: optionsQuery.data?.companies ?? [],
    bookOptions: optionsQuery.data?.books ?? [],
    showBranchField,
    error: mutationError?.message ?? optionsQuery.error?.message ?? userQuery.error?.message ?? null,
    isLoading: status === "loading",
    isReady: status === "ready",
    isSaving,
    isSaved,
  }

  return { state, form, save, selectCompany }
}

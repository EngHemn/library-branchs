"use client"

import { useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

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
import { toBillDateInputValue } from "@/presentation/helpers/billDisplay"
import type { EditBillStatus, EditBillViewModelState } from "./EditBillViewModelState"

type EditBillViewModel = {
  state: EditBillViewModelState
  form: ReturnType<typeof useForm<BillFormValues>>
  save: (values: BillFormValues) => Promise<void>
  selectCompany: (companyId: string) => void
}

export function useEditBillViewModel(
  billId: string,
  authUseCase: AuthUseCase,
  getBillsUseCase: GetBillsUseCase,
  initialCompanyId: string | null = null
): EditBillViewModel {
  const queryClient = useQueryClient()
  const appliedInitialCompanyRef = useRef(false)

  const form = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      branchId: "",
      companyId: "",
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

  const detailQuery = useQuery({
    queryKey: ["bills", billId],
    queryFn: async () => {
      const result = await getBillsUseCase.getBillById(billId)
      if (!result.success) throw new Error(result.error)
      return result.data ?? null
    },
    enabled: userQuery.isSuccess,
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

  const user = userQuery.data ?? null
  const isBranchScopedUser = user ? isBranchScopedDashboardUser(user) : false
  const showBranchField = !isBranchScopedUser
  const userBranchId = user ? resolveUserBranchId(user) : ""

  useEffect(() => {
    if (!detailQuery.data) return

    form.reset({
      branchId: detailQuery.data.branchId,
      companyId: detailQuery.data.companyId,
      billDate: toBillDateInputValue(detailQuery.data.billDate),
      phoneNumber: detailQuery.data.phoneNumber,
      price: detailQuery.data.price,
      imageUrl: detailQuery.data.imageUrl ?? null,
      items: detailQuery.data.products.map((product) => ({
        bookId: product.bookId,
        quantity: product.quantity,
        initialPrice: product.initialPrice,
        newPrice: product.newPrice,
      })),
    })
  }, [detailQuery.data, form])

  function selectCompany(companyId: string): void {
    const company = optionsQuery.data?.companies.find((item) => item.id === companyId)
    if (!company) return
    form.setValue("phoneNumber", company.phoneNumber, { shouldValidate: true })
  }

  useEffect(() => {
    if (!detailQuery.data || !optionsQuery.data || !initialCompanyId) return
    if (appliedInitialCompanyRef.current) return
    appliedInitialCompanyRef.current = true
    const company = optionsQuery.data.companies.find((item) => item.id === initialCompanyId)
    if (!company) return
    form.setValue("companyId", company.id)
    form.setValue("phoneNumber", company.phoneNumber)
  }, [detailQuery.data, optionsQuery.data, initialCompanyId, form])

  useEffect(() => {
    if (!user || !isBranchScopedDashboardUser(user) || form.getValues("branchId")) return
    form.setValue("branchId", userBranchId)
  }, [user, userBranchId, form])

  const {
    mutateAsync,
    isPending: isSaving,
    isSuccess: isSaved,
    error: mutationError,
  } = useMutation({
    mutationFn: async (values: BillFormValues) => {
      const addedBy = { staffId: user?.id ?? '', staffName: user?.fullName ?? '' };
      const result = await getBillsUseCase.updateBill({ id: billId, ...values, addedBy });
      if (!result.success) throw new Error(result.error)
      return result.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] })
      void queryClient.invalidateQueries({ queryKey: ["bills", billId] })
    },
  })

  async function save(values: BillFormValues): Promise<void> {
    try {
      await mutateAsync(values)
    } catch {}
  }

  const queryError = detailQuery.error ?? optionsQuery.error ?? userQuery.error

  const status: EditBillStatus = isSaved
    ? "saved"
    : isSaving
      ? "saving"
      : detailQuery.isError || optionsQuery.isError || userQuery.isError
        ? "error"
        : detailQuery.isPending || optionsQuery.isPending || userQuery.isPending
          ? "loading"
          : detailQuery.data === null
            ? "not-found"
            : "ready"

  const state: EditBillViewModelState = {
    status,
    branchOptions: optionsQuery.data?.branches ?? [],
    companyOptions: optionsQuery.data?.companies ?? [],
    bookOptions: optionsQuery.data?.books ?? [],
    showBranchField,
    error: mutationError?.message ?? queryError?.message ?? null,
    isLoading: status === "loading",
    isReady: status === "ready",
    isNotFound: status === "not-found",
    isError: status === "error",
    isSaving,
    isSaved,
  }

  return { state, form, save, selectCompany }
}

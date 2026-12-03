"use client"

export type StockBookOption = {
  id: string
  title: string
  isbn: string
  author: string
}

export type CreateStockStatus =
  | "idle"
  | "loading"
  | "ready"
  | "saving"
  | "saved"
  | "error"

export type CreateStockViewModelState = {
  status: CreateStockStatus
  error: string | null
  books: StockBookOption[]
  subBranches: { id: string; name: string }[]
  showSubBranchField: boolean
  isLoading: boolean
  isReady: boolean
  isSaving: boolean
  isSaved: boolean
}

export type BillAddedBy = {
  staffId: string
  staffName: string
}

export type Bill = {
  id: string
  branchId: string
  branchName: string
  companyId: string
  companyName: string
  billDate: string
  phoneNumber: string
  price: number
  productCount: number
  imageUrl?: string | null
  addedBy: BillAddedBy
}

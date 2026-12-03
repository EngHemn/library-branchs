import { fakeBranches } from "@/data/fake/fakeBranches"
import { fakeSaleBooks } from "@/data/fake/fakeSaleBooks"
import type { CartItem } from "@/domain/entities/sales/CartItem"
import type { Sale } from "@/domain/entities/sales/Sale"

const INITIAL_SALES_COUNT = 123

function generateInitialSalesHistory(): Sale[] {
  const baseDate = new Date("2026-01-01T08:00:00.000Z")
  const history: Sale[] = []

  for (let index = 0; index < INITIAL_SALES_COUNT; index += 1) {
    const branch = fakeBranches[index % fakeBranches.length]
    const branchBooks = fakeSaleBooks.filter((book) => book.branchId === branch.id)
    if (branchBooks.length === 0) continue

    const firstBook = branchBooks[index % branchBooks.length]
    const secondBook = branchBooks[(index + 1) % branchBooks.length]

    const firstQuantity = (index % 3) + 1
    const secondQuantity = ((index + 1) % 2) + 1

    const items: CartItem[] = [
      { book: { ...firstBook }, quantity: firstQuantity },
      { book: { ...secondBook }, quantity: secondQuantity },
    ]

    const subtotal = items.reduce(
      (sum, item) => sum + item.book.price * item.quantity,
      0
    )
    const discountAmount = items.reduce(
      (sum, item) =>
        sum + ((item.book.price * item.book.discount) / 100) * item.quantity,
      0
    )

    const createdAt = new Date(baseDate)
    createdAt.setDate(baseDate.getDate() + index)
    createdAt.setHours(9 + (index % 9), (index * 7) % 60, 0, 0)

    history.unshift({
      id: `SALE-${String(index + 1).padStart(4, "0")}`,
      branchId: branch.id,
      branchName: branch.branchName,
      items,
      subtotal,
      discountAmount,
      total: subtotal - discountAmount,
      status: index % 11 === 0 ? "voided" : "completed",
      createdAt: createdAt.toISOString(),
    })
  }

  return history
}

let saleIdCounter = INITIAL_SALES_COUNT + 1
const salesHistory: Sale[] = generateInitialSalesHistory()

export function nextSaleId(): string {
  const id = `SALE-${String(saleIdCounter).padStart(4, "0")}`
  saleIdCounter += 1
  return id
}

export function recordSale(sale: Sale): void {
  salesHistory.unshift({ ...sale, items: sale.items.map((item) => ({ ...item })) })
}

export function getSalesHistorySnapshot(): Sale[] {
  return salesHistory.map((sale) => ({
    ...sale,
    items: sale.items.map((item) => ({ ...item, book: { ...item.book } })),
  }))
}

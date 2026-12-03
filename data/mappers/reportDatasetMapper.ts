import { fakeBills } from "@/data/fake/fakeBills"
import { fakeBookings } from "@/data/fake/fakeBookings"
import { getFakeGroupSalesHistoryByGroupId } from "@/data/fake/fakeGroupSalesHistory"
import { fakeGroups } from "@/data/fake/fakeGroups"
import { fakeNeeds } from "@/data/fake/fakeNeeds"
import { getFakeMemberDetailList } from "@/data/fake/fakeMemberDetails"
import { fakeOrders } from "@/data/fake/fakeOrders"
import { fakeSaleBooks } from "@/data/fake/fakeSaleBooks"
import { getFakeShelfBooks } from "@/data/fake/fakeShelfBooks"
import { fakeShelfSeeds } from "@/data/fake/fakeShelves"
import { fakeStockRows } from "@/data/fake/fakeStock"
import { toOrderDetail } from "@/data/mappers/orderDetailMapper"
import {
  findLibraryBookById,
  getLibraryBooksSnapshot,
} from "@/data/shared/libraryBooksStore"
import { getSalesHistorySnapshot } from "@/data/shared/salesHistoryStore"
import type {
  ReportCatalogBook,
  ReportDataset,
  ReportGroupSaleLine,
  ReportSaleLine,
} from "@/domain/entities/reports/ReportDataset"
import type { CartItem } from "@/domain/entities/sales/CartItem"
import { computeLowStockAlertsFromStock } from "@/domain/services/alerts/computeLowStockAlerts"
import { getNeedCategoryLabel } from "@/domain/entities/need/NeedCategory"

function lineRevenue(item: CartItem): number {
  return item.book.price * item.quantity * (1 - item.book.discount / 100)
}

function buildCatalog(): ReportCatalogBook[] {
  const libraryBooks = getLibraryBooksSnapshot().map((book) => ({
    title: book.title,
    author: book.author,
    translator: book.translator,
    category: book.category,
    isbn: book.isbn,
  }))

  const saleBooks = fakeSaleBooks.map((book) => ({
    title: book.title,
    author: book.author,
    translator: book.translator ?? null,
    category: book.category,
    isbn: "",
  }))

  return [...libraryBooks, ...saleBooks]
}

function buildSales(): ReportSaleLine[] {
  return getSalesHistorySnapshot()
    .filter((sale) => sale.status === "completed")
    .flatMap((sale) =>
      sale.items.map((item) => ({
        saleId: sale.id,
        branchId: sale.branchId,
        title: item.book.title,
        quantity: item.quantity,
        revenue: lineRevenue(item),
        soldAt: sale.createdAt,
      }))
    )
}

function buildGroupSales(groupId: string): ReportGroupSaleLine[] {
  return getFakeGroupSalesHistoryByGroupId(groupId)
    .filter((record) => record.status === "completed")
    .flatMap((record) =>
      record.items.map((item) => ({
        title: item.book.title,
        quantity: item.quantity,
        revenue: lineRevenue(item),
        soldAt: record.createdAt,
      }))
    )
}

export function toReportDataset(): ReportDataset {
  return {
    catalog: buildCatalog(),
    sales: buildSales(),
    orders: fakeOrders
      .filter((order) => order.status !== "cancelled")
      .flatMap((order) =>
        toOrderDetail(order).items.map((item) => ({
          orderId: order.id,
          branchId: order.branchId,
          title: item.title,
          quantity: item.quantity,
          amount: item.quantity * item.unitPrice,
          orderedAt: order.orderDate,
        }))
      ),
    bookings: fakeBookings.map((booking) => ({
      bookingId: booking.id,
      branchId: booking.branchId,
      title: booking.bookTitle,
      status: booking.status,
      bookedAt: booking.bookingDate,
    })),
    groups: fakeGroups
      .filter((group) => group.deletedAt === null)
      .map((group) => ({
        groupId: group.id,
        name: group.name,
        branchId: group.branchId,
        bookTitles: group.bookIds
          .map((bookId) => findLibraryBookById(bookId)?.title ?? "")
          .filter((title) => title !== ""),
        sales: buildGroupSales(group.id),
      })),
    shelves: fakeShelfSeeds.map((shelf) => ({
      shelfId: shelf.id,
      name: shelf.name,
      code: shelf.code,
      branchId: shelf.branchId,
      branchName: shelf.branchName,
      books: getFakeShelfBooks(shelf.id).map((book) => ({
        title: book.title,
        quantity: book.quantity,
      })),
    })),
    stock: fakeStockRows.map((row) => ({
      stockId: row.id,
      branchId: row.branchId,
      branchName: row.branchName,
      title: row.bookTitle,
      isbn: row.isbn,
      category: row.category,
      currentStock: row.currentStock,
      reservedStock: row.reservedStock,
      availableStock: row.availableStock,
      minStock: row.minStock,
    })),
    lowStock: computeLowStockAlertsFromStock(fakeStockRows).map((alert) => ({
      alertId: alert.id,
      branchId: alert.branchId,
      branchName: alert.branchName,
      title: alert.bookTitle,
      isbn: alert.isbn,
      currentStock: alert.currentStock,
      minStock: alert.minimumStock,
      shortage: alert.shortageQuantity,
      raisedAt: alert.createdAt,
    })),
    bills: fakeBills.map((bill) => ({
      billId: bill.id,
      branchId: bill.branchId,
      branchName: bill.branchName,
      companyName: bill.companyName,
      amount: bill.price,
      productCount: bill.productCount,
      billedAt: bill.billDate,
    })),
    members: getFakeMemberDetailList().map((member) => ({
      memberId: member.id,
      name: member.memberName,
      membershipNumber: member.membershipNumber,
      branchId: member.branchId,
      status: member.status,
      registeredAt: member.registrationDate,
      activeBookings: member.bookings.active.length,
      totalBookings:
        member.bookings.active.length +
        member.bookings.lateReturns.length +
        member.bookings.history.length,
      lateReturns: member.bookings.lateReturns.length,
      branchesUsed: member.allBranchesUsed.length,
    })),
    needs: fakeNeeds.map((need) => ({
      needId: need.id,
      name: need.name,
      category: getNeedCategoryLabel(need.category),
      branchId: need.branchId,
      branchName: need.branchName,
      requestedBy: need.requestedBy,
      quantity: need.quantity,
      priority: need.priority,
      status: need.status,
      requestedAt: need.createdAt,
    })),
  }
}

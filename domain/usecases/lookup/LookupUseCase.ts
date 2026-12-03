import type { Book } from "@/domain/entities/book/Book"
import type { Branch } from "@/domain/entities/branch/Branch"
import type { Category } from "@/domain/entities/category/Category"
import type { LookupRepository } from "@/domain/repositories/LookupRepository"

export class LookupUseCase {
  constructor(private readonly lookupRepository: LookupRepository) {}

  getBranches(): Branch[] {
    const result = this.lookupRepository.getBranches()
    return result.success ? result.data : []
  }

  findAuthorIdByName(name: string): string | null {
    const result = this.lookupRepository.getAuthors()
    if (!result.success) return null
    return result.data.find((author) => author.name === name)?.id ?? null
  }

  findTranslatorIdByName(name: string): string | null {
    const result = this.lookupRepository.getTranslators()
    if (!result.success) return null
    return (
      result.data.find((translator) => translator.name === name)?.id ?? null
    )
  }

  findParentBranchId(branchId: string): string | null {
    const branches = this.getBranches()
    const branch = branches.find((item) => item.id === branchId)

    if (!branch?.parentBranch) {
      return null
    }

    const parent = branches.find(
      (item) => item.branchName === branch.parentBranch
    )
    return parent?.id ?? null
  }

  resolveBranchAdminStaffId(
    branchId: string,
    adminName: string
  ): string | null {
    const result = this.lookupRepository.getStaff()
    if (!result.success) return null

    const branchStaff = result.data.filter(
      (member) => member.branchId === branchId
    )

    const byName = branchStaff.find((member) => member.staffName === adminName)
    if (byName) {
      return byName.id
    }

    const branchAdmin = branchStaff.find(
      (member) => member.role === "branch_admin"
    )
    if (branchAdmin) {
      return branchAdmin.id
    }

    const activeStaff = branchStaff.find((member) => member.status === "active")
    return activeStaff?.id ?? null
  }

  findCategoryByName(name: string): Category | null {
    const result = this.lookupRepository.getCategories()
    if (!result.success) return null
    return result.data.find((category) => category.name === name) ?? null
  }

  findLibraryBookById(bookId: string): Book | null {
    const result = this.lookupRepository.findLibraryBookById(bookId)
    return result.success ? result.data : null
  }
}

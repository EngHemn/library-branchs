import type { Branch } from "@/domain/entities/branch/Branch"
import type { User } from "@/domain/entities/User"
import {
  getDashboardBranchScope,
  isBranchScopedDashboardUser,
  resolveUserBranchId,
  toDashboardBranches,
} from "@/domain/services/dashboardBranchScope"

export type BookBranchOption = {
  id: string
  name: string
}

export function isBranchScopedBooksUser(
  user: Pick<User, "branchType" | "loginType">
): boolean {
  return isBranchScopedDashboardUser(user)
}

export function getBookBranchFormOptions(
  user: User,
  branchDirectory: Branch[]
): BookBranchOption[] {
  const branchScope = getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  )

  return branchScope.branches.map((branch) => ({
    id: branch.id,
    name: branch.name,
  }))
}

export function getDefaultBookBranchId(user: User): string {
  return resolveUserBranchId(user)
}

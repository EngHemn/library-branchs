import type { Branch } from "@/domain/entities/branch/Branch"
import type { Shelf, ShelfSummary } from "@/domain/entities/shelf/Shelf"
import type { User } from "@/domain/entities/User"
import type { ShelfBranchOption } from "@/domain/repositories/ShelfManagementRepository"
import {
  type DashboardBranchScope,
  getDashboardBranchScope,
  isBranchScopedDashboardUser,
  resolveUserBranchId,
  toDashboardBranches,
} from "@/domain/services/dashboardBranchScope"

export function getShelfDashboardBranchScope(
  user: User,
  branchDirectory: Branch[]
): DashboardBranchScope {
  return getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  )
}

export function getShelfBranchFormOptions(
  user: User,
  branchDirectory: Branch[]
): ShelfBranchOption[] {
  const branchScope = getShelfDashboardBranchScope(user, branchDirectory)

  return branchScope.branches.map((branch) => ({
    id: branch.id,
    name: branch.name,
  }))
}

export function getDefaultShelfBranchId(user: User): string {
  return resolveUserBranchId(user)
}

export function getScopedShelfBranchIds(
  user: User,
  branchDirectory: Branch[]
): string[] {
  return getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  ).branchIds
}

export function filterShelvesByBranchScope(
  shelves: Shelf[],
  user: User,
  branchDirectory: Branch[]
): Shelf[] {
  const scopedBranchIds = getScopedShelfBranchIds(user, branchDirectory)

  if (isBranchScopedDashboardUser(user)) {
    const userBranchId = resolveUserBranchId(user)
    return shelves.filter((shelf) => shelf.branchId === userBranchId)
  }

  return shelves.filter((shelf) => scopedBranchIds.includes(shelf.branchId))
}

export function buildScopedShelfSummary(shelves: Shelf[]): ShelfSummary {
  return {
    totalShelves: shelves.length,
    mainBranchShelves: shelves.filter((shelf) => shelf.branchType === "main")
      .length,
    subBranchShelves: shelves.filter((shelf) => shelf.branchType === "sub")
      .length,
    activeShelves: shelves.filter((shelf) => shelf.status === "active").length,
  }
}

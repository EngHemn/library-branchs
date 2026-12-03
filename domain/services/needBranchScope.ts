import type { Branch } from "@/domain/entities/branch/Branch"
import type { NeedListItem, NeedSummary } from "@/domain/entities/need/Need"
import type { User } from "@/domain/entities/User"
import type { NeedBranchOption } from "@/domain/repositories/NeedRepository"
import {
  type DashboardBranchScope,
  getDashboardBranchScope,
  isBranchScopedDashboardUser,
  resolveUserBranchId,
  toDashboardBranches,
} from "@/domain/services/dashboardBranchScope"

export function getNeedDashboardBranchScope(
  user: User,
  branchDirectory: Branch[]
): DashboardBranchScope {
  return getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  )
}

export function getNeedBranchFormOptions(
  user: User,
  branchDirectory: Branch[]
): NeedBranchOption[] {
  const branchScope = getNeedDashboardBranchScope(user, branchDirectory)

  return branchScope.branches.map((branch) => ({
    id: branch.id,
    name: branch.name,
  }))
}

export function getDefaultNeedBranchId(user: User): string {
  return resolveUserBranchId(user)
}

export function getScopedNeedBranchIds(
  user: User,
  branchDirectory: Branch[]
): string[] {
  return getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  ).branchIds
}

export function filterNeedsByBranchScope(
  needs: NeedListItem[],
  user: User,
  branchDirectory: Branch[]
): NeedListItem[] {
  const scopedBranchIds = getScopedNeedBranchIds(user, branchDirectory)

  if (isBranchScopedDashboardUser(user)) {
    const userBranchId = resolveUserBranchId(user)
    return needs.filter((need) => need.branchId === userBranchId)
  }

  return needs.filter((need) => scopedBranchIds.includes(need.branchId))
}

export function buildScopedNeedSummary(needs: NeedListItem[]): NeedSummary {
  return {
    totalRequests: needs.length,
    pendingRequests: needs.filter((need) => need.status === "pending").length,
    approvedRequests: needs.filter((need) => need.status === "approved").length,
    criticalRequests: needs.filter(
      (need) =>
        need.priority === "critical" &&
        !["completed", "rejected", "draft"].includes(need.status)
    ).length,
  }
}

export function getCriticalNeedRequests(needs: NeedListItem[]): NeedListItem[] {
  return needs
    .filter(
      (need) =>
        need.priority === "critical" &&
        !["completed", "rejected", "draft"].includes(need.status)
    )
    .slice(0, 5)
}

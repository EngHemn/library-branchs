import type { Branch } from "@/domain/entities/branch/Branch"
import type { GroupListItem, GroupSummary } from "@/domain/entities/group/Group"
import type { User } from "@/domain/entities/User"
import type { GroupBranchOption } from "@/domain/repositories/GroupRepository"
import {
  getDashboardBranchScope,
  isBranchScopedDashboardUser,
  resolveUserBranchId,
  toDashboardBranches,
} from "@/domain/services/dashboardBranchScope"

export function getGroupBranchFormOptions(
  user: User,
  branchDirectory: Branch[]
): GroupBranchOption[] {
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

export function getDefaultGroupBranchId(user: User): string {
  return resolveUserBranchId(user)
}

export function getScopedGroupBranchIds(
  user: User,
  branchDirectory: Branch[]
): string[] {
  return getDashboardBranchScope(
    user,
    toDashboardBranches(branchDirectory),
    branchDirectory
  ).branchIds
}

export function filterGroupsByBranchScope(
  groups: GroupListItem[],
  user: User,
  branchDirectory: Branch[]
): GroupListItem[] {
  const scopedBranchIds = getScopedGroupBranchIds(user, branchDirectory)

  if (isBranchScopedDashboardUser(user)) {
    const userBranchId = resolveUserBranchId(user)
    return groups.filter((group) => group.branchId === userBranchId)
  }

  return groups.filter((group) => scopedBranchIds.includes(group.branchId))
}

export function buildScopedGroupSummary(groups: GroupListItem[]): GroupSummary {
  const activeGroups = groups.filter((group) => group.status === "active")

  return {
    totalGroups: groups.length,
    activeGroups: activeGroups.length,
    totalAssignedBooks: groups.reduce(
      (total, group) => total + group.totalBooks,
      0
    ),
    totalAssignedStaff: groups.reduce(
      (total, group) => total + group.assignedStaff,
      0
    ),
  }
}

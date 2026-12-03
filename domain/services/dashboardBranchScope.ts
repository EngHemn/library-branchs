import type { Branch } from "@/domain/entities/branch/Branch"
import type { DashboardBranch } from "@/domain/entities/dashboard/DashboardSummary"
import type { User } from "@/domain/entities/User"

export type DashboardBranchScope = {
  branches: DashboardBranch[]
  branchIds: string[]
  defaultBranchId: string
  allowAllBranches: boolean
  showBranchFilter: boolean
}

const DEFAULT_MAIN_BRANCH_ID = "BR-001"
const DEFAULT_SUB_BRANCH_ID = "BR-002"

export function toDashboardBranches(
  branchDirectory: Branch[]
): DashboardBranch[] {
  return branchDirectory.map((branch) => ({
    id: branch.id,
    name: branch.branchName,
  }))
}

export function isBranchScopedDashboardUser(
  user: Pick<User, "branchType" | "loginType">
): boolean {
  return user.branchType === "sub" || user.loginType === "main_no_sub"
}

export function canShowDashboardBranchFilter(
  user: Pick<User, "branchType" | "loginType">
): boolean {
  return user.branchType === "main" && user.loginType === "main"
}

export function resolveUserBranchId(
  user: Pick<User, "branchType"> & { branchId?: string }
): string {
  if (user.branchId) return user.branchId
  return user.branchType === "sub"
    ? DEFAULT_SUB_BRANCH_ID
    : DEFAULT_MAIN_BRANCH_ID
}

export function getDashboardBranchScope(
  user: User,
  allBranches: DashboardBranch[],
  branchDirectory: Branch[]
): DashboardBranchScope {
  const branchId = resolveUserBranchId(user)

  const showBranchFilter = canShowDashboardBranchFilter(user)

  if (isBranchScopedDashboardUser(user)) {
    const branch =
      allBranches.find((item) => item.id === branchId) ??
      toDashboardBranches(
        branchDirectory.filter((item) => item.id === branchId)
      )[0]

    const branches = branch ? [branch] : []

    return {
      branches,
      branchIds: branch ? [branch.id] : [],
      defaultBranchId: branchId,
      allowAllBranches: false,
      showBranchFilter: false,
    }
  }

  const mainBranch = branchDirectory.find((item) => item.id === branchId)

  if (!mainBranch || mainBranch.type !== "main") {
    return {
      branches: allBranches,
      branchIds: allBranches.map((item) => item.id),
      defaultBranchId: showBranchFilter ? "all" : branchId,
      allowAllBranches: showBranchFilter,
      showBranchFilter,
    }
  }

  const scopedIds = new Set<string>([mainBranch.id])

  for (const branch of branchDirectory) {
    if (
      branch.type === "sub" &&
      branch.parentBranch === mainBranch.branchName
    ) {
      scopedIds.add(branch.id)
    }
  }

  const branches = allBranches.filter((item) => scopedIds.has(item.id))
  const branchIds = branches.map((item) => item.id)

  return {
    branches,
    branchIds,
    defaultBranchId: showBranchFilter ? "all" : branchId,
    allowAllBranches: showBranchFilter,
    showBranchFilter,
  }
}

export function matchesDashboardBranchFilter(
  itemBranchId: string,
  selectedBranchId: string,
  scopedBranchIds: string[]
): boolean {
  if (selectedBranchId !== "all") {
    return itemBranchId === selectedBranchId
  }

  return scopedBranchIds.includes(itemBranchId)
}

export function getSubBranchNetworkBranchIds(
  userBranchId: string,
  branchDirectory: Branch[]
): string[] {
  const userBranch = branchDirectory.find((item) => item.id === userBranchId)

  if (!userBranch || userBranch.type !== "sub") {
    return [userBranchId]
  }

  const parentName = userBranch.parentBranch
  if (!parentName) {
    return [userBranchId]
  }

  const networkIds = new Set<string>([userBranchId])

  for (const branch of branchDirectory) {
    if (branch.type === "main" && branch.branchName === parentName) {
      networkIds.add(branch.id)
    }

    if (branch.type === "sub" && branch.parentBranch === parentName) {
      networkIds.add(branch.id)
    }
  }

  return Array.from(networkIds)
}

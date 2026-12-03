export function getBranchViewHref(branchId: string): string {
  return `/dashboard/branches/${branchId}`
}

export function getBranchLocationTabHref(branchId: string): string {
  return `/dashboard/branches/${branchId}?tab=location`
}

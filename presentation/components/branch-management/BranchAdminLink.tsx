"use client"

import Link from "next/link"

import { useEntityLinksViewModel } from "@/presentation/viewmodels/lookup/useEntityLinksViewModel"

type BranchAdminLinkProps = {
  branchId: string
  adminName: string
  className?: string
}

export function BranchAdminLink({
  branchId,
  adminName,
  className,
}: BranchAdminLinkProps) {
  const { getBranchAdminHref } = useEntityLinksViewModel()
  const href = getBranchAdminHref(branchId, adminName)

  if (!href) {
    return <span className={className}>{adminName}</span>
  }

  return (
    <Link
      href={href}
      className={
        className ??
        "font-medium text-primary underline-offset-4 hover:underline"
      }
    >
      {adminName}
    </Link>
  )
}

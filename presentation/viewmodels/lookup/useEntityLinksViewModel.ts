"use client"

import type { Category } from "@/domain/entities/category/Category"
import { getBranchViewHref } from "@/lib/branchLink"
import { useLookupUseCase } from "@/presentation/hooks/useLookup"

type EntityLinksViewModel = {
  getAuthorHref: (name: string) => string | null
  getTranslatorHref: (name: string | null) => string | null
  getParentBranchHref: (branchId: string) => string | null
  getBranchAdminHref: (branchId: string, adminName: string) => string | null
  getCategoryByName: (name: string) => Category | null
}

export function useEntityLinksViewModel(): EntityLinksViewModel {
  const lookupUseCase = useLookupUseCase()

  function getAuthorHref(name: string): string | null {
    const authorId = lookupUseCase.findAuthorIdByName(name)
    return authorId ? `/dashboard/authors/${authorId}` : null
  }

  function getTranslatorHref(name: string | null): string | null {
    if (!name) return null
    const translatorId = lookupUseCase.findTranslatorIdByName(name)
    return translatorId ? `/dashboard/translators/${translatorId}` : null
  }

  function getParentBranchHref(branchId: string): string | null {
    const parentId = lookupUseCase.findParentBranchId(branchId)
    return parentId ? getBranchViewHref(parentId) : null
  }

  function getBranchAdminHref(
    branchId: string,
    adminName: string
  ): string | null {
    const staffId = lookupUseCase.resolveBranchAdminStaffId(branchId, adminName)
    return staffId ? `/dashboard/staff/${staffId}` : null
  }

  function getCategoryByName(name: string): Category | null {
    return lookupUseCase.findCategoryByName(name)
  }

  return {
    getAuthorHref,
    getTranslatorHref,
    getParentBranchHref,
    getBranchAdminHref,
    getCategoryByName,
  }
}

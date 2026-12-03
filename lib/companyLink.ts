export const COMPANIES_LIST_HREF = "/dashboard/bills?tab=companies"

export function getCompanyViewHref(companyId: string): string {
  return `/dashboard/bills/companies/${companyId}`
}

export function getCompanyEditHref(companyId: string, returnTo?: string): string {
  const path = `/dashboard/bills/companies/${companyId}/edit`
  return returnTo ? `${path}?returnTo=${encodeURIComponent(returnTo)}` : path
}

export function getCreateCompanyHref(name: string, returnTo: string | null): string {
  const params = new URLSearchParams()
  if (name.trim()) params.set("name", name.trim())
  if (returnTo) params.set("returnTo", returnTo)
  const query = params.toString()
  return query ? `/dashboard/bills/companies/create?${query}` : "/dashboard/bills/companies/create"
}

export function withCompanyId(href: string, companyId: string): string {
  const [path, query = ""] = href.split("?")
  const params = new URLSearchParams(query)
  params.set("companyId", companyId)
  return `${path}?${params.toString()}`
}

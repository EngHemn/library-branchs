function parseOrderDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`)
  }

  return new Date(value)
}

export function toOrderDateInputValue(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const date = parseOrderDate(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function orderDateSortValue(value: string): number {
  const date = parseOrderDate(value)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

export function formatOrderDate(value: string, locale = "en"): string {
  const date = parseOrderDate(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatOrderTime(value: string, locale = "en"): string {
  const date = parseOrderDate(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatOrderPriceInDinar(price: number, locale = "en"): string {
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(price)
  return `${formatted} IQD`
}

export function formatBookQuantity(count: number, locale = "en"): string {
  return count.toLocaleString(locale)
}

export function normalizeCoordinate(
  value: number | null | undefined
): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function hasValidMapCoordinates(
  latitude: number | null | undefined,
  longitude: number | null | undefined
): boolean {
  return (
    normalizeCoordinate(latitude) !== null &&
    normalizeCoordinate(longitude) !== null
  )
}

export function getOrderMapHref(latitude: number, longitude: number): string {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`
}

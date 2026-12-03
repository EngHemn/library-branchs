export function toStoredDateTime(
  dateValue: string,
  existingDateTime?: string
): string {
  if (/^\d{4}-\d{2}-\d{2}T/.test(dateValue)) {
    return dateValue
  }

  if (
    existingDateTime &&
    /^\d{4}-\d{2}-\d{2}T(\d{2}:\d{2}:\d{2})/.test(existingDateTime)
  ) {
    return `${dateValue}T${existingDateTime.split("T")[1]}`
  }

  const now = new Date()
  const hours = String(now.getHours()).padStart(2, "0")
  const minutes = String(now.getMinutes()).padStart(2, "0")
  const seconds = String(now.getSeconds()).padStart(2, "0")
  return `${dateValue}T${hours}:${minutes}:${seconds}`
}

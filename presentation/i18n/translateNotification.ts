"use client"

import type { TranslateParams } from "@/domain/i18n/TranslationKey"
import type { TranslationKey } from "@/presentation/i18n/messages"

type TranslateFn = (key: TranslationKey, params?: TranslateParams) => string

const NOTIFICATION_PRIORITY_KEYS = ["low", "medium", "high", "critical"] as const

type NotificationPriorityKey = (typeof NOTIFICATION_PRIORITY_KEYS)[number]

function isNotificationPriorityKey(
  value: string
): value is NotificationPriorityKey {
  return NOTIFICATION_PRIORITY_KEYS.some((key) => key === value)
}

export function translateNotificationTitle(
  title: string,
  t: TranslateFn
): string {
  switch (title) {
    case "Overdue book reminder":
      return t("notifications.titles.overdueReminder")
    case "New member registered":
      return t("notifications.titles.newMember")
    case "Low stock alert":
      return t("notifications.titles.lowStock")
    case "New need request":
      return t("notifications.titles.newNeed")
    case "Daily sales summary":
      return t("notifications.titles.salesSummary")
    case "Permission update":
      return t("notifications.titles.permissionUpdate")
    case "Need request approved":
      return t("notifications.titles.needApproved")
    case "Need request rejected":
      return t("notifications.titles.needRejected")
    case "Book out of stock":
      return t("notifications.titles.outOfStock")
    default:
      return title
  }
}

export function translateNotificationMessage(
  message: string,
  t: TranslateFn
): string {
  {
    const match = message.match(/^Member\s+(MBR-\d+)\s+has\s+(\d+)\s+books?\s+past\s+due\s+date\.$/i)
    if (match) {
      return t("notifications.messages.overdueReminder", {
        memberId: match[1],
        count: match[2],
      })
    }
  }

  {
    const match = message.match(/^(.+?)\s+joined\s+Central\s+Library\s+&\s+Bookshop\.$/i)
    if (match) {
      return t("notifications.messages.newMember", { name: match[1] })
    }
  }

  {
    const match = message.match(/^"(.+?)"\s+has\s+(?:only\s+)?(\d+)\s+copies?\s+left\s+at\s+(.+?)\.$/i)
    if (match) {
      return t("notifications.messages.lowStock", {
        title: match[1],
        count: match[2],
        branch: match[3],
      })
    }
  }

  {
    const match = message.match(
      /^(.+?)\s+requested\s+at\s+(.+?)\s+\((Critical|High|Medium|Low|critical|high|medium|low)(?:\s+priority)?\)\.$/i
    )
    const priorityKey = match?.[3].toLowerCase() ?? ""
    if (match && isNotificationPriorityKey(priorityKey)) {
      const priorityTranslated = t(`notifications.priorities.${priorityKey}`)
      return t("notifications.messages.newNeed", {
        name: match[1],
        branch: match[2],
        priority: priorityTranslated,
      })
    }
  }

  {
    const match = message.match(/^Yesterday's\s+sales\s+totaled\s+\$(.+?)\s+across\s+all\s+branches\.$/i)
    if (match) {
      return t("notifications.messages.salesSummary", { amount: match[1] })
    }
  }

  {
    const match = message.match(/^Staff\s+role\s+permissions\s+were\s+updated\s+for\s+(.+?)\.$/i)
    if (match) {
      return t("notifications.messages.permissionUpdate", { name: match[1] })
    }
  }

  {
    const match = message.match(/^"(.+?)"\s+at\s+(.+?)\s+has\s+been\s+approved\.$/i)
    if (match) {
      return t("notifications.messages.needApproved", {
        name: match[1],
        branch: match[2],
      })
    }
  }

  {
    const match = message.match(/^"(.+?)"\s+at\s+(.+?)\s+was\s+rejected\.$/i)
    if (match) {
      return t("notifications.messages.needRejected", {
        name: match[1],
        branch: match[2],
      })
    }
  }

  {
    const match = message.match(/^"(.+?)"\s+is\s+out\s+of\s+stock\s+at\s+(.+?)\.$/i)
    if (match) {
      return t("notifications.messages.outOfStock", {
        title: match[1],
        branch: match[2],
      })
    }
  }

  return message
}

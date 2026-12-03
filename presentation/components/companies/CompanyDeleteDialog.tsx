"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompanyDeleteDialogProps = {
  company: { name: string; billCount: number } | null
  isDeleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function CompanyDeleteDialog({
  company,
  isDeleting,
  onConfirm,
  onCancel,
}: CompanyDeleteDialogProps) {
  const { t } = useTranslation()
  const hasBills = (company?.billCount ?? 0) > 0

  return (
    <Dialog
      open={company !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) onCancel()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("bills.companies.deleteDialog.title")}</DialogTitle>
          <DialogDescription>
            {hasBills
              ? t("bills.companies.deleteDialog.hasBills", {
                  name: company?.name ?? "",
                  count: company?.billCount ?? 0,
                })
              : t("bills.companies.deleteDialog.description", { name: company?.name ?? "" })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting || hasBills}>
            {t("common.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

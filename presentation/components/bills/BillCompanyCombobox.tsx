"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import type { BillCompanyOption } from "@/domain/repositories/BillManagementRepository"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type BillCompanyComboboxProps = {
  companies: BillCompanyOption[]
  value: string
  disabled?: boolean
  onChange: (companyId: string) => void
  onCreateCompany: (name: string) => void
}

function matchesCompany(company: BillCompanyOption, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return true

  return (
    company.name.toLowerCase().includes(normalizedQuery) ||
    company.phoneNumber.toLowerCase().includes(normalizedQuery)
  )
}

export function BillCompanyCombobox({
  companies,
  value,
  disabled = false,
  onChange,
  onCreateCompany,
}: BillCompanyComboboxProps) {
  const { t } = useTranslation()
  const companyMap = new Map(companies.map((company) => [company.id, company]))
  const selectedCompany = companyMap.get(value)
  const [inputValue, setInputValue] = useState(selectedCompany?.name ?? "")
  const [syncedValue, setSyncedValue] = useState(value)

  if (syncedValue !== value) {
    setSyncedValue(value)
    setInputValue(selectedCompany?.name ?? "")
  }

  const isShowingSelection =
    selectedCompany !== undefined && inputValue === selectedCompany.name
  const filteredCompanies = isShowingSelection
    ? companies
    : companies.filter((company) => matchesCompany(company, inputValue))
  const trimmedInput = inputValue.trim()
  const hasExactMatch = companies.some(
    (company) => company.name.toLowerCase() === trimmedInput.toLowerCase()
  )

  function handleValueChange(nextCompanyId: string | null): void {
    if (!nextCompanyId) return
    const company = companyMap.get(nextCompanyId)
    if (!company) return
    setInputValue(company.name)
    onChange(nextCompanyId)
  }

  function handleInputValueChange(
    nextInput: string,
    eventDetails?: { reason?: string }
  ): void {
    setInputValue(nextInput)
    if (eventDetails?.reason === "input-change" && selectedCompany && nextInput !== selectedCompany.name) {
      onChange("")
    }
  }

  return (
    <Combobox
      value={value || null}
      inputValue={inputValue}
      onValueChange={handleValueChange}
      onInputValueChange={handleInputValueChange}
      itemToStringLabel={(companyId: string) => companyMap.get(companyId)?.name ?? companyId}
      filter={null}
      disabled={disabled}
    >
      <ComboboxInput
        placeholder={t("bills.form.companyPlaceholder")}
        disabled={disabled}
        className="w-full"
      />
      <ComboboxContent className="z-200 rounded-md border border-border/60 bg-background shadow-sm">
        {filteredCompanies.length > 0 ? (
          <ComboboxList>
            {filteredCompanies.map((company) => (
              <ComboboxItem key={company.id} value={company.id}>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate">{company.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {company.phoneNumber}
                  </span>
                </div>
              </ComboboxItem>
            ))}
          </ComboboxList>
        ) : (
          <div className="px-3 py-4 text-center text-sm text-muted-foreground">
            {trimmedInput
              ? t("bills.form.companySearchEmpty", { query: trimmedInput })
              : t("bills.form.companyListEmpty")}
          </div>
        )}
        {!hasExactMatch ? (
          <div className="border-t p-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={() => onCreateCompany(trimmedInput)}
            >
              <PlusIcon />
              <span className="truncate">
                {trimmedInput
                  ? t("bills.form.addCompanyNamed", { name: trimmedInput })
                  : t("bills.form.addCompany")}
              </span>
            </Button>
          </div>
        ) : null}
      </ComboboxContent>
    </Combobox>
  )
}

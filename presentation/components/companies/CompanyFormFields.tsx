"use client"

import type { UseFormReturn } from "react-hook-form"

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CompanyFormValues } from "@/domain/schemas/companyFormSchema"
import { useTranslation } from "@/presentation/i18n/useTranslation"

type CompanyFormFieldsProps = {
  form: UseFormReturn<CompanyFormValues>
  disabled: boolean
  onSubmit: (values: CompanyFormValues) => void
  children: React.ReactNode
}

type TextFieldName = "name" | "contactPerson" | "phoneNumber" | "email" | "address"

export function CompanyFormFields({ form, disabled, onSubmit, children }: CompanyFormFieldsProps) {
  const { t } = useTranslation()

  const textFields: { name: TextFieldName; label: string; placeholder: string; type?: string }[] = [
    {
      name: "name",
      label: t("bills.companies.form.name"),
      placeholder: t("bills.companies.form.namePlaceholder"),
    },
    {
      name: "contactPerson",
      label: t("bills.companies.form.contactPerson"),
      placeholder: t("bills.companies.form.contactPersonPlaceholder"),
    },
    {
      name: "phoneNumber",
      label: t("bills.companies.form.phoneNumber"),
      placeholder: "+1 (555) 000-0000",
      type: "tel",
    },
    {
      name: "email",
      label: t("bills.companies.form.email"),
      placeholder: t("bills.companies.form.emailPlaceholder"),
      type: "email",
    },
    {
      name: "address",
      label: t("bills.companies.form.address"),
      placeholder: t("bills.companies.form.addressPlaceholder"),
    },
  ]

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          {textFields.map((textField) => (
            <FormField
              key={textField.name}
              control={form.control}
              name={textField.name}
              render={({ field }) => (
                <FormItem className={textField.name === "address" ? "sm:col-span-2" : undefined}>
                  <FormLabel>{textField.label}</FormLabel>
                  <FormControl>
                    <Input
                      type={textField.type ?? "text"}
                      placeholder={textField.placeholder}
                      disabled={disabled}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>{t("bills.companies.form.notes")}</FormLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder={t("bills.companies.form.notesPlaceholder")}
                    disabled={disabled}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {children}
      </form>
    </Form>
  )
}

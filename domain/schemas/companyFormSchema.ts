import * as z from "zod"

import { validationKeys } from "@/domain/i18n/validationKeys"

export const companyFormSchema = z.object({
  name: z.string().trim().min(1, validationKeys.companyNameRequired),
  contactPerson: z.string().trim(),
  phoneNumber: z.string().trim().min(1, validationKeys.phoneNumberRequired),
  email: z.union([z.literal(""), z.string().trim().email(validationKeys.emailInvalid)]),
  address: z.string().trim(),
  notes: z.string().trim().max(500, validationKeys.notesMaxLength),
})

export type CompanyFormValues = z.output<typeof companyFormSchema>

export const emptyCompanyFormValues: CompanyFormValues = {
  name: "",
  contactPerson: "",
  phoneNumber: "",
  email: "",
  address: "",
  notes: "",
}

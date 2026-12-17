import { z } from 'zod'

import type { TFunction } from 'i18next'

export const MESSAGE_MAX = 1000

// Factory so validation messages follow the active language — a module-level
// schema would freeze them at import time. Each field reports its first failing
// check, so "required" comes before the length and format checks.
export function createContactSchema(t: TFunction) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t('contact.validation.nameRequired'))
      .min(2, t('contact.validation.nameMin'))
      .max(100, t('contact.validation.nameMax')),
    phone: z
      .string()
      .trim()
      .min(1, t('contact.validation.phoneRequired'))
      .regex(/^[\d\s\-+().]+$/, t('contact.validation.phoneInvalid'))
      .refine(
        value => (value.match(/\d/g)?.length ?? 0) >= 7,
        t('contact.validation.phoneMin')
      ),
    email: z
      .string()
      .trim()
      .min(1, t('contact.validation.emailRequired'))
      .email(t('contact.validation.emailInvalid')),
    children: z
      .string()
      .trim()
      .min(2, t('contact.validation.childrenMin'))
      .max(200, t('contact.validation.childrenMax')),
    service: z.string().optional(),
    message: z
      .string()
      .max(MESSAGE_MAX, t('contact.validation.messageMax'))
      .optional(),
  })
}

export type ContactFormData = z.infer<ReturnType<typeof createContactSchema>>

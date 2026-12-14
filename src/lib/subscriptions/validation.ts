import { z } from 'zod'

export const subscriptionCategories = [
  'Entertainment',
  'SaaS',
  'Fitness',
  'Education',
  'Other',
] as const

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Renewal date must use YYYY-MM-DD')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
  }, 'Renewal date is invalid')

const baseSubscriptionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  category: z.enum(subscriptionCategories),
  cost: z.coerce.number().finite().positive().max(1_000_000_000),
  billing_cycle: z.enum(['monthly', 'yearly']),
  renewal_date: dateSchema,
})

const updateSubscriptionSchema = baseSubscriptionSchema.extend({
  status: z.enum(['active', 'cancelled']),
})

export type SubscriptionInput = z.infer<typeof baseSubscriptionSchema>
export type SubscriptionUpdateInput = z.infer<typeof updateSubscriptionSchema>

export function parseSubscriptionForm(formData: FormData, isUpdate: true): SubscriptionUpdateInput
export function parseSubscriptionForm(formData: FormData, isUpdate?: false): SubscriptionInput
export function parseSubscriptionForm(formData: FormData, isUpdate = false): SubscriptionInput | SubscriptionUpdateInput {
  const input = {
    name: formData.get('name'),
    category: formData.get('category'),
    cost: formData.get('cost'),
    billing_cycle: formData.get('billing_cycle'),
    renewal_date: formData.get('renewal_date'),
    ...(isUpdate ? { status: formData.get('status') } : {}),
  }

  return isUpdate
    ? updateSubscriptionSchema.parse(input)
    : baseSubscriptionSchema.parse(input)
}

export function parseSubscriptionId(id: string) {
  return z.uuid().parse(id)
}

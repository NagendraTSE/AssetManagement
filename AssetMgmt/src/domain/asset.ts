import { z } from 'zod';

export const AssetStatusSchema = z.enum(['in_use', 'in_stock', 'repair', 'retired']);
export type AssetStatus = z.infer<typeof AssetStatusSchema>;

export const AssetTypeSchema = z.enum([
  'laptop',
  'desktop',
  'monitor',
  'phone',
  'tablet',
  'network',
  'peripheral',
  'other',
]);
export type AssetType = z.infer<typeof AssetTypeSchema>;

const AssetObjectSchema = z.object({
  id: z.string().min(1),
  tag: z.string().min(1, 'Asset tag is required').max(64),
  name: z.string().min(1, 'Asset name is required').max(120),
  type: AssetTypeSchema,
  status: AssetStatusSchema,
  serial: z.string().max(120).optional().default(''),
  location: z.string().max(120).optional().default(''),
  assignedTo: z.string().max(120).optional().default(''),
  purchaseDate: z.string().optional().default(''),
  warrantyEndDate: z.string().optional().default(''),
  notes: z.string().max(2000).optional().default(''),
  createdAt: z.number().int().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
});

function refineDates(
  a: { purchaseDate?: string; warrantyEndDate?: string },
  ctx: z.RefinementCtx
) {
  if (a.purchaseDate && Number.isNaN(Date.parse(a.purchaseDate))) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid purchase date', path: ['purchaseDate'] });
  }
  if (a.warrantyEndDate && Number.isNaN(Date.parse(a.warrantyEndDate))) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid warranty end date', path: ['warrantyEndDate'] });
  }
}

export const AssetSchema = AssetObjectSchema.superRefine(refineDates);

export type Asset = z.infer<typeof AssetSchema>;

export const AssetUpsertInputSchema = AssetObjectSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  tag: z.string().trim().min(1, 'Asset tag is required').max(64),
  name: z.string().trim().min(1, 'Asset name is required').max(120),
  serial: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  assignedTo: z.string().trim().max(120).optional().default(''),
  purchaseDate: z.string().trim().optional().default(''),
  warrantyEndDate: z.string().trim().optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
}).superRefine(refineDates);

export type AssetUpsertInput = z.infer<typeof AssetUpsertInputSchema>;

export function newId(): string {
  // 16 bytes of randomness, url-safe, good enough for local IDs.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

export function normalizeTag(tag: string): string {
  return tag.trim().toUpperCase();
}

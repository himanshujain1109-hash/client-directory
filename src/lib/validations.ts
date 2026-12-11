import { z } from 'zod';
import { CLIENT_CATEGORIES, CLIENT_STATUSES } from '../types/client.ts';

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .nullable()
    .optional()
    .transform((val) => {
      if (typeof val !== 'string') return null;
      const trimmed = val.trim();
      return trimmed.length > 0 ? trimmed : null;
    })
    .refine((val) => val === null || val.length <= max, {
      message: `Must be ${max} characters or fewer`,
    });

const phoneRegex = /^[+]?[0-9\s().-]{7,25}$/;

export function normalizeWebsiteUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidWebsiteOrEmpty(raw: string | null | undefined): boolean {
  if (!raw || raw.trim().length === 0) return true;
  const trimmed = raw.trim();
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export const clientPayloadSchema = z.object({
  first_name: z
    .string({ error: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty')
    .max(100, 'First name must be 100 characters or fewer'),
  last_name: z
    .string({ error: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty')
    .max(100, 'Last name must be 100 characters or fewer'),
  email: z
    .string({ error: 'Email address is required' })
    .trim()
    .min(1, 'Email address is required')
    .max(255, 'Email must be 255 characters or fewer')
    .email('Please enter a valid email address')
    .transform((v) => v.toLowerCase()),
  phone: z
    .string({ error: 'Phone number is required' })
    .trim()
    .min(1, 'Phone number is required')
    .max(40, 'Phone number must be 40 characters or fewer')
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '').length;
        return phoneRegex.test(val) && digits >= 7 && digits <= 15;
      },
      {
        message: 'Please enter a valid phone number (7–15 digits)',
      },
    ),
  company_name: z
    .string({ error: 'Company name is required' })
    .trim()
    .min(1, 'Company name cannot be empty')
    .max(150, 'Company name must be 150 characters or fewer'),
  job_title: optionalTrimmedString(120),
  industry: optionalTrimmedString(120),
  website: z
    .string()
    .nullable()
    .optional()
    .refine((val) => isValidWebsiteOrEmpty(val), {
      message: 'Please enter a valid website URL (e.g., https://company.com)',
    })
    .transform((val) => {
      if (!val || val.trim().length === 0) return null;
      const trimmed = val.trim();
      return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    }),
  address: optionalTrimmedString(500),
  city: optionalTrimmedString(100),
  state: optionalTrimmedString(100),
  country: optionalTrimmedString(100),
  postal_code: optionalTrimmedString(30),
  category: z.enum(CLIENT_CATEGORIES, {
    error: 'Please select a valid client category',
  }),
  status: z.enum(CLIENT_STATUSES, {
    error: 'Please select a valid client status',
  }),
  notes: optionalTrimmedString(2000),
});

export type ValidatedClientPayload = z.infer<typeof clientPayloadSchema>;

export function extractFieldErrors(
  issues: z.ZodIssue[],
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

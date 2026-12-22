import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createContactSubmission, getContactSubmissions } from '@/services/enquiryService';
import { requireAdminApi } from '@/lib/auth/admin';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import { PHONE_REGEX, normalizeLocalizedDigits } from '@/components/forms/formUtils';

const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().max(254).email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .refine((val) => !val || PHONE_REGEX.test(val), 'Please provide a valid phone number')
    .optional()
    .or(z.literal('')),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(2000),
  website: z.string().max(200).optional(), // Honeypot field
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`contact_post:${ip}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please wait a few minutes before retrying.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const json = await req.json();
    const normalizedPayload =
      json && typeof json === 'object'
        ? {
            ...json,
            phone:
              typeof json.phone === 'string'
                ? normalizeLocalizedDigits(json.phone)
                : json.phone,
          }
        : json;

    const validated = contactSchema.parse(normalizedPayload);

    // Silent honeypot drop for bots
    if (validated.website && validated.website.trim().length > 0) {
      return NextResponse.json({
        success: true,
        id: 'received',
        message: 'Thank you. Your message has been received.',
      });
    }

    const record = await createContactSubmission({
      full_name: validated.full_name,
      email: validated.email,
      phone: validated.phone || undefined,
      subject: validated.subject || undefined,
      message: validated.message,
    });

    return NextResponse.json({
      success: true,
      id: record.id,
      message: 'Thank you. Your message has been received.',
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }
    console.error('Contact submission error:', err);
    return NextResponse.json({ error: 'Submission failed. Please try again.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get('status') || undefined;
    const search = url.searchParams.get('search') || undefined;

    const submissions = await getContactSubmissions({ status, search });
    return NextResponse.json({ submissions });
  } catch (err: any) {
    console.error('Fetch contact submissions error:', err);
    return NextResponse.json({ error: 'Failed to load enquiries' }, { status: 500 });
  }
}

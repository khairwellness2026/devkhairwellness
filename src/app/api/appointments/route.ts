import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAppointment, getAppointments } from '@/services/appointmentService';
import { requireAdminApi } from '@/lib/auth/admin';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import {
  PHONE_REGEX,
  getKolkataTodayIso,
  normalizeLocalizedDigits,
} from '@/components/forms/formUtils';

const appointmentSchema = z.object({
  patient_name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Please provide a valid phone number'),
  email: z.string().trim().max(254).email('Invalid email address').optional().or(z.literal('')),
  department_id: z.string().uuid().optional().or(z.literal('')),
  preferred_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date (YYYY-MM-DD)')
    .refine((val) => val >= getKolkataTodayIso(), 'Preferred date cannot be in the past'),
  preferred_time: z.string().max(80).optional(),
  message: z.string().trim().max(1000).optional(),
  website: z.string().max(200).optional(), // Honeypot field
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`appointment_post:${ip}`, 6, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes or call us directly.' },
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

    const validated = appointmentSchema.parse(normalizedPayload);

    // Silent honeypot drop for bots
    if (validated.website && validated.website.trim().length > 0) {
      return NextResponse.json({
        success: true,
        reference_no: 'KHR-RECEIVED',
        message: 'Consultation request received successfully.',
      });
    }

    const record = await createAppointment({
      patient_name: validated.patient_name,
      phone: validated.phone,
      email: validated.email || undefined,
      department_id: validated.department_id || undefined,
      preferred_date: validated.preferred_date,
      preferred_time: validated.preferred_time || undefined,
      message: validated.message || undefined,
      ip_address: ip,
    });

    return NextResponse.json({
      success: true,
      reference_no: record.reference_no,
      message: 'Consultation request received successfully.',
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
    console.error('Appointment submission error:', err);
    return NextResponse.json({ error: 'Submission failed. Please try again.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get('status') || undefined;
    const department_id = url.searchParams.get('department_id') || undefined;
    const search = url.searchParams.get('search') || undefined;
    const date = url.searchParams.get('date') || undefined;

    const appointments = await getAppointments({ status, department_id, search, date });
    return NextResponse.json({ appointments });
  } catch (err: any) {
    console.error('Fetch appointments error:', err);
    return NextResponse.json({ error: 'Failed to load appointments' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const PHONE_REGEX = /^\+?[0-9\s\-().]{7,25}$/;

function isValidPhone(val: string): boolean {
  if (!PHONE_REGEX.test(val)) return false;
  const digitCount = val.replace(/\D/g, '').length;
  return digitCount >= 7 && digitCount <= 15;
}

function isValidHttpsUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidAssetUrl(val: string): boolean {
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  return isValidHttpsUrl(val);
}

const settingsSchema = z.object({
  id: z.string().uuid().optional(),
  site_name: z.string().trim().min(2, 'Site title must be at least 2 characters').max(120),
  tagline: z.string().trim().max(200).nullable().optional().default(''),
  sub_tagline: z.string().trim().max(300).nullable().optional().default(''),
  phone_primary: z
    .string()
    .trim()
    .refine(isValidPhone, 'Primary phone must be a valid phone number (7–15 digits)'),
  phone_secondary: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine((v) => !v || isValidPhone(v), 'Secondary phone must be a valid phone number'),
  whatsapp_number: z
    .string()
    .trim()
    .refine(isValidPhone, 'WhatsApp number must be a valid phone number (7–15 digits)'),
  email: z.string().trim().email('Please provide a valid email address').max(150),
  address_line: z.string().trim().min(3, 'Address must be at least 3 characters').max(300),
  location_details: z.string().trim().max(500).nullable().optional(),
  google_maps_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine((v) => !v || isValidHttpsUrl(v), 'Google Maps URL must be a valid https:// link'),
  footer_text: z.string().trim().max(250).nullable().optional(),
  logo_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (v) => !v || isValidAssetUrl(v),
      'Logo URL must be an https:// URL or root-relative path starting with /'
    ),
  emblem_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (v) => !v || isValidAssetUrl(v),
      'Emblem URL must be an https:// URL or root-relative path starting with /'
    ),
  favicon_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (v) => !v || isValidAssetUrl(v),
      'Favicon URL must be an https:// URL or root-relative path starting with /'
    ),
});

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
    const parsed = settingsSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('site_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    const targetId = parsed.id || existing?.id || '00000000-0000-0000-0000-000000000001';

    const upsertRecord: Record<string, unknown> = {
      id: targetId,
      site_name: parsed.site_name,
      tagline: parsed.tagline ?? '',
      sub_tagline: parsed.sub_tagline ?? '',
      phone_primary: parsed.phone_primary,
      whatsapp_number: parsed.whatsapp_number,
      email: parsed.email,
      address_line: parsed.address_line,
      updated_at: new Date().toISOString(),
    };

    if (parsed.phone_secondary !== undefined) {
      upsertRecord.phone_secondary = parsed.phone_secondary || null;
    }
    if (parsed.location_details !== undefined) {
      upsertRecord.location_details = parsed.location_details || null;
    }
    if (parsed.google_maps_url !== undefined) {
      upsertRecord.google_maps_url = parsed.google_maps_url || null;
    }
    if (parsed.footer_text !== undefined) {
      upsertRecord.footer_text = parsed.footer_text || null;
    }
    if (parsed.logo_url !== undefined) {
      upsertRecord.logo_url = parsed.logo_url || null;
    }
    if (parsed.emblem_url !== undefined) {
      upsertRecord.emblem_url = parsed.emblem_url || null;
    }
    if (parsed.favicon_url !== undefined) {
      upsertRecord.favicon_url = parsed.favicon_url || null;
    }

    const { data, error } = await supabase
      .from('site_settings')
      .upsert(upsertRecord, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      console.error('Update site settings DB error:', error);
      return NextResponse.json({ error: 'Failed to save site settings' }, { status: 500 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_SITE_SETTINGS',
      entityType: 'site_settings',
      entityId: targetId,
    });

    for (const loc of ['en', 'hi', 'ar']) {
      revalidatePath(`/${loc}`, 'layout');
    }

    return NextResponse.json({ success: true, settings: data });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Update site settings error:', err);
    return NextResponse.json({ error: 'Failed to save site settings' }, { status: 500 });
  }
}

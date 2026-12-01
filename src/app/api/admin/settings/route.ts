import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const settingsSchema = z.object({
  id: z.string().uuid().optional(),
  site_name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200).optional().default(''),
  sub_tagline: z.string().trim().max(300).optional().default(''),
  phone_primary: z.string().trim().min(7).max(30),
  phone_secondary: z.string().trim().max(30).optional().default(''),
  whatsapp_number: z.string().trim().min(7).max(30),
  email: z.string().trim().email(),
  address_line: z.string().trim().min(3).max(300),
  location_details: z.string().trim().max(500).optional().default(''),
  google_maps_url: z.string().trim().max(500).optional().default(''),
  footer_text: z.string().trim().max(250).optional().default(''),
  logo_url: z.string().trim().max(500).optional().default(''),
  emblem_url: z.string().trim().max(500).optional().default(''),
});

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const parsed = settingsSchema.parse(await req.json());
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const { data: existing } = await supabase
      .from('site_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    const targetId = parsed.id || existing?.id || '00000000-0000-0000-0000-000000000001';

    const { data, error } = await supabase
      .from('site_settings')
      .upsert(
        {
          id: targetId,
          site_name: parsed.site_name,
          tagline: parsed.tagline,
          sub_tagline: parsed.sub_tagline,
          phone_primary: parsed.phone_primary,
          phone_secondary: parsed.phone_secondary || null,
          whatsapp_number: parsed.whatsapp_number,
          email: parsed.email,
          address_line: parsed.address_line,
          location_details: parsed.location_details || null,
          google_maps_url: parsed.google_maps_url || null,
          footer_text: parsed.footer_text || undefined,
          logo_url: parsed.logo_url || undefined,
          emblem_url: parsed.emblem_url || undefined,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);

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
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Update site settings error:', err);
    return NextResponse.json({ error: err.message || 'Failed to save settings' }, { status: 500 });
  }
}

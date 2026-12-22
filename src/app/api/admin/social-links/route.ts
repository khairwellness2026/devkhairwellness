import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const SOCIAL_PLATFORMS = [
  'instagram',
  'facebook',
  'youtube',
  'linkedin',
  'x',
  'whatsapp',
  'tiktok',
] as const;

type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

const PLATFORM_ICON_MAP: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'Youtube',
  linkedin: 'Linkedin',
  x: 'X',
  whatsapp: 'WhatsApp',
  tiktok: 'TikTok',
};

function isValidHttpsUrl(val: string): boolean {
  if (!val.startsWith('https://')) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const httpsUrlSchema = z
  .string()
  .trim()
  .min(10, 'URL must be a complete https:// link')
  .max(500, 'URL is too long')
  .refine(isValidHttpsUrl, 'Social link URL must start with https:// and be valid');

const createSocialSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS, {
    message: 'Platform must be one of instagram, facebook, youtube, linkedin, x, whatsapp, tiktok',
  }),
  url: httpsUrlSchema,
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

const patchSingleSchema = z.object({
  id: z.string().uuid('Invalid social link ID'),
  platform: z.enum(SOCIAL_PLATFORMS).optional(),
  url: httpsUrlSchema.optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
  is_active: z.boolean().optional(),
});

const patchReorderSchema = z.object({
  orders: z
    .array(
      z.object({
        id: z.string().uuid('Invalid social link ID'),
        sort_order: z.coerce.number().int().min(0).max(999),
      })
    )
    .min(1),
});

const deleteSchema = z.object({
  id: z.string().uuid('Invalid social link ID'),
});

function revalidateLayouts() {
  for (const loc of ['en', 'hi', 'ar']) {
    revalidatePath(`/${loc}`, 'layout');
  }
}

export async function GET() {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('social_links')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Fetch social links DB error:', error);
      return NextResponse.json({ error: 'Failed to load social links' }, { status: 500 });
    }

    return NextResponse.json({ links: data || [] });
  } catch (err) {
    console.error('Fetch social links error:', err);
    return NextResponse.json({ error: 'Failed to load social links' }, { status: 500 });
  }
}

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
    const parsed = createSocialSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('social_links')
      .insert({
        platform: parsed.platform,
        url: parsed.url,
        icon: PLATFORM_ICON_MAP[parsed.platform],
        sort_order: parsed.sort_order,
        is_active: parsed.is_active,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: `A link for "${parsed.platform}" already exists. Edit the existing row instead.` },
          { status: 409 }
        );
      }
      console.error('Create social link DB error:', error);
      return NextResponse.json({ error: 'Failed to create social link' }, { status: 500 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'CREATE_SOCIAL_LINK',
      entityType: 'social_link',
      entityId: data.id,
      metadata: { platform: parsed.platform, is_active: parsed.is_active },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, link: data }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Create social link error:', err);
    return NextResponse.json({ error: 'Failed to create social link' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    if (rawBody && typeof rawBody === 'object' && 'orders' in rawBody) {
      const { orders } = patchReorderSchema.parse(rawBody);
      const now = new Date().toISOString();
      for (const item of orders) {
        const { error } = await supabase
          .from('social_links')
          .update({ sort_order: item.sort_order, updated_at: now })
          .eq('id', item.id);
        if (error) {
          console.error('Reorder social links DB error:', error);
          return NextResponse.json({ error: 'Failed to reorder social links' }, { status: 500 });
        }
      }

      const { data: refreshed } = await supabase
        .from('social_links')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      await logAdminActivity({
        userId: session.id,
        userEmail: session.email,
        action: 'REORDER_SOCIAL_LINKS',
        entityType: 'social_link',
        metadata: { count: orders.length },
      });

      revalidateLayouts();
      return NextResponse.json({ success: true, links: refreshed || [] });
    }

    const parsed = patchSingleSchema.parse(rawBody);
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (parsed.platform !== undefined) {
      updatePayload.platform = parsed.platform;
      updatePayload.icon = PLATFORM_ICON_MAP[parsed.platform];
    }
    if (parsed.url !== undefined) updatePayload.url = parsed.url;
    if (parsed.sort_order !== undefined) updatePayload.sort_order = parsed.sort_order;
    if (parsed.is_active !== undefined) updatePayload.is_active = parsed.is_active;

    const { data, error } = await supabase
      .from('social_links')
      .update(updatePayload)
      .eq('id', parsed.id)
      .select()
      .maybeSingle();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'Another social link already uses this platform.' },
          { status: 409 }
        );
      }
      console.error('Update social link DB error:', error);
      return NextResponse.json({ error: 'Failed to update social link' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Social link not found' }, { status: 404 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_SOCIAL_LINK',
      entityType: 'social_link',
      entityId: data.id,
      metadata: { platform: data.platform, is_active: data.is_active },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, link: data });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Update social link error:', err);
    return NextResponse.json({ error: 'Failed to update social link' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  let idCandidate: unknown = req.nextUrl.searchParams.get('id');
  if (!idCandidate) {
    try {
      const body = await req.json();
      idCandidate = body?.id;
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }
  }

  try {
    const { id } = deleteSchema.parse({ id: idCandidate });
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('social_links')
      .delete()
      .eq('id', id)
      .select('id, platform')
      .maybeSingle();

    if (error) {
      console.error('Delete social link DB error:', error);
      return NextResponse.json({ error: 'Failed to delete social link' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Social link not found' }, { status: 404 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_SOCIAL_LINK',
      entityType: 'social_link',
      entityId: data.id,
      metadata: { platform: data.platform },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, id: data.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid social link ID' },
        { status: 400 }
      );
    }
    console.error('Delete social link error:', err);
    return NextResponse.json({ error: 'Failed to delete social link' }, { status: 500 });
  }
}

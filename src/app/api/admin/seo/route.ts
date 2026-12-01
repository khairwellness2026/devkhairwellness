import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const seoSchema = z.object({
  route_path: z.string().trim().min(1).max(150),
  locale: z.enum(['en', 'hi', 'ar']),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(400),
  og_title: z.string().trim().max(200).optional().default(''),
  og_description: z.string().trim().max(400).optional().default(''),
  og_image: z.string().trim().max(500).optional().default(''),
  canonical_url: z.string().trim().max(500).optional().default(''),
  robots: z.string().trim().max(100).optional().default('index, follow'),
});

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const parsed = seoSchema.parse(await req.json());
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('seo_metadata')
      .upsert(
        {
          route_path: parsed.route_path,
          locale: parsed.locale,
          title: parsed.title,
          description: parsed.description,
          og_title: parsed.og_title || parsed.title,
          og_description: parsed.og_description || parsed.description,
          og_image: parsed.og_image || null,
          canonical_url: parsed.canonical_url || null,
          robots: parsed.robots || 'index, follow',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'route_path,locale' }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_SEO_METADATA',
      entityType: 'seo_metadata',
      entityId: `${parsed.route_path}:${parsed.locale}`,
    });

    revalidatePath(`/${parsed.locale}${parsed.route_path === '/' ? '' : parsed.route_path}`);

    return NextResponse.json({ success: true, record: data });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid SEO metadata' },
        { status: 400 }
      );
    }
    console.error('SEO update error:', err);
    return NextResponse.json({ error: err.message || 'Failed to save SEO metadata' }, { status: 500 });
  }
}

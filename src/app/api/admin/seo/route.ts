import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

function isValidHttpsUrl(val: string): boolean {
  if (!val.startsWith('https://')) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidOgImage(val: string): boolean {
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  return isValidHttpsUrl(val);
}

const routePathSchema = z
  .string()
  .trim()
  .min(1, 'Route path is required')
  .max(150, 'Route path is too long')
  .refine(
    (p) => p.startsWith('/') && !p.startsWith('//') && !/\s/.test(p),
    'Route path must start with / and contain no spaces'
  );

const seoSchema = z.object({
  route_path: routePathSchema,
  locale: z.enum(['en', 'hi', 'ar']),
  title: z.string().trim().min(2, 'Meta title must be at least 2 characters').max(200),
  description: z.string().trim().min(5, 'Meta description must be at least 5 characters').max(400),
  og_title: z.string().trim().max(200).optional().default(''),
  og_description: z.string().trim().max(400).optional().default(''),
  og_image: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => v === '' || isValidOgImage(v),
      'OG Image must be an https:// URL or a root-relative path starting with /'
    ),
  canonical_url: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(
      (v) => v === '' || isValidHttpsUrl(v),
      'Canonical URL must start with https:// or be left empty'
    ),
  robots: z
    .string()
    .trim()
    .max(100, 'Robots directive must be at most 100 characters')
    .optional()
    .default('index, follow'),
});

const deleteSeoSchema = z.union([
  z.object({
    id: z.string().uuid('Invalid SEO record ID'),
  }),
  z.object({
    route_path: routePathSchema,
    locale: z.enum(['en', 'hi', 'ar']),
  }),
]);

function revalidateRouteAcrossLocales(routePath: string) {
  const suffix = routePath === '/' ? '' : routePath;
  for (const loc of ['en', 'hi', 'ar']) {
    revalidatePath(`/${loc}${suffix}`);
  }
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
    const parsed = seoSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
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

    if (error) {
      console.error('SEO upsert DB error:', error);
      return NextResponse.json({ error: 'Failed to save SEO metadata' }, { status: 500 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_SEO_METADATA',
      entityType: 'seo_metadata',
      entityId: `${parsed.route_path}:${parsed.locale}`,
    });

    revalidateRouteAcrossLocales(parsed.route_path);

    return NextResponse.json({ success: true, record: data });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid SEO metadata', details: err.issues },
        { status: 400 }
      );
    }
    console.error('SEO update error:', err);
    return NextResponse.json({ error: 'Failed to save SEO metadata' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  const idParam = req.nextUrl.searchParams.get('id');
  const routeParam = req.nextUrl.searchParams.get('route_path');
  const localeParam = req.nextUrl.searchParams.get('locale');

  let input: unknown;
  if (idParam) {
    input = { id: idParam };
  } else if (routeParam && localeParam) {
    input = { route_path: routeParam, locale: localeParam };
  } else {
    try {
      input = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }
  }

  try {
    const parsed = deleteSeoSchema.parse(input);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    let query = supabase.from('seo_metadata').delete();
    if ('id' in parsed) {
      query = query.eq('id', parsed.id);
    } else {
      query = query.eq('route_path', parsed.route_path).eq('locale', parsed.locale);
    }

    const { data, error } = await query.select('id, route_path, locale').maybeSingle();

    if (error) {
      console.error('SEO delete DB error:', error);
      return NextResponse.json({ error: 'Failed to delete SEO metadata' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: 'SEO metadata record not found' }, { status: 404 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_SEO_METADATA',
      entityType: 'seo_metadata',
      entityId: `${data.route_path}:${data.locale}`,
    });

    revalidateRouteAcrossLocales(data.route_path);

    return NextResponse.json({ success: true, id: data.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid delete request' },
        { status: 400 }
      );
    }
    console.error('SEO delete error:', err);
    return NextResponse.json({ error: 'Failed to delete SEO metadata' }, { status: 500 });
  }
}

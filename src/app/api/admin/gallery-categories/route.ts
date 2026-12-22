import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';
import { GalleryCategory, Locale } from '@/types';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCALES: Locale[] = ['en', 'hi', 'ar'];

const namesSchema = z.object({
  en: z.string().trim().min(1, 'English category name is required').max(150),
  hi: z.string().trim().max(150).optional().default(''),
  ar: z.string().trim().max(150).optional().default(''),
});

const createCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, 'Category slug is required')
    .max(120)
    .regex(SLUG_REGEX, 'Slug must use lowercase letters, numbers, and single hyphens'),
  sort_order: z.union([z.number().int().min(0).max(10000), z.null()]).optional(),
  names: namesSchema,
});

const updateCategorySchema = z.object({
  id: z.string().uuid('Invalid category ID'),
  slug: z
    .string()
    .trim()
    .min(1, 'Category slug is required')
    .max(120)
    .regex(SLUG_REGEX, 'Slug must use lowercase letters, numbers, and single hyphens'),
  sort_order: z.number().int().min(0).max(10000),
  names: namesSchema,
});

const deleteCategorySchema = z.object({
  id: z.string().uuid('Invalid category ID'),
});

function revalidatePublicSite() {
  for (const loc of LOCALES) {
    revalidatePath(`/${loc}`, 'layout');
  }
  revalidatePath('/sitemap.xml');
}

export async function GET() {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('gallery_categories')
      .select(`
        id,
        slug,
        sort_order,
        gallery_category_translations ( locale, name )
      `)
      .order('sort_order', { ascending: true });

    if (error) throw error;

    const byLocale: Record<Locale, GalleryCategory[]> = { en: [], hi: [], ar: [] };
    const categories = (data || []).map((cat: any) => {
      const getLocName = (loc: Locale) =>
        cat.gallery_category_translations?.find((t: any) => t.locale === loc)?.name || '';
      const names = {
        en: getLocName('en') || cat.slug,
        hi: getLocName('hi'),
        ar: getLocName('ar'),
      };

      for (const loc of LOCALES) {
        byLocale[loc].push({
          id: cat.id,
          slug: cat.slug,
          sort_order: cat.sort_order,
          name: names[loc],
        });
      }

      return {
        id: cat.id as string,
        slug: cat.slug as string,
        sort_order: cat.sort_order as number,
        names,
      };
    });

    return NextResponse.json({ categories, byLocale });
  } catch (err) {
    console.error('Fetch gallery categories error:', err);
    return NextResponse.json({ error: 'Failed to load gallery categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const data = createCategorySchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    let sortOrder: number;
    if (typeof data.sort_order === 'number') {
      sortOrder = data.sort_order;
    } else {
      const { data: maxRow } = await supabase
        .from('gallery_categories')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1)
        .maybeSingle();
      sortOrder = (typeof maxRow?.sort_order === 'number' ? maxRow.sort_order : 0) + 1;
    }

    const now = new Date().toISOString();
    const { data: created, error: cErr } = await supabase
      .from('gallery_categories')
      .insert({
        slug: data.slug,
        sort_order: sortOrder,
      })
      .select('id, slug, sort_order')
      .single();
    if (cErr) throw cErr;

    const translationsToInsert = LOCALES.filter((loc) => data.names[loc].trim().length > 0).map(
      (loc) => ({
        category_id: created.id,
        locale: loc,
        name: data.names[loc].trim(),
        updated_at: now,
      })
    );

    if (translationsToInsert.length > 0) {
      const { error: tErr } = await supabase
        .from('gallery_category_translations')
        .upsert(translationsToInsert, { onConflict: 'category_id,locale' });
      if (tErr) throw tErr;
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'CREATE_GALLERY_CATEGORY',
      entityType: 'gallery_category',
      entityId: created.id,
      metadata: { slug: created.slug, sort_order: created.sort_order },
    });

    revalidatePublicSite();
    return NextResponse.json(
      {
        success: true,
        category: {
          id: created.id,
          slug: created.slug,
          sort_order: created.sort_order,
          names: data.names,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    if (err?.code === '23505') {
      return NextResponse.json(
        { error: 'A gallery category with this slug already exists.' },
        { status: 409 }
      );
    }
    console.error('Create gallery category error:', err);
    return NextResponse.json({ error: 'Failed to create gallery category' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const data = updateCategorySchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const now = new Date().toISOString();
    const { data: updated, error: uErr } = await supabase
      .from('gallery_categories')
      .update({
        slug: data.slug,
        sort_order: data.sort_order,
        updated_at: now,
      })
      .eq('id', data.id)
      .select('id, slug, sort_order')
      .maybeSingle();

    if (uErr) throw uErr;
    if (!updated) {
      return NextResponse.json({ error: 'Gallery category not found' }, { status: 404 });
    }

    for (const loc of LOCALES) {
      const val = data.names[loc].trim();
      if (val.length > 0) {
        const { error: tErr } = await supabase.from('gallery_category_translations').upsert(
          {
            category_id: data.id,
            locale: loc,
            name: val,
            updated_at: now,
          },
          { onConflict: 'category_id,locale' }
        );
        if (tErr) throw tErr;
      } else if (loc !== 'en') {
        const { error: dErr } = await supabase
          .from('gallery_category_translations')
          .delete()
          .eq('category_id', data.id)
          .eq('locale', loc);
        if (dErr) throw dErr;
      }
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_GALLERY_CATEGORY',
      entityType: 'gallery_category',
      entityId: updated.id,
      metadata: { slug: updated.slug, sort_order: updated.sort_order },
    });

    revalidatePublicSite();
    return NextResponse.json({
      success: true,
      category: {
        id: updated.id,
        slug: updated.slug,
        sort_order: updated.sort_order,
        names: data.names,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    if (err?.code === '23505') {
      return NextResponse.json(
        { error: 'A gallery category with this slug already exists.' },
        { status: 409 }
      );
    }
    console.error('Update gallery category error:', err);
    return NextResponse.json({ error: 'Failed to update gallery category' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    const url = new URL(req.url);
    const queryId = url.searchParams.get('id');
    if (queryId) {
      rawBody = { id: queryId };
    } else {
      rawBody = await req.json();
    }
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { id } = deleteCategorySchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    // FK ON DELETE SET NULL automatically clears category_id on associated gallery_images
    const { error } = await supabase.from('gallery_categories').delete().eq('id', id);
    if (error) throw error;

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_GALLERY_CATEGORY',
      entityType: 'gallery_category',
      entityId: id,
    });

    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid category ID' },
        { status: 400 }
      );
    }
    console.error('Delete gallery category error:', err);
    return NextResponse.json({ error: 'Failed to delete gallery category' }, { status: 500 });
  }
}

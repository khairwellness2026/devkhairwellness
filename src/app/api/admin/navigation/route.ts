import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const navPathSchema = z
  .string()
  .trim()
  .min(1, 'Path is required')
  .max(200, 'Path is too long')
  .refine(
    (p) => p.startsWith('/') && !p.startsWith('//') && !/\s/.test(p),
    'Path must be an internal route starting with / (e.g. /about)'
  );

const labelsSchema = z.object({
  en: z.string().trim().min(1, 'English label is required').max(80),
  hi: z.string().trim().max(80).optional().default(''),
  ar: z.string().trim().max(80).optional().default(''),
});

const createNavSchema = z.object({
  path: navPathSchema,
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_published: z.boolean().optional().default(true),
  labels: labelsSchema,
});

const patchSingleNavSchema = z.object({
  id: z.string().uuid('Invalid navigation item ID'),
  path: navPathSchema.optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
  is_published: z.boolean().optional(),
  labels: labelsSchema.optional(),
});

const patchReorderNavSchema = z.object({
  orders: z
    .array(
      z.object({
        id: z.string().uuid('Invalid navigation item ID'),
        sort_order: z.coerce.number().int().min(0).max(999),
      })
    )
    .min(1),
});

const deleteNavSchema = z.object({
  id: z.string().uuid('Invalid navigation item ID'),
});

interface MappedNavItem {
  id: string;
  path: string;
  sort_order: number;
  is_published: boolean;
  labels: {
    en: string;
    hi: string;
    ar: string;
  };
}

function mapNavRow(row: any): MappedNavItem {
  const translations = Array.isArray(row.navigation_translations)
    ? row.navigation_translations
    : [];
  const findLabel = (loc: string) =>
    translations.find((t: any) => t.locale === loc)?.label || '';
  return {
    id: row.id,
    path: row.path,
    sort_order: row.sort_order,
    is_published: row.is_published !== false,
    labels: {
      en: findLabel('en'),
      hi: findLabel('hi'),
      ar: findLabel('ar'),
    },
  };
}

async function fetchAllNavItems(supabase: NonNullable<ReturnType<typeof getServiceRoleClient>>) {
  const { data, error } = await supabase
    .from('navigation_items')
    .select(
      `
      id,
      path,
      sort_order,
      is_published,
      navigation_translations ( locale, label )
    `
    )
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []).map(mapNavRow);
}

async function syncNavTranslations(
  supabase: NonNullable<ReturnType<typeof getServiceRoleClient>>,
  navigationId: string,
  labels: { en: string; hi?: string; ar?: string }
) {
  const now = new Date().toISOString();
  const toUpsert: Array<{
    navigation_id: string;
    locale: string;
    label: string;
    updated_at: string;
  }> = [
    {
      navigation_id: navigationId,
      locale: 'en',
      label: labels.en.trim(),
      updated_at: now,
    },
  ];

  const toDeleteLocales: string[] = [];
  for (const loc of ['hi', 'ar'] as const) {
    const val = (labels[loc] || '').trim();
    if (val) {
      toUpsert.push({
        navigation_id: navigationId,
        locale: loc,
        label: val,
        updated_at: now,
      });
    } else {
      toDeleteLocales.push(loc);
    }
  }

  const { error: upsertErr } = await supabase
    .from('navigation_translations')
    .upsert(toUpsert, { onConflict: 'navigation_id,locale' });
  if (upsertErr) throw upsertErr;

  if (toDeleteLocales.length > 0) {
    const { error: delErr } = await supabase
      .from('navigation_translations')
      .delete()
      .eq('navigation_id', navigationId)
      .in('locale', toDeleteLocales);
    if (delErr) throw delErr;
  }
}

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

    const items = await fetchAllNavItems(supabase);
    return NextResponse.json({ items });
  } catch (err) {
    console.error('Fetch navigation items error:', err);
    return NextResponse.json({ error: 'Failed to load navigation items' }, { status: 500 });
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
    const parsed = createNavSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data: created, error } = await supabase
      .from('navigation_items')
      .insert({
        path: parsed.path,
        sort_order: parsed.sort_order,
        is_published: parsed.is_published,
        updated_at: new Date().toISOString(),
      })
      .select('id, path, sort_order, is_published')
      .single();

    if (error || !created) {
      console.error('Create navigation item DB error:', error);
      return NextResponse.json({ error: 'Failed to create navigation item' }, { status: 500 });
    }

    await syncNavTranslations(supabase, created.id, parsed.labels);

    const item: MappedNavItem = {
      id: created.id,
      path: created.path,
      sort_order: created.sort_order,
      is_published: created.is_published,
      labels: {
        en: parsed.labels.en,
        hi: parsed.labels.hi || '',
        ar: parsed.labels.ar || '',
      },
    };

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'CREATE_NAVIGATION_ITEM',
      entityType: 'navigation_item',
      entityId: created.id,
      metadata: { path: parsed.path, is_published: parsed.is_published },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Create navigation item error:', err);
    return NextResponse.json({ error: 'Failed to create navigation item' }, { status: 500 });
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
      const { orders } = patchReorderNavSchema.parse(rawBody);
      const now = new Date().toISOString();
      for (const entry of orders) {
        const { error } = await supabase
          .from('navigation_items')
          .update({ sort_order: entry.sort_order, updated_at: now })
          .eq('id', entry.id);
        if (error) {
          console.error('Reorder navigation DB error:', error);
          return NextResponse.json({ error: 'Failed to reorder navigation items' }, { status: 500 });
        }
      }

      const items = await fetchAllNavItems(supabase);

      await logAdminActivity({
        userId: session.id,
        userEmail: session.email,
        action: 'REORDER_NAVIGATION_ITEMS',
        entityType: 'navigation_item',
        metadata: { count: orders.length },
      });

      revalidateLayouts();
      return NextResponse.json({ success: true, items });
    }

    const parsed = patchSingleNavSchema.parse(rawBody);
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (parsed.path !== undefined) updateData.path = parsed.path;
    if (parsed.sort_order !== undefined) updateData.sort_order = parsed.sort_order;
    if (parsed.is_published !== undefined) updateData.is_published = parsed.is_published;

    const { data: updated, error: updateErr } = await supabase
      .from('navigation_items')
      .update(updateData)
      .eq('id', parsed.id)
      .select('id, path, sort_order, is_published')
      .maybeSingle();

    if (updateErr) {
      console.error('Update navigation item DB error:', updateErr);
      return NextResponse.json({ error: 'Failed to update navigation item' }, { status: 500 });
    }

    if (!updated) {
      return NextResponse.json({ error: 'Navigation item not found' }, { status: 404 });
    }

    if (parsed.labels) {
      await syncNavTranslations(supabase, parsed.id, parsed.labels);
    }

    const { data: reloaded } = await supabase
      .from('navigation_items')
      .select(
        `
        id,
        path,
        sort_order,
        is_published,
        navigation_translations ( locale, label )
      `
      )
      .eq('id', parsed.id)
      .single();

    const item = reloaded ? mapNavRow(reloaded) : {
      id: updated.id,
      path: updated.path,
      sort_order: updated.sort_order,
      is_published: updated.is_published,
      labels: parsed.labels || { en: '', hi: '', ar: '' },
    };

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_NAVIGATION_ITEM',
      entityType: 'navigation_item',
      entityId: updated.id,
      metadata: { path: updated.path, is_published: updated.is_published },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, item });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Validation failed', details: err.issues },
        { status: 400 }
      );
    }
    console.error('Update navigation item error:', err);
    return NextResponse.json({ error: 'Failed to update navigation item' }, { status: 500 });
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
    const { id } = deleteNavSchema.parse({ id: idCandidate });
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database service unavailable' }, { status: 500 });
    }

    const { data, error } = await supabase
      .from('navigation_items')
      .delete()
      .eq('id', id)
      .select('id, path')
      .maybeSingle();

    if (error) {
      console.error('Delete navigation item DB error:', error);
      return NextResponse.json({ error: 'Failed to delete navigation item' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ error: 'Navigation item not found' }, { status: 404 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_NAVIGATION_ITEM',
      entityType: 'navigation_item',
      entityId: data.id,
      metadata: { path: data.path },
    });

    revalidateLayouts();
    return NextResponse.json({ success: true, id: data.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid navigation item ID' },
        { status: 400 }
      );
    }
    console.error('Delete navigation item error:', err);
    return NextResponse.json({ error: 'Failed to delete navigation item' }, { status: 500 });
  }
}

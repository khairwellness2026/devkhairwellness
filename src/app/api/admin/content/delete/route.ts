import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const deleteSchema = z.object({
  entity: z.enum(['department', 'doctor', 'gallery_image']),
  id: z.string().uuid('Invalid record ID'),
});

const TABLE_MAP: Record<string, string> = {
  department: 'departments',
  doctor: 'doctors',
  gallery_image: 'gallery_images',
};

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { entity, id } = deleteSchema.parse(await req.json());
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const { error } = await supabase.from(TABLE_MAP[entity]).delete().eq('id', id);
    if (error) throw new Error(error.message);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: `DELETE_${entity.toUpperCase()}`,
      entityType: entity,
      entityId: id,
    });

    for (const loc of ['en', 'hi', 'ar']) {
      revalidatePath(`/${loc}`, 'layout');
    }
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid delete payload' }, { status: 400 });
    }
    console.error('Content delete error:', err);
    return NextResponse.json({ error: err.message || 'Deletion failed' }, { status: 500 });
  }
}

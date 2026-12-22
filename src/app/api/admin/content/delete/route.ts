import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';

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

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { entity, id } = deleteSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    let cloudinaryPublicId: string | null = null;
    if (entity === 'gallery_image') {
      const { data: existing } = await supabase
        .from('gallery_images')
        .select('cloudinary_public_id')
        .eq('id', id)
        .maybeSingle();
      if (typeof existing?.cloudinary_public_id === 'string') {
        cloudinaryPublicId = existing.cloudinary_public_id;
      }
    }

    const { error } = await supabase.from(TABLE_MAP[entity]).delete().eq('id', id);
    if (error) throw error;

    // Best-effort Cloudinary cleanup after DB deletion succeeds
    if (
      entity === 'gallery_image' &&
      cloudinaryPublicId &&
      cloudinaryPublicId.startsWith('khair/')
    ) {
      try {
        await deleteCloudinaryAsset(cloudinaryPublicId);
      } catch (cloudErr) {
        console.error('Best-effort Cloudinary asset cleanup failed:', cloudErr);
      }
    }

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
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid delete payload' },
        { status: 400 }
      );
    }
    console.error('Content delete error:', err);
    return NextResponse.json({ error: 'Deletion failed' }, { status: 500 });
  }
}

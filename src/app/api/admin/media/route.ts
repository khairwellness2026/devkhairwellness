import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { syncMediaAssetRecord } from '@/lib/cloudinary';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const mediaRecordSchema = z.object({
  name: z.string().trim().min(1).max(255),
  public_id: z.string().trim().min(1).max(300),
  secure_url: z.string().url(),
  format: z.string().max(20).optional(),
  bytes: z.number().int().nonnegative().optional(),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  folder: z.string().trim().min(1).max(120),
  alt_text: z.string().max(300).optional(),
});

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const url = new URL(req.url);
    const folder = url.searchParams.get('folder');

    let query = supabase.from('media_assets').select('*').order('created_at', { ascending: false });
    if (folder) {
      query = query.eq('folder', folder);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return NextResponse.json({ assets: data || [] });
  } catch (err: any) {
    console.error('Fetch media assets error:', err);
    return NextResponse.json({ error: 'Failed to fetch media assets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const parsed = mediaRecordSchema.parse(await req.json());
    const saved = await syncMediaAssetRecord(parsed);
    if (!saved) {
      return NextResponse.json({ error: 'Failed to save media record' }, { status: 500 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPLOAD_MEDIA_ASSET',
      entityType: 'media_asset',
      entityId: saved.public_id,
      metadata: { folder: saved.folder },
    });

    return NextResponse.json({ success: true, asset: saved });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid media payload' }, { status: 400 });
    }
    console.error('Save media asset error:', err);
    return NextResponse.json({ error: 'Failed to save media asset' }, { status: 500 });
  }
}

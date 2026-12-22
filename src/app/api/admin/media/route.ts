import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { isValidKhairFolder, syncMediaAssetRecord } from '@/lib/cloudinary';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const mediaRecordSchema = z.object({
  name: z.string().trim().min(1, 'Asset name is required').max(255),
  public_id: z
    .string()
    .trim()
    .min(1, 'public_id is required')
    .max(300)
    .refine((v) => v.startsWith('khair/') && !v.includes('..'), {
      message: 'public_id must start with khair/',
    }),
  secure_url: z.string().trim().url('Valid secure_url is required').max(2048),
  format: z.string().trim().max(20).optional(),
  bytes: z.number().int().nonnegative().optional(),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  folder: z
    .string()
    .trim()
    .min(1, 'Folder is required')
    .max(120)
    .refine(isValidKhairFolder, {
      message: 'Folder must start with khair',
    }),
  alt_text: z.string().trim().max(300).optional(),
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
    const folder = url.searchParams.get('folder')?.trim();

    let query = supabase.from('media_assets').select('*').order('created_at', { ascending: false });
    if (folder && folder !== 'all') {
      query = query.eq('folder', folder);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ assets: data || [] });
  } catch (err) {
    console.error('Fetch media assets error:', err);
    return NextResponse.json({ error: 'Failed to fetch media assets' }, { status: 500 });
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
    const parsed = mediaRecordSchema.parse(rawBody);

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
    if (cloudName) {
      const expectedPrefix = `https://res.cloudinary.com/${cloudName}/`;
      if (!parsed.secure_url.startsWith(expectedPrefix)) {
        return NextResponse.json(
          { error: 'Media URL must originate from the configured Cloudinary account.' },
          { status: 400 }
        );
      }
    } else if (!parsed.secure_url.startsWith('https://')) {
      return NextResponse.json(
        { error: 'Media URL must use https://' },
        { status: 400 }
      );
    }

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
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid media payload' },
        { status: 400 }
      );
    }
    console.error('Save media asset error:', err);
    return NextResponse.json({ error: 'Failed to save media asset' }, { status: 500 });
  }
}

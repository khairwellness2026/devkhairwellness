import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const deleteSchema = z.object({
  publicId: z.string().trim().min(1, 'publicId is required').max(300),
});

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { publicId } = deleteSchema.parse(await req.json());
    const result = await deleteCloudinaryAsset(publicId);

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_MEDIA_ASSET',
      entityType: 'media_asset',
      entityId: publicId,
    });

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'publicId is required' }, { status: 400 });
    }
    console.error('Delete asset error:', err);
    return NextResponse.json({ error: 'Asset deletion failed' }, { status: 500 });
  }
}

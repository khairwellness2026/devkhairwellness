import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteCloudinaryAsset } from '@/lib/cloudinary';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const deleteSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(1, 'publicId is required')
    .max(300)
    .refine((val) => val.startsWith('khair/') && !val.includes('..'), {
      message: 'publicId must start with "khair/"',
    }),
});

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
    const { publicId } = deleteSchema.parse(rawBody);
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
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Valid publicId starting with "khair/" is required' },
        { status: 400 }
      );
    }
    console.error('Delete asset error:', err);
    return NextResponse.json({ error: 'Asset deletion failed' }, { status: 500 });
  }
}

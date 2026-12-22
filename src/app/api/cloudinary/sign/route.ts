import { NextRequest, NextResponse } from 'next/server';
import { generateUploadSignature } from '@/lib/cloudinary';
import { requireAdminApi } from '@/lib/auth/admin';

const VALID_FOLDERS = [
  'khair',
  'khair/media',
  'khair/branding',
  'khair/homepage',
  'khair/departments',
  'khair/departments/banners',
  'khair/doctors',
  'khair/gallery',
  'khair/pages',
  'khair/banners',
  'khair/uploads',
];

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminApi(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json().catch(() => ({}));
    const folder = typeof body.folder === 'string' ? body.folder.trim() : 'khair/uploads';
    const safeFolder = VALID_FOLDERS.includes(folder) ? folder : 'khair/uploads';

    const signData = generateUploadSignature(safeFolder);
    return NextResponse.json(signData);
  } catch (err: any) {
    console.error('Cloudinary sign error:', err);
    return NextResponse.json({ error: 'Failed to generate upload signature' }, { status: 500 });
  }
}

import { v2 as cloudinary } from 'cloudinary';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { MediaAsset } from '@/types';

// Configure server-side Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
  secure: true,
});

export { cloudinary };

export const ALLOWED_CLOUDINARY_FORMATS = 'jpg,jpeg,png,webp,avif,gif';

const VALID_KHAIR_FOLDER_REGEX = /^khair(\/[a-z0-9_-]+)*$/i;

export function isValidKhairFolder(folder: string): boolean {
  return VALID_KHAIR_FOLDER_REGEX.test(folder);
}

export function generateUploadSignature(folder: string = 'khair/media') {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (!apiSecret || !apiKey || !cloudName) {
    throw new Error('Cloudinary environment credentials not configured.');
  }

  const normalizedFolder = folder.trim();
  if (!isValidKhairFolder(normalizedFolder)) {
    throw new Error('Invalid upload folder. Folder must start with "khair".');
  }

  // Params to sign (must match FormData fields sent by client)
  const paramsToSign: Record<string, string | number> = {
    allowed_formats: ALLOWED_CLOUDINARY_FORMATS,
    folder: normalizedFolder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    signature,
    timestamp,
    apiKey,
    cloudName,
    folder: normalizedFolder,
    allowedFormats: ALLOWED_CLOUDINARY_FORMATS,
  };
}

export async function deleteCloudinaryAsset(publicId: string) {
  const trimmed = publicId.trim();
  if (!trimmed.startsWith('khair/') || trimmed.includes('..')) {
    throw new Error('Invalid Cloudinary public ID: must start with "khair/".');
  }

  const result = await cloudinary.uploader.destroy(trimmed, { invalidate: true });

  if (result?.result !== 'ok' && result?.result !== 'not found') {
    throw new Error(`Cloudinary asset deletion failed: ${result?.result || 'unknown error'}`);
  }

  // Also remove tracked record from supabase media_assets
  const client = getServiceRoleClient();
  if (client) {
    const { error } = await client.from('media_assets').delete().eq('public_id', trimmed);
    if (error) {
      console.error('Failed to remove media_assets record after Cloudinary delete:', error);
    }
  }

  return result;
}

export async function syncMediaAssetRecord(asset: {
  name: string;
  public_id: string;
  secure_url: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  folder: string;
  alt_text?: string;
}): Promise<MediaAsset | null> {
  const client = getServiceRoleClient();
  if (!client) return null;

  const { data, error } = await client
    .from('media_assets')
    .upsert(
      {
        name: asset.name,
        public_id: asset.public_id,
        secure_url: asset.secure_url,
        format: asset.format,
        bytes: asset.bytes,
        width: asset.width,
        height: asset.height,
        folder: asset.folder,
        alt_text: asset.alt_text,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'public_id' }
    )
    .select()
    .single();

  if (error) {
    console.error('Error saving media asset to database:', error);
    return null;
  }

  return data as MediaAsset;
}


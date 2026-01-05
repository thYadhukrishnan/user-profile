import { supabase } from './supabase';

export function getPublicImageUrl(bucketName: string, filePath: string): string {
  const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
  return data.publicUrl;
}

export function getImageUrlFromAssetId(assetId: string | null): string | null {
  if (!assetId) return null;
  return getPublicImageUrl('idpro-images', assetId);
}

export async function uploadScanImage(file: File, scanId: string): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${scanId}-${Date.now()}.${fileExt}`;
  const filePath = `scans/${fileName}`;

  const { error } = await supabase.storage
    .from('idpro-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Error uploading image:', error);
    return null;
  }

  return filePath;
}

export async function deleteScanImage(filePath: string): Promise<boolean> {
  const { error } = await supabase.storage
    .from('idpro-images')
    .remove([filePath]);

  if (error) {
    console.error('Error deleting image:', error);
    return false;
  }

  return true;
}

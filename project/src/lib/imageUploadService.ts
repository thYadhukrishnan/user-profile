/**
 * Image Service
 * Handles image uploads and signed URL generation for AWS S3
 */

import { supabase } from './supabase';

/**
 * Maximum file size: 10MB
 */
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Allowed image MIME types
 */
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/heic',
  'image/heif',
  'image/webp',
];

/**
 * Validates image file before upload
 */
function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`,
    };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not supported. Allowed types: JPG, PNG, HEIC, WebP`,
    };
  }

  return { valid: true };
}

/**
 * Generate a signed URL for accessing private S3 objects
 * This calls your edge function that generates signed URLs
 */
export async function generateSignedUrl(bucket: string, storageKey: string): Promise<string> {
  try {
    console.log('[ImageService] Generating signed URL...', { bucket, storageKey });

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-signed-url`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bucket, key: storageKey }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ImageService] Failed to generate signed URL:', errorText);
      throw new Error('Failed to generate signed URL');
    }

    const result = await response.json();
    console.log('[ImageService] Signed URL generated successfully');
    
    return result.signedUrl || result.signed_url || result.url;
  } catch (error) {
    console.error('[ImageService] Error generating signed URL:', error);
    return getPlaceholderImage();
  }
}

/**
 * Get placeholder image URL
 */
export function getPlaceholderImage(): string {
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23ddd"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
}

/**
 * Calculate SHA-256 hash of a file
 */
async function calculateSHA256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Upload image to S3 via edge function and create image_assets record
 */
export async function uploadImageAndCreateAsset(
  file: File,
  folder: string = 'uploads',
  companyId?: string | null,
  userId?: string | null
): Promise<{ success: boolean; imageAssetId?: string; error?: string }> {
  console.log('[ImageService] Starting upload workflow...', {
    fileName: file.name,
    fileSize: file.size,
    folder,
  });

  try {
    // Step 1: Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      console.error('[ImageService] Validation failed:', validation.error);
      return {
        success: false,
        error: validation.error || 'File validation failed',
      };
    }

    // Step 2: Calculate SHA-256 hash
    const sha256 = await calculateSHA256(file);
    console.log('[ImageService] File hash calculated:', sha256);

    // Step 3: Upload to Edge Function (which uploads to S3)
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const uploadResponse = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/s3-upload-using-aws-cred`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: formData,
      }
    );

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('[ImageService] Upload failed:', errorText);
      return {
        success: false,
        error: 'Failed to upload image to S3',
      };
    }

    const uploadResult = await uploadResponse.json();
    console.log('[ImageService] Upload successful:', uploadResult);

    // Step 4: Create image_assets record with ALL required fields
    const bucketName = 'p3-toolbox-staging';
    
    const { data: imageAsset, error: assetError } = await supabase
      .from('image_assets')
      .insert({
        storage_provider: 'aws_s3',
        bucket: bucketName,
        storage_key: uploadResult.key,
        sha256: sha256,
        byte_size: file.size,
        mime_type: file.type,
        width: null,
        height: null,
        company_id: companyId || null,
        user_id: userId || null,
      })
      .select('id')
      .single();

    if (assetError) {
      console.error('[ImageService] Failed to create image_assets record:', assetError);
      return {
        success: false,
        error: 'Failed to create image record in database',
      };
    }

    console.log('[ImageService] Image asset created:', imageAsset.id);
    
    return {
      success: true,
      imageAssetId: imageAsset.id,
    };
  } catch (error) {
    console.error('[ImageService] Upload workflow failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Link an image asset to a usage_events record
 */
export async function linkImageToUsageEvent(
  usageEventId: number,
  imageAssetId: string
): Promise<{ success: boolean; error?: string }> {
  console.log('[ImageService] Linking image to usage_event...', {
    usageEventId,
    imageAssetId,
  });

  try {
    const { error } = await supabase
      .from('usage_events')
      .update({ image_asset_id: imageAssetId })
      .eq('id', usageEventId);

    if (error) {
      console.error('[ImageService] Update error:', error);
      return {
        success: false,
        error: `Failed to link image to usage_event: ${error.message}`,
      };
    }

    console.log('[ImageService] Successfully linked image to usage_event');
    return { success: true };
  } catch (error) {
    console.error('[ImageService] linkImageToUsageEvent error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
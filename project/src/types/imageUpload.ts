/**
 * Type definitions for image upload functionality
 */

/**
 * Response from the Edge Function after uploading an image to S3
 */
export interface EdgeFunctionUploadResponse {
  key: string;
  storedFileName: string;
  originalFileName: string;
  signedUrl: string;
}

/**
 * Database record structure for image_assets table
 */
export interface ImageAssetRecord {
  id: string;
  s3_path: string;
  original_filename: string;
  storage_disk: string;
  visibility: string;
  mime_type: string | null;
  file_size: number | null;
  bucket?: string;
  storage_key?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Final result returned from the complete image upload workflow
 */
export interface ImageUploadResult {
  success: boolean;
  image_asset_id: string;
  s3_path: string;
  signedUrl: string;
  error?: string;
}

/**
 * Error response structure
 */
export interface ImageUploadError {
  success: false;
  error: string;
  details?: unknown;
}

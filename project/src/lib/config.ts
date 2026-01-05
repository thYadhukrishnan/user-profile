/**
 * Application configuration and environment variables
 */

/**
 * Supabase configuration
 */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Edge Function URLs
 */
export const EDGE_FUNCTION_BASE_URL = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`
  : '';

export const IMAGE_UPLOAD_EDGE_FUNCTION_URL =
  import.meta.env.VITE_IMAGE_UPLOAD_EDGE_FUNCTION_URL ||
  `${EDGE_FUNCTION_BASE_URL}/upload-image`;

export const HVAC_ANALYSE_EDGE_FUNCTION_URL =
  `${import.meta.env.VITE_SUPABASE_URL || 'https://wyqwmorvfjcejzmndaap.supabase.co'}/functions/v1/hvac-analyse-idpro`;

/**
 * AWS S3 Configuration (for client-side signed URL generation)
 */
export const AWS_REGION = import.meta.env.VITE_AWS_REGION;
export const AWS_ACCESS_KEY_ID = import.meta.env.VITE_AWS_ACCESS_KEY_ID;
export const AWS_SECRET_ACCESS_KEY = import.meta.env.VITE_AWS_SECRET_ACCESS_KEY;
export const S3_BUCKET_NAME = import.meta.env.VITE_S3_BUCKET_NAME;

/**
 * Validate required environment variables
 */
export function validateConfig(): { valid: boolean; missing: string[] } {
  const required = {
    VITE_SUPABASE_URL: SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: SUPABASE_ANON_KEY,
    VITE_IMAGE_UPLOAD_EDGE_FUNCTION_URL: IMAGE_UPLOAD_EDGE_FUNCTION_URL,
  };

  const missing: string[] = [];

  for (const [key, value] of Object.entries(required)) {
    if (!value) {
      missing.push(key);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}

/**
 * Log configuration status on module load (development only)
 */
if (import.meta.env.DEV) {
  const config = validateConfig();
  if (!config.valid) {
    console.warn('[Config] Missing required environment variables:', config.missing);
  } else {
    console.log('[Config] All required environment variables are configured');
  }
}

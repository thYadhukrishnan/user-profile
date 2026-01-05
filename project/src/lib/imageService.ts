import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

/* -------------------------------------------------------------------------- */
/* Constants */
/* -------------------------------------------------------------------------- */

const PLACEHOLDER_IMAGE =
  'https://images.pexels.com/photos/221012/pexels-photo-221012.jpeg?auto=compress&cs=tinysrgb&w=400';

/* -------------------------------------------------------------------------- */
/* Types */
/* -------------------------------------------------------------------------- */

interface ImageAsset {
  id: string;
  bucket: string;
  storage_key: string;
  mime_type: string;
}

/* -------------------------------------------------------------------------- */
/* Module State */
/* -------------------------------------------------------------------------- */

let s3Client: S3Client | null = null;
let isAWSConfigured = false;

/* -------------------------------------------------------------------------- */
/* ENV Debug (Runs once on module load) */
/* -------------------------------------------------------------------------- */

console.log('[ImageService][ENV]', {
  region: import.meta.env.VITE_AWS_REGION,
  hasAccessKey: !!import.meta.env.VITE_AWS_ACCESS_KEY_ID,
  hasSecretKey: !!import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
});

/* -------------------------------------------------------------------------- */
/* S3 Client Initializer */
/* -------------------------------------------------------------------------- */

const initializeS3Client = (): S3Client | null => {
  console.log('[ImageService] initializeS3Client() called');

  if (s3Client) {
    console.log('[ImageService] S3 client already initialized');
    return s3Client;
  }

  const region = import.meta.env.VITE_AWS_REGION;
  const accessKeyId = import.meta.env.VITE_AWS_ACCESS_KEY_ID;
  const secretAccessKey = import.meta.env.VITE_AWS_SECRET_ACCESS_KEY;

  console.log('[ImageService][Config Check]', {
    region,
    accessKeyLength: accessKeyId?.length,
    secretKeyLength: secretAccessKey?.length,
  });

  if (!region || !accessKeyId || !secretAccessKey) {
    console.warn('[ImageService] Missing AWS config → using placeholder');
    isAWSConfigured = false;
    return null;
  }

  try {
    s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    isAWSConfigured = true;
    console.log('[ImageService] S3 client initialized successfully');

    return s3Client;
  } catch (error) {
    console.error('[ImageService] Failed to initialize S3 client', error);
    isAWSConfigured = false;
    return null;
  }
};

/* -------------------------------------------------------------------------- */
/* Generate Single Signed URL */
/* -------------------------------------------------------------------------- */

export const generateSignedUrl = async (
  bucket: string,
  key: string,
  expiresIn: number = 3600
): Promise<string> => {
  console.log('[ImageService] generateSignedUrl()', { bucket, key });

  const client = initializeS3Client();

  if (!client || !isAWSConfigured) {
    console.warn('[ImageService] S3 not configured → placeholder returned');
    return PLACEHOLDER_IMAGE;
  }

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const signedUrl = await getSignedUrl(client, command, { expiresIn });

    console.log('[ImageService] Signed URL generated successfully');
    return signedUrl;
  } catch (error) {
    console.error('[ImageService] Error generating signed URL', {
      bucket,
      key,
      error,
    });
    return PLACEHOLDER_IMAGE;
  }
};

/* -------------------------------------------------------------------------- */
/* Generate Signed URLs for Multiple Assets */
/* -------------------------------------------------------------------------- */

export const generateSignedUrlsForAssets = async (
  assets: ImageAsset[]
): Promise<Map<string, string>> => {
  console.log('[ImageService] generateSignedUrlsForAssets()', assets);

  const urlMap = new Map<string, string>();

  if (!isAWSConfigured && s3Client === null) {
    initializeS3Client();
  }

  if (!isAWSConfigured) {
    console.warn('[ImageService] AWS not configured → all placeholders');
    assets.forEach(asset => {
      urlMap.set(asset.id, PLACEHOLDER_IMAGE);
    });
    return urlMap;
  }

  const results = await Promise.all(
    assets.map(async asset => {
      const url = await generateSignedUrl(
        asset.bucket,
        asset.storage_key
      );
      return { id: asset.id, url };
    })
  );

  results.forEach(({ id, url }) => {
    urlMap.set(id, url);
  });

  return urlMap;
};

/* -------------------------------------------------------------------------- */
/* Helpers */
/* -------------------------------------------------------------------------- */

export const getPlaceholderImage = (): string => {
  return PLACEHOLDER_IMAGE;
};

export const isS3Configured = (): boolean => {
  if (s3Client === null) {
    initializeS3Client();
  }
  return isAWSConfigured;
};

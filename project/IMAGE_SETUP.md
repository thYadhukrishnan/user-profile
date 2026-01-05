# S3 Image Integration Setup Guide

This guide explains how to configure and use S3 images in your scan history.

## Prerequisites

1. **AWS S3 Bucket**: You need an S3 bucket with your scan images
2. **AWS IAM User**: Create an IAM user with GetObject permissions for your S3 bucket
3. **Images in S3**: Your equipment scan images should be uploaded to S3

## Environment Variables

Update your `.env` file with the following AWS configuration:

```env
VITE_AWS_REGION=us-east-1
VITE_AWS_ACCESS_KEY_ID=your_access_key_here
VITE_AWS_SECRET_ACCESS_KEY=your_secret_key_here
VITE_S3_BUCKET_NAME=your_bucket_name_here
```

## Database Schema

The system uses two tables:

### `image_assets`
Stores metadata about images in S3:
- `id` (uuid) - Primary key
- `bucket` (text) - S3 bucket name
- `storage_key` (text) - S3 object key/path
- `mime_type` (text) - Image MIME type (e.g., 'image/jpeg')
- `file_size` (integer) - File size in bytes
- `created_at` (timestamptz) - Creation timestamp

### `usage_events`
Linked to images via:
- `image_asset_id` (uuid) - Foreign key to `image_assets.id`

## Populating Image Assets

### Option 1: Manual SQL Insert

```sql
INSERT INTO image_assets (bucket, storage_key, mime_type, file_size)
VALUES ('your-bucket-name', 'path/to/image.jpg', 'image/jpeg', 125000);
```

### Option 2: Link to Existing Scan

```sql
-- First, create the image asset
INSERT INTO image_assets (bucket, storage_key, mime_type)
VALUES ('your-bucket-name', 'scans/2024/scan-001.jpg', 'image/jpeg')
RETURNING id;

-- Then update the usage_event with the image_asset_id
UPDATE usage_events
SET image_asset_id = 'uuid-from-above'
WHERE id = 123;
```

## How It Works

1. **Image Storage**: Images are stored in your S3 bucket
2. **Metadata in Database**: `image_assets` table stores the S3 location (bucket + key)
3. **Scan Association**: `usage_events` references `image_assets` via `image_asset_id`
4. **Signed URLs**: When displaying scans, the system generates temporary signed URLs (1-hour expiration)
5. **Fallback**: If AWS is not configured or image is missing, a placeholder image is used

## Security

- AWS credentials are only used on the frontend to generate signed URLs
- The credentials need read-only access (GetObject) to S3
- Signed URLs expire after 1 hour for security
- Row Level Security (RLS) is enabled on both tables

## IAM Policy Example

Create an IAM user with this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

## Testing

1. Add AWS credentials to `.env`
2. Insert a test image asset:
   ```sql
   INSERT INTO image_assets (bucket, storage_key, mime_type)
   VALUES ('your-bucket-name', 'test-image.jpg', 'image/jpeg');
   ```
3. Link it to a usage event:
   ```sql
   UPDATE usage_events SET image_asset_id = 'image-asset-uuid' WHERE id = 1;
   ```
4. View the scan history page - you should see the real image from S3

## Troubleshooting

- **Placeholder images showing**: Check AWS credentials in `.env`
- **403 Forbidden**: Verify IAM permissions and bucket policy
- **Images not loading**: Check S3 bucket name and storage keys are correct
- **CORS errors**: Ensure your S3 bucket has CORS configured if accessing directly

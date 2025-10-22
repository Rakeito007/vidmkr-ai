import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
})

export async function uploadToS3(
  key: string,
  body: Buffer | Uint8Array | string,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
    Body: body,
    ContentType: contentType,
  })

  return await s3Client.send(command)
}

export async function getFromS3(key: string) {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET!,
    Key: key,
  })

  return await s3Client.send(command)
}

export function getS3Url(key: string) {
  const baseUrl = process.env.S3_PUBLIC_BASE || process.env.S3_ENDPOINT
  return `${baseUrl}/${process.env.S3_BUCKET}/${key}`
}

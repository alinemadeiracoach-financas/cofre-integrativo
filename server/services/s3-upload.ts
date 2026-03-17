import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.AWS_S3_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

export async function uploadFileToS3(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  const bucketName = process.env.AWS_S3_BUCKET;

  if (!bucketName) {
    throw new Error("AWS_S3_BUCKET environment variable is not set");
  }

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error("AWS credentials are not configured");
  }

  // Generate a unique key with timestamp
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const key = `ebooks/${timestamp}-${randomString}-${fileName}`;

  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
      ACL: "public-read",
    });

    await s3Client.send(command);

    // Return the public URL
    const region = process.env.AWS_S3_REGION || "us-east-1";
    const fileUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;

    return fileUrl;
  } catch (error) {
    console.error("S3 upload error:", error);
    throw new Error(`Failed to upload file to S3: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function generatePresignedUrl(
  fileName: string,
  expiresIn: number = 3600
): Promise<string> {
  const bucketName = process.env.AWS_S3_BUCKET;

  if (!bucketName) {
    throw new Error("AWS_S3_BUCKET environment variable is not set");
  }

  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const key = `ebooks/${timestamp}-${randomString}-${fileName}`;

  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: "application/pdf",
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error("Presigned URL generation error:", error);
    throw new Error(`Failed to generate presigned URL: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

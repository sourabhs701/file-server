import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3Client, PutObjectCommand, S3ClientConfig } from "@aws-sdk/client-s3";

const UPLOAD_EXPIRES_IN = 3600;

export async function generateUploadUrl(key: string, contentType: string, env: Env) {
    const options: S3ClientConfig = {
        region: env.AWS_S3_REGION as string,
        credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID as string,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY as string,
        }
    };
    const s3Client = new S3Client(options);

    const BUCKET_NAME = env.AWS_S3_BUCKET_NAME;
    try {
        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
            ContentType: contentType,
        });

        const uploadUrl = await getSignedUrl(s3Client, command, {
            expiresIn: UPLOAD_EXPIRES_IN,
        });

        return {
            uploadUrl,
            key,
            expiresIn: UPLOAD_EXPIRES_IN,
        };
    } catch (error) {
        console.error("Error generating upload URL:", error);
        throw new Error("Failed to generate upload URL");
    }
}
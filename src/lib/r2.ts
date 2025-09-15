import { R2UploadInput, R2UploadResult } from '../utils/types'

export async function uploadToR2(bucket: R2Bucket, key: string, data: R2UploadInput): Promise<R2UploadResult> {

    const putResult = await bucket.put(key, data)

    if (!putResult) {
        throw new Error('Failed to upload to R2')
    }

    return {
        key,
        etag: putResult.etag ?? null,
        version: (putResult as any).version ?? null,
        size: (data instanceof File) ? data.size : null,
    }
}
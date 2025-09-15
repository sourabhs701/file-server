export type R2UploadInput = File | ArrayBuffer | ReadableStream | Uint8Array | string

export type R2UploadResult = {
    key: string
    etag: string | null
    version: string | null
    size: number | null
}
export type Variables = {
    user: {
        azp: string,
        exp: number,
        fva: [number, number],
        iat: number,
        iss: string,
        nbf: number,
        sid: string,
        sts: string,
        sub: string,
        v: number
    }
    tenantId: string
}

export type Env = {
    AWS_S3_REGION: string
    AWS_ACCESS_KEY_ID: string
    AWS_SECRET_ACCESS_KEY: string
    AWS_S3_BUCKET_NAME: string

    CLERK_JWT_KEY: string

    LOCALHOST_KV: KVNamespace
    AIHEAD_KV: KVNamespace
    MAKETHUMB_KV: KVNamespace
}
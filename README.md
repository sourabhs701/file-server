# File Server

A Cloudflare Workers-based file server that provides secure file upload functionality using AWS S3 and Clerk authentication.

## Overview

This file server generates presigned S3 upload URLs for authenticated users. It supports multiple tenants (aihead, localhost, makethumb).

## System Design Diagram

![System Design](./system_design.png)

## Features

- 🔐 **Clerk Authentication** - JWT token verification
- 🪣 **S3 Integration** - Presigned upload URLs for secure file uploads
- 🌐 **Multi-tenant** - Support for multiple applications
- 🔒 **CORS Support** - Configured for web applications

## API Endpoints

### Generate Upload URL

Generate a presigned S3 upload URL for a specific file.

**Endpoint:** `GET /:filename`

**Headers:**

```
Authorization: Bearer <clerk_jwt_token>
```

**Query Parameters:**

- `contentType` (optional): MIME type of the file

**Example Request:**

```bash
curl -X GET "https://files.srb.codes/example.jpg?contentType=image/jpeg" \
  -H "Authorization: Bearer YOUR_CLERK_JWT_TOKEN"
```

**Response:**

```json
{
	"ok": true,
	"uploadUrl": "https://s3.amazonaws.com/bucket/presigned-url",
	"key": "tenant/user-id/example.jpg",
	"expiresIn": 3600
}
```

## Authentication

This server uses Clerk for authentication. Users must include a valid Clerk JWT token in the `Authorization` header.

## File Upload Flow

1. **Get Upload URL**: Call `GET /:filename` with authentication to get a presigned S3 URL
2. **Upload File**: Use the returned `uploadUrl` to upload your file directly to S3

### Example Upload Flow

```javascript
// 1. Get upload URL
const response = await fetch('https://files.srb.codes/myfile.jpg?contentType=image/jpeg', {
	headers: {
		Authorization: `Bearer ${clerkToken}`,
	},
});

const { uploadUrl, key } = await response.json();

// 2. Upload file to S3
const uploadResponse = await fetch(uploadUrl, {
	method: 'PUT',
	body: fileBlob,
	headers: {
		'Content-Type': 'image/jpeg',
	},
});

if (uploadResponse.ok) {
	console.log('File uploaded successfully!');
}
```

## Configuration

## Architecture

- **Runtime**: Cloudflare Workers
- **Authentication**: Clerk JWT tokens
- **Storage**: AWS S3 (via presigned URLs)
- **Framework**: Hono.js

## Security

- All requests require valid Clerk authentication
- Files are uploaded directly to S3 using presigned URLs
- User files are isolated by tenant and user ID
- Upload URLs expire after 3600

## Troubleshooting

### Common Issues

1. **401 Unauthorized**: Check that your Clerk JWT token is valid and not expired
2. **403 Forbidden**: Verify your JWT token's `azp` claim matches a supported origin
3. **500 Internal Server Error**: Check AWS credentials and S3 bucket permissions

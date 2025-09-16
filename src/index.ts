import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { verifyClerkToken } from './utils/middelware'
import { generateUploadUrl } from './lib/s3'
import { Env, Variables } from './utils/types'



const app = new Hono<{ Variables: Variables, Bindings: Env }>()

// Add CORS middleware
app.use('*', cors({
	origin: ['http://localhost:3000', 'https://aihead.me'],
	allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowHeaders: ['Content-Type', 'Authorization'],
	credentials: true,
}))

app.get('/:filename', verifyClerkToken, async (c) => {
	const filename = c.req.param('filename')
	const contentType = c.req.query('contentType')
	const user = c.get('user')
	const tenantId = c.get('tenantId')
	const key = `${tenantId}/${user.sub}/${filename}`

	try {

		const {
			uploadUrl,
			expiresIn: UPLOAD_EXPIRES_IN,
		} = await generateUploadUrl(key, contentType ? contentType : '', c.env)


		console.log('key', key)
		return c.json({
			ok: true,
			uploadUrl,
			key,
			expiresIn: UPLOAD_EXPIRES_IN,
		}, 200)
	} catch (error) {
		return c.json({ error: (error as Error).message }, 500)
	}
})


export default app
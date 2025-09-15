import { Context, Next } from 'hono'
import { Env, Variables } from './types'
import { verifyToken } from '@clerk/backend'

export const verifyClerkToken = async (c: Context<{ Variables: Variables; Bindings: Env }>, next: Next) => {
    const authHeader = c.req.header('Authorization')
    const token = authHeader?.replace('Bearer ', '')
    if (!token) {
        return c.json({ error: 'Not signed in' }, 401)
    }

    try {

        const payload = await verifyToken(token, {
            jwtKey: c.env.CLERK_JWT_KEY!,
            authorizedParties: ['https://aihead.me', 'http://localhost:3000'],
        })

        if (!payload) {
            return c.json({ error: 'Invalid token' }, 401)
        }
        if (payload.exp && payload.exp < Date.now() / 1000) {
            return c.json({ error: 'Token expired' }, 401)
        }
        if (payload.azp === 'https://aihead.me') {
            c.set('tenantId', 'aihead')
        }
        if (payload.azp === 'http://localhost:3000') {
            c.set('tenantId', 'localhost')
        }
        if (payload.azp === 'https://makethumb.com') {
            c.set('tenantId', 'makethumb')
        }

        c.set('user', payload as Variables['user'])

        await next()
    } catch (error) {
        return c.json({ error: 'Invalid token' }, 401)
    }
}

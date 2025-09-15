import { Env } from './types'

/**
 * Dynamically selects the appropriate KV namespace based on tenant ID
 * @param tenantId - The tenant identifier (localhost, aihead, makethumb)
 * @param env - The environment bindings containing KV namespaces
 * @returns The appropriate KV namespace or undefined if tenant not found
 */
export function getKVNamespace(tenantId: string, env: Env): KVNamespace | undefined {
    switch (tenantId) {
        case 'localhost':
            return env.LOCALHOST_KV
        case 'aihead':
            return env.AIHEAD_KV
        case 'makethumb':
            return env.MAKETHUMB_KV
        default:
            return undefined
    }
}

/**
 * Gets the KV namespace for a tenant, throwing an error if not found
 * @param tenantId - The tenant identifier
 * @param env - The environment bindings
 * @returns The KV namespace
 * @throws Error if tenant is not supported
 */
export function requireKVNamespace(tenantId: string, env: Env): KVNamespace {
    const kvNamespace = getKVNamespace(tenantId, env)
    if (!kvNamespace) {
        throw new Error(`KV namespace not found for tenant: ${tenantId}`)
    }
    return kvNamespace
}

/**
 * Appends a key to a user's key list in KV storage
 * @param kvNamespace - The KV namespace to use
 * @param userId - The user identifier
 * @param key - The key to append
 */
export async function appendKeyToUserList(kvNamespace: KVNamespace, userId: string, key: string): Promise<void> {
    // Get existing keys for the user, or initialize empty array
    const existingKeysJson = await kvNamespace.get(userId)
    let userKeys: string[] = []

    if (existingKeysJson) {
        try {
            userKeys = JSON.parse(existingKeysJson)
            // Ensure it's an array
            if (!Array.isArray(userKeys)) {
                userKeys = []
            }
        } catch (error) {
            console.warn('Failed to parse existing keys JSON, starting fresh:', error)
            userKeys = []
        }
    }

    // Append the new key if it doesn't already exist
    if (!userKeys.includes(key)) {
        userKeys.push(key)
    }

    // Store the updated keys array as JSON
    await kvNamespace.put(userId, JSON.stringify(userKeys))
}

/**
 * Gets the list of keys for a user
 * @param kvNamespace - The KV namespace to use
 * @param userId - The user identifier
 * @returns Array of keys for the user
 */
export async function getUserKeyList(kvNamespace: KVNamespace, userId: string): Promise<string[]> {
    const existingKeysJson = await kvNamespace.get(userId)

    if (!existingKeysJson) {
        return []
    }

    try {
        const userKeys = JSON.parse(existingKeysJson)
        return Array.isArray(userKeys) ? userKeys : []
    } catch (error) {
        console.warn('Failed to parse user keys JSON:', error)
        return []
    }
}

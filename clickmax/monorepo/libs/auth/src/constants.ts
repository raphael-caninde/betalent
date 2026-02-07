/**
 * Header used to identify the user uuid in test environments.
 */
export const TestUserHeader = 'x-test-user-id' // fastify forces lowercase

/**
 * Prefix for Clickmax session keys in Redis.
 */
export const ClickmaxSessionPrefix = '{clickmax}:session:'

/**
 * Prefix for Clickmax mobile session keys in Redis.
 */
export const ClickmaxMobileSessionPrefix = '{clickmax}:mobile-session:'

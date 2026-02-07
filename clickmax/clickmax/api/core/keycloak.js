import { URLSearchParams } from 'url'
import fp from 'fastify-plugin'

/**
 * Fastify Plugin to add Keycloak impersonation
 * @param {FastifyInstance} fastify Fastify instance
 * @param {Object} options Plugin options
 * @param {string} options.keycloakBaseUrl Keycloak server URL
 * @param {string} options.clientId Client ID for client credentials
 * @param {string} options.clientSecret Client Secret for client credentials
 * @param {string} options.realm The Keycloak realm to target
 */

async function keycloakImpersonationPlugin(fastify, options) {
  const requiredOptions = ['clientId', 'clientSecret', 'keycloakBaseUrl', 'realm']
  // Validate required options
  for (const opt of requiredOptions) {
    if (!options[opt]) {
      throw new Error(`Missing required option '${opt}'`)
    }
  }

  // Function to obtain client credentials token
  async function getClientCredentialsToken() {
    try {
      const params = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: options.clientId,
        client_secret: options.clientSecret,
      })

      const response = await fetch(
        `${options.keycloakBaseUrl}/realms/${options.realm}/protocol/openid-connect/token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params,
        },
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to get client credentials token: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      return data.access_token
    } catch (error) {
      fastify.log.error(error, 'Error getting client credentials token')
      throw error
    }
  }

  // Function to impersonate a user using token exchange
  async function impersonateUser(subjectToken, userEmail, scope) {
    try {
      const params = new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
        client_id: options.clientId,
        client_secret: options.clientSecret,
        subject_token: subjectToken,
        requested_subject: userEmail,
        scope, // openid profile email,
      })

      const response = await fetch(
        `${options.keycloakBaseUrl}/realms/${options.realm}/protocol/openid-connect/token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params,
        },
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to impersonate user: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      return data.access_token
    } catch (error) {
      fastify.log.error(error, 'Error impersonating user')
      throw error
    }
  }

  // Decorate Fastify with an impersonation method
  fastify.decorate('impersonate', async function(userEmail, scope = 'openid') {
    try {
      // Step 1: Get client credentials token

      const clientToken = await getClientCredentialsToken()
      // Step 2: Use the client token to exchange for an impersonated token
      const impersonatedToken = await impersonateUser(clientToken, userEmail, scope)

      return impersonatedToken
    } catch (error) {
      fastify.log.error(error, 'error on impersonation')
      throw error
    }
  })
}

export default fp(keycloakImpersonationPlugin)

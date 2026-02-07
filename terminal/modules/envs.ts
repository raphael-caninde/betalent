import { defineNuxtModule } from '@nuxt/kit'
import { defu } from 'defu'
import { z } from 'zod/v4'
import { InfisicalSDK } from '@infisical/sdk'

async function getSecrets() {
  if (!process.env.INFISICAL_URL || !process.env.INFISICAL_TOKEN) {
    console.warn('Infisical URL or Token is not set. Skipping secrets retrieval.')
    return process.env
  }
  const client = new InfisicalSDK({
    siteUrl: process.env.INFISICAL_URL,
  })
    .auth()
    .accessToken(process.env.INFISICAL_TOKEN)
  if (!process.env.INFISICAL_PROJECT_ID) {
    console.warn('Infisical Project ID is not set. Skipping secrets retrieval.')
    return process.env
  }
  if (!process.env.NODE_ENV) {
    console.warn('NODE_ENV is not set. Defaulting to "dev".')
    process.env.NODE_ENV = 'dev'
  }

  const allSecrets = await client.secrets().listSecrets({
    environment: process.env.NODE_ENV,
    projectId: process.env.INFISICAL_PROJECT_ID,
  })
  return Object.assign(process.env, ...allSecrets.secrets.map((d) => ({ [d.secretKey]: d.secretValue })))
}

export default defineNuxtModule<{ privateSchema: z.ZodObject; publicSchema: z.ZodObject }>({
  meta: {
    name: 'envs',
    configKey: 'envs',
    compatibility: {
      nuxt: '>=3.0.0',
    },
  },
  defaults: {
    privateSchema: z.object({}),
    publicSchema: z.object({}),
  },
  hooks: {},
  async setup(moduleOptions, nuxt) {
    const secrets = await getSecrets()
    nuxt.options.runtimeConfig.env = defu(nuxt.options.runtimeConfig.env, moduleOptions.privateSchema.parse(secrets))
    nuxt.options.runtimeConfig.public = defu(
      nuxt.options.runtimeConfig.public,
      moduleOptions.publicSchema.parse(secrets),
    )
  },
})

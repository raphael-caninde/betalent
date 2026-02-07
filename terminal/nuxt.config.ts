import tailwindcss from '@tailwindcss/vite'
import { z } from 'zod/v4'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  envs: {
    privateSchema: z.object({
      DATABASE_USER: z.string().min(1),
      DATABASE_HOST: z.string().min(1),
      DATABASE_DATABASE: z.string().min(1),
      DATABASE_PASSWORD: z.string().min(1),
      DATABASE_PORT: z.coerce.number(),
      DATABASE_SSL: z.coerce.boolean(),
      AWS_S3_ATTACHMENT_BUCKET: z.string().min(1),
      AWS_S3_SIGNATURE_BUCKET: z.string().min(1),
      AWS_S3_DOCUMENT_BUCKET: z.string().min(1),
      AWS_ACCESS_KEY_ID: z.string().min(1),
      AWS_SECRET_ACCESS_KEY: z.string().min(1),
      AWS_REGION: z.string().min(1),
      AWS_S3_ENDPOINT: z.string().optional(),
      AWS_CLOUDFRONT_ATTACHMENT_ID: z.string().optional(),
      AWS_CLOUDFRONT_SIGNATURE_ID: z.string().optional(),
      AWS_CLOUDFRONT_DOCUMENT_ID: z.string().optional(),
      AWS_S3_ATTACHMENT_URL: z.string().optional(),
      AWS_S3_SIGNATURE_URL: z.string().optional(),
      AWS_S3_DOCUMENT_URL: z.string().optional(),
      ONESIGNAL_APP_ID: z.string().min(1),
      ONESIGNAL_API_KEY: z.string().min(1),
      SEED_TOKEN: z.string().min(1),
    }),
    publicSchema: z.object({
      DATABASE_USER: z.string().min(1),
    }),
  },
  modules: [
    '@vee-validate/nuxt',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@scalar/nuxt',
    'shadcn-nuxt',
    'nuxt-authorization',
  ],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  nitro: {
    experimental: {
      asyncContext: true,
      tasks: true,
      openAPI: true,
    },
    scheduledTasks: {
      '01 12 * * *': 'cron:auto-rejection',
    },
  },
  scalar: {
    hideModels: false,
    hideDownloadButton: true,
    devtools: true,
    metaData: {
      title: 'Terminal API',
    },
    showSidebar: true,
    pathRouting: {
      basePath: '/_scalar',
    },
  },
})

import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Payments Worker',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)

import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Crm',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)

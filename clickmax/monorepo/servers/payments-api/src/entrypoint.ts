import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Payments Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)

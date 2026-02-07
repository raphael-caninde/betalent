import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Affiliates Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)

import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Editor Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
